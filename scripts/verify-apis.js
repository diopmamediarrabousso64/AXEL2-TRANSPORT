#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Vérification des APIs AXEL2...');
console.log('='.repeat(60));

// Configuration
const API_DIR = path.join(__dirname, '../src/app/api');
const CONTRACT_FILE = path.join(__dirname, '../API_CONTRACT.md');
const SWAGGER_CONFIG = path.join(__dirname, '../swagger.config.js');

// Statistiques
const stats = {
  totalEndpoints: 0,
  documentedEndpoints: 0,
  testedEndpoints: 0,
  secureEndpoints: 0,
  validationEndpoints: 0,
  errors: []
};

// Types d'endpoints attendus
const expectedEndpoints = {
  // Authentication
  'auth': ['/api/auth/[...nextauth]', '/api/auth/login', '/api/auth/register'],
  
  // Rides
  'rides': ['/api/rides', '/api/rides/[id]', '/api/rides/[id]/call-driver', '/api/rides/[id]/call-client', '/api/rides/[id]/share'],
  
  // Drivers
  'drivers': ['/api/drivers', '/api/drivers/[id]'],
  
  // Clients
  'clients': ['/api/clients'],
  
  // Payments
  'payments': ['/api/payments/process', '/api/paymaster', '/api/paymaster/history', '/api/paymaster/methods', '/api/paymaster/refunds'],
  
  // Administration
  'admin': ['/api/admin/dashboard', '/api/admin/full-audit', '/api/admin/config', '/api/admin/generate-report'],
  
  // AI Agents
  'agents': ['/api/agents/skywatch', '/api/agents/dynamic-pricer', '/api/agents/sentinel', '/api/agents/loyalty-creator', '/api/agents/glm-audit'],
  
  // Monitoring
  'monitoring': ['/api/health', '/api/metrics']
};

// Vérifier la structure des dossiers API
function checkApiStructure() {
  console.log('\n📁 Vérification de la structure des APIs...');
  
  for (const [category, endpoints] of Object.entries(expectedEndpoints)) {
    console.log(`\n  ${category.toUpperCase()}:`);
    
    for (const endpoint of endpoints) {
      const endpointPath = endpoint.replace('/api/', '');
      const fullPath = path.join(API_DIR, endpointPath);
      
      try {
        if (fs.existsSync(fullPath)) {
          // Vérifier si c'est un dossier avec route.ts
          if (fs.statSync(fullPath).isDirectory()) {
            const routeFile = path.join(fullPath, 'route.ts');
            if (fs.existsSync(routeFile)) {
              console.log(`    ✅ ${endpoint} - Présent`);
              stats.totalEndpoints++;
              
              // Vérifier le contenu du fichier route.ts
              checkRouteFile(routeFile, endpoint);
            } else {
              console.log(`    ⚠️  ${endpoint} - Dossier sans route.ts`);
              stats.errors.push(`Dossier sans route.ts: ${endpoint}`);
            }
          } else if (fullPath.endsWith('.ts')) {
            // C'est un fichier directement
            console.log(`    ✅ ${endpoint} - Présent (fichier direct)`);
            stats.totalEndpoints++;
            checkRouteFile(fullPath, endpoint);
          }
        } else {
          console.log(`    ❌ ${endpoint} - Manquant`);
          stats.errors.push(`Endpoint manquant: ${endpoint}`);
        }
      } catch (error) {
        console.log(`    ❌ ${endpoint} - Erreur: ${error.message}`);
        stats.errors.push(`Erreur sur ${endpoint}: ${error.message}`);
      }
    }
  }
}

// Vérifier un fichier route.ts
function checkRouteFile(filePath, endpoint) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Vérifications de sécurité et qualité
    const checks = {
      hasAuth: content.includes('getServerSession') || content.includes('authOptions'),
      hasValidation: content.includes('zod') || content.includes('Zod') || content.includes('validation'),
      hasErrorHandling: content.includes('try') && content.includes('catch'),
      hasTypeScript: content.includes('interface') || content.includes('type ') || content.includes(':'),
      hasTests: fs.existsSync(filePath.replace('.ts', '.test.ts')) || fs.existsSync(filePath.replace('.ts', '.spec.ts'))
    };
    
    if (checks.hasAuth) stats.secureEndpoints++;
    if (checks.hasValidation) stats.validationEndpoints++;
    if (checks.hasTests) stats.testedEndpoints++;
    
    // Afficher les résultats
    const status = [
      checks.hasAuth ? '🔐' : '⚠️',
      checks.hasValidation ? '✓' : '✗',
      checks.hasErrorHandling ? '🛡️' : '⚠️',
      checks.hasTypeScript ? 'TS' : 'JS',
      checks.hasTests ? '🧪' : '❓'
    ].join(' ');
    
    console.log(`      ${status}`);
    
  } catch (error) {
    console.log(`      ❌ Erreur de lecture: ${error.message}`);
  }
}

