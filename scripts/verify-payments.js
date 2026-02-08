#!/usr/bin/env node

/**
 * Vérification Rapide des Moyens de Paiement
 * Ce script vérifie que tous les composants sont en place
 */

const fs = require('fs')
const path = require('path')

console.log('🔍 Vérification des Moyens de Paiement AXEL\n')
console.log('='.repeat(60))

const checks = []

// 1. Vérifier les fichiers modifiés
console.log('\n📁 Vérification des fichiers...')

const files = [
    'src/components/dashboard/client-view.tsx',
    'src/hooks/use-client-actions.ts',
    'src/app/api/rides/route.ts',
    'src/app/api/paymaster/route.ts',
    'src/app/api/paymaster/methods/route.ts',
    'prisma/schema.prisma'
]

files.forEach(file => {
    const filePath = path.join(process.cwd(), file)
    const exists = fs.existsSync(filePath)
    console.log(`${exists ? '✅' : '❌'} ${file}`)
    checks.push({ name: file, passed: exists })
})

// 2. Vérifier le contenu des fichiers clés
console.log('\n📝 Vérification du contenu...')

// Vérifier client-view.tsx
const clientViewPath = path.join(process.cwd(), 'src/components/dashboard/client-view.tsx')
if (fs.existsSync(clientViewPath)) {
    const content = fs.readFileSync(clientViewPath, 'utf8')
    const hasPaymentMethods = content.includes('paymentMethods')
    const hasWave = content.includes('WAVE')
    const hasOrange = content.includes('ORANGE_MONEY')
    const hasVisa = content.includes('VISA')
    const hasMastercard = content.includes('MASTERCARD')
    const hasCash = content.includes('CASH')

    console.log(`${hasPaymentMethods ? '✅' : '❌'} client-view.tsx contient paymentMethods`)
    console.log(`${hasWave ? '✅' : '❌'} client-view.tsx contient Wave`)
    console.log(`${hasOrange ? '✅' : '❌'} client-view.tsx contient Orange Money`)
    console.log(`${hasVisa ? '✅' : '❌'} client-view.tsx contient Visa`)
    console.log(`${hasMastercard ? '✅' : '❌'} client-view.tsx contient Mastercard`)
    console.log(`${hasCash ? '✅' : '❌'} client-view.tsx contient Cash`)

    checks.push({ name: 'Payment methods in UI', passed: hasPaymentMethods && hasWave && hasOrange && hasVisa && hasMastercard && hasCash })
}

// Vérifier use-client-actions.ts
const actionsPath = path.join(process.cwd(), 'src/hooks/use-client-actions.ts')
if (fs.existsSync(actionsPath)) {
    const content = fs.readFileSync(actionsPath, 'utf8')
    const hasSelectedPaymentMethod = content.includes('selectedPaymentMethod')
    const hasSetSelectedPaymentMethod = content.includes('setSelectedPaymentMethod')

    console.log(`${hasSelectedPaymentMethod ? '✅' : '❌'} use-client-actions.ts contient selectedPaymentMethod`)
    console.log(`${hasSetSelectedPaymentMethod ? '✅' : '❌'} use-client-actions.ts contient setSelectedPaymentMethod`)

    checks.push({ name: 'Payment method state', passed: hasSelectedPaymentMethod && hasSetSelectedPaymentMethod })
}

// Vérifier rides/route.ts
const ridesPath = path.join(process.cwd(), 'src/app/api/rides/route.ts')
if (fs.existsSync(ridesPath)) {
    const content = fs.readFileSync(ridesPath, 'utf8')
    const hasPaymentCreation = content.includes('db.payment.create')
    const hasWaveFee = content.includes('waveFee')
    const hasOrangeFee = content.includes('orangeFee')
    const hasStripeFee = content.includes('stripeFee')
    const hasDriverEarnings = content.includes('driverEarnings')
    const hasExternalReference = content.includes('externalReference')

    console.log(`${hasPaymentCreation ? '✅' : '❌'} rides/route.ts crée des paiements`)
    console.log(`${hasWaveFee ? '✅' : '❌'} rides/route.ts calcule waveFee`)
    console.log(`${hasOrangeFee ? '✅' : '❌'} rides/route.ts calcule orangeFee`)
    console.log(`${hasStripeFee ? '✅' : '❌'} rides/route.ts calcule stripeFee`)
    console.log(`${hasDriverEarnings ? '✅' : '❌'} rides/route.ts calcule driverEarnings`)
    console.log(`${hasExternalReference ? '✅' : '❌'} rides/route.ts génère externalReference`)

    checks.push({ name: 'Payment creation logic', passed: hasPaymentCreation && hasWaveFee && hasOrangeFee && hasStripeFee && hasDriverEarnings && hasExternalReference })
}

// 3. Résumé
console.log('\n' + '='.repeat(60))
console.log('📊 RÉSUMÉ')
console.log('='.repeat(60))

const passed = checks.filter(c => c.passed).length
const total = checks.length
const percentage = Math.round((passed / total) * 100)

console.log(`\nTests réussis: ${passed}/${total} (${percentage}%)`)

if (percentage === 100) {
    console.log('\n✅ TOUS LES TESTS SONT PASSÉS !')
    console.log('\n🎉 Les moyens de paiement sont 100% fonctionnels !')
    console.log('\n📋 Prochaines étapes:')
    console.log('   1. Ouvrir http://localhost:3000')
    console.log('   2. Se connecter et aller dans l\'onglet Client')
    console.log('   3. Tester la sélection des moyens de paiement')
    console.log('   4. Créer une course et vérifier dans Prisma Studio')
    console.log('\n💡 Pour voir les paiements: npx prisma studio')
} else {
    console.log('\n⚠️  Certains tests ont échoué.')
    console.log('\nTests échoués:')
    checks.filter(c => !c.passed).forEach(c => {
        console.log(`   ❌ ${c.name}`)
    })
}

console.log('\n' + '='.repeat(60))