// Vérifier le contrat API
function checkApiContract() {
  console.log('\n📄 Vérification du contrat API...');
  
  if (!fs.existsSync(CONTRACT_FILE)) {
    console.log('    ❌ Fichier API_CONTRACT.md manquant');
    stats.errors.push('Contrat API manquant');
    return;
  }
  
  const contractContent = fs.readFileSync(CONTRACT_FILE, 'utf8');
  
  // Vérifier les sections principales
  const requiredSections = [
    'AUTHENTIFICATION',
    'GESTION DES COURSES',
    'GESTION DES CONDUCTEURS',
    'SYSTÈME DE PAIEMENT',
    'ADMINISTRATION',
    'AGENTS IA',
    'CODES D\'ERREUR'
  ];
  
  let documentedCount = 0;
  
  for (const section of requiredSections) {
    if (contractContent.includes(section)) {
      console.log(`    ✅ ${section}`);
      documentedCount++;
    } else {
      console.log(`    ⚠️  ${section} - Manquant`);
    }
  }
  
  stats.documentedEndpoints = documentedCount;
  console.log(`    📊 ${documentedCount}/${requiredSections.length} sections documentées`);
}

// Vérifier la configuration Swagger
function checkSwaggerConfig() {
  console.log('\n📋 Vérification de la configuration Swagger...');
  
  if (!fs.existsSync(SWAGGER_CONFIG)) {
    console.log('    ❌ Fichier swagger.config.js manquant');
    stats.errors.push('Configuration Swagger manquante');
    return;
  }
  
  try {
    const config = require(SWAGGER_CONFIG);
    
    // Vérifier les champs requis
    const requiredFields = ['openapi', 'info', 'servers', 'components', 'security', 'tags'];
    let validFields = 0;
    
    for (const field of requiredFields) {
      if (config.definition[field]) {
        console.log(`    ✅ ${field}`);
        validFields++;
      } else {
        console.log(`    ⚠️  ${field} - Manquant`);
      }
    }
    
    console.log(`    📊 ${validFields}/${requiredFields.length} champs valides`);
    
    // Vérifier les schémas
    if (config.definition.components?.schemas) {
      const schemaCount = Object.keys(config.definition.components.schemas).length;
      console.log(`    📚 ${schemaCount} schémas définis`);
    }
    
  } catch (error) {
    console.log(`    ❌ Erreur de configuration: ${error.message}`);
    stats.errors.push(`Erreur Swagger: ${error.message}`);
  }
}

// Vérifier les tests
function checkTests() {
  console.log('\n🧪 Vérification des tests...');
  
  try {
    // Compter les fichiers de test
    const testFiles = [];
    
    function findTestFiles(dir) {
      const files = fs.readdirSync(dir);
      
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          findTestFiles(fullPath);
        } else if (file.includes('.test.') || file.includes('.spec.')) {
          testFiles.push(fullPath);
        }
      }
    }
    
    findTestFiles(API_DIR);
    
    console.log(`    📊 ${testFiles.length} fichiers de test trouvés`);
    
    // Exécuter les tests si demandé
    if (process.argv.includes('--run-tests')) {
      console.log('\n🚀 Exécution des tests...');
      try {
        const result = execSync('npm test -- --passWithNoTests', { stdio: 'inherit' });
        console.log('    ✅ Tests exécutés avec succès');
      } catch (error) {
        console.log('    ❌ Échec des tests');
        stats.errors.push('Tests échoués');
      }
    }
    
  } catch (error) {
    console.log(`    ⚠️  Erreur lors de la vérification des tests: ${error.message}`);
  }
}

// Vérifier les dépendances
function checkDependencies() {
  console.log('\n📦 Vérification des dépendances...');
  
  try {
    const packageJson = require(path.join(__dirname, '../package.json'));
    
    // Dépendances de sécurité requises
    const requiredDeps = [
      'next-auth',
      '@next-auth/prisma-adapter',
      'bcryptjs',
      'zod',
      'winston'
    ];
    
    let installedCount = 0;
    
    for (const dep of requiredDeps) {
      if (packageJson.dependencies[dep]) {
        console.log(`    ✅ ${dep} - ${packageJson.dependencies[dep]}`);
        installedCount++;
      } else {
        console.log(`    ⚠️  ${dep} - Manquant`);
        stats.errors.push(`Dépendance manquante: ${dep}`);
      }
    }
    
    console.log(`    📊 ${installedCount}/${requiredDeps.length} dépendances de sécurité installées`);
    
  } catch (error) {
    console.log(`    ❌ Erreur: ${error.message}`);
  }
}

// Générer le rapport
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 RAPPORT DE VÉRIFICATION DES APIs');
  console.log('='.repeat(60));
  
  // Calculer les scores
  const securityScore = stats.totalEndpoints > 0 ? (stats.secureEndpoints / stats.totalEndpoints * 100).toFixed(1) : 0;
  const validationScore = stats.totalEndpoints > 0 ? (stats.validationEndpoints / stats.totalEndpoints * 100).toFixed(1) : 0;
  const testScore = stats.totalEndpoints > 0 ? (stats.testedEndpoints / stats.totalEndpoints * 100).toFixed(1) : 0;
  const documentationScore = (stats.documentedEndpoints / 7 * 100).toFixed(1); // 7 sections principales
  
  console.log('\n📈 STATISTIQUES:');
  console.log(`   Endpoints totaux: ${stats.totalEndpoints}`);
  console.log(`   Endpoints sécurisés: ${stats.secureEndpoints} (${securityScore}%)`);
  console.log(`   Endpoints validés: ${stats.validationEndpoints} (${validationScore}%)`);
  console.log(`   Endpoints testés: ${stats.testedEndpoints} (${testScore}%)`);
  console.log(`   Documentation: ${stats.documentedEndpoints}/7 sections (${documentationScore}%)`);
  
  console.log('\n🏆 SCORES:');
  console.log(`   Sécurité: ${getScoreEmoji(securityScore)} ${securityScore}%`);
  console.log(`   Validation: ${getScoreEmoji(validationScore)} ${validationScore}%`);
  console.log(`   Tests: ${getScoreEmoji(testScore)} ${testScore}%`);
  console.log(`   Documentation: ${getScoreEmoji(documentationScore)} ${documentationScore}%`);
  
  const overallScore = (parseFloat(securityScore) * 0.4 + 
                       parseFloat(validationScore) * 0.3 + 
                       parseFloat(testScore) * 0.2 + 
                       parseFloat(documentationScore) * 0.1).toFixed(1);
  
  console.log(`\n🎯 SCORE GLOBAL: ${getScoreEmoji(overallScore)} ${overallScore}%`);
  
  if (stats.errors.length > 0) {
    console.log('\n❌ ERREURS IDENTIFIÉES:');
    stats.errors.forEach((error, index) => {
      console.log(`   ${index + 1}. ${error}`);
    });
  } else {
    console.log('\n✅ Aucune erreur critique identifiée');
  }
  
  console.log('\n🚀 RECOMMANDATIONS:');
  
  if (securityScore < 80) {
    console.log('   1. 🔐 Ajouter l\'authentification sur tous les endpoints');
  }
  
  if (validationScore < 80) {
    console.log('   2. ✓ Implémenter la validation Zod sur toutes les entrées');
  }
  
  if (testScore < 50) {
    console.log('   3. 🧪 Créer des tests pour les endpoints critiques');
  }
  
  if (documentationScore < 80) {
    console.log('   4. 📄 Compléter la documentation du contrat API');
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ Vérification terminée');
  console.log('📚 Documentation disponible sur: /api/docs');
  console.log('📄 Contrat API: API_CONTRACT.md');
  console.log('='.repeat(60));
}

function getScoreEmoji(score) {
  const num = parseFloat(score);
  if (num >= 90) return '🏆';
  if (num >= 80) return '✅';
  if (num >= 70) return '⚠️';
  if (num >= 60) return '🔶';
  return '❌';
}

// Exécuter toutes les vérifications
async function main() {
  try {
    checkApiStructure();
    checkApiContract();
    checkSwaggerConfig();
    checkTests();
    checkDependencies();
    generateReport();
    
    // Code de sortie
    if (stats.errors.length > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
    process.exit(1);
  }
}

// Exécuter le script
if (require.main === module) {
  main();
}

module.exports = {
  checkApiStructure,
  checkApiContract,
  checkSwaggerConfig,
  checkTests,
  checkDependencies,
  generateReport
};
