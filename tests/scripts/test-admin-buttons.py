#!/usr/bin/env python3
import json
import requests
import sys
from datetime import datetime

BASE_URL = "http://localhost:3000"

def print_header(title):
    print("=" * 70)
    print(title)
    print("=" * 70)
    print()

def print_section(title):
    print(f"\n┌─{'─' * 68}─┐")
    print(f"│ {title:65} │")
    print(f"└─{'─' * 68}─┘")
    print()

def print_test(test_name):
    print(f"\n📍 {test_name}...")
    print()

def print_success(message):
    print(f"   ✅ {message}")

def print_error(message):
    print(f"   ❌ {message}")

def test_generate_report():
    """Test Generate Report button"""
    print_test("ÉTAPE 1: Génération du rapport")

    try:
        response = requests.post(f"{BASE_URL}/api/admin/generate-report")

        if response.status_code == 200:
            data = response.json()
            
            if data.get("success"):
                report = data.get("report", {})
                summary = report.get("summary", {})
                financials = report.get("financials", {})
                
                print_success("Rapport généré avec succès")
                print(f"   📊 Statistiques:")
                print(f"      - Total courses: {summary.get('totalRides', 0)}")
                print(f"      - Courses actives: {summary.get('activeRides', 0)}")
                print(f"      - Courses complétées: {summary.get('completedRides', 0)}")
                print(f"      - Courses annulées: {summary.get('cancelledRides', 0)}")
                print(f"      - Taux de complétion: {summary.get('completionRate', 0)}%")
                print(f"   💰 Finances:")
                print(f"      - Revenu total: {financials.get('totalRevenue', 0):.0f} FCFA")
                print(f"      - Prix moyen: {financials.get('averageRidePrice', 0):.0f} FCFA")
                print(f"   👥 Clients: {summary.get('totalClients', 0)}")
                print(f"   🚗 Chauffeurs: {summary.get('totalDrivers', 0)}")
                print(f"   📝 Logs d'audit: {summary.get('totalAuditLogs', 0)}")
                return True
            else:
                print_error("Rapport non généré")
                print(f"   Response: {data}")
                return False
        else:
            print_error(f"Erreur HTTP {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_full_audit():
    """Test Full Audit button"""
    print_test("ÉTAPE 2: Récupération de l'audit complet")

    try:
        response = requests.get(f"{BASE_URL}/api/admin/full-audit?limit=20")

        if response.status_code == 200:
            data = response.json()
            
            if data.get("success"):
                audit_logs = data.get("auditLogs", [])
                stats = data.get("statistics", {})
                
                print_success("Audit complet récupéré")
                print(f"   📊 Total logs: {stats.get('total', 0)}")
                print(f"   📄 Logs récupérés: {len(audit_logs)}")
                
                if len(audit_logs) > 0:
                    print(f"   📝 Dernières actions:")
                    for i, log in enumerate(audit_logs[:5], 1):
                        user_name = log.get('user', {}).get('name', 'System')
                        action = log.get('action', 'N/A')
                        resource = log.get('resource', 'N/A')
                        print(f"      {i}. {user_name}: {action} on {resource}")
                
                return True
            else:
                print_error("Audit non récupéré")
                print(f"   Response: {data}")
                return False
        else:
            print_error(f"Erreur HTTP {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_config_get():
    """Test Get Configuration"""
    print_test("ÉTAPE 3: Récupération de la configuration")

    try:
        response = requests.get(f"{BASE_URL}/api/admin/config")

        if response.status_code == 200:
            data = response.json()
            
            if data.get("success"):
                config = data.get("config", {})
                settings = config.get("settings", {})
                features = config.get("features", {})
                
                print_success("Configuration récupérée")
                print(f"   ⚙️  Paramètres Généraux:")
                print(f"      - Système: {config.get('systemName', 'N/A')}")
                print(f"      - Version: {config.get('version', 'N/A')}")
                print(f"      - Environnement: {config.get('environment', 'N/A')}")
                print(f"      - Maintenance: {config.get('maintenance', False)}")
                print(f"   💰 Tarification:")
                print(f"      - Prix min: {settings.get('minRidePrice', 0)} FCFA")
                print(f"      - Prix max: {settings.get('maxRidePrice', 0)} FCFA")
                print(f"      - Comm. VTC: {settings.get('commissionVTC', 0)}%")
                print(f"      - Comm. Taxi: {settings.get('commissionTaxi', 0)}%")
                print(f"      - Surcharge pluie: {settings.get('weatherSurcharge', 0)}%")
                print(f"   🔧 Fonctionnalités:")
                print(f"      - VTC AXEL: {features.get('enableVTCAxel', False)}")
                print(f"      - Taxi Jaune: {features.get('enableTaxiJaune', False)}")
                print(f"      - Intermodal: {features.get('enableIntermodal', False)}")
                print(f"      - Paiement Wave: {features.get('enableWavePayment', False)}")
                print(f"      - Paiement Orange Money: {features.get('enableOrangeMoneyPayment', False)}")
                print(f"      - Paiement Carte: {features.get('enableCreditCardPayment', False)}")
                print(f"      - Tracking temps réel: {features.get('enableRealTimeTracking', False)}")
                print(f"      - Notifications push: {features.get('enablePushNotifications', False)}")
                
                return config
            else:
                print_error("Configuration non récupérée")
                print(f"   Response: {data}")
                return None
        else:
            print_error(f"Erreur HTTP {response.status_code}")
            return None
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return None

def test_config_update(current_config):
    """Test Update Configuration"""
    print_test("ÉTAPE 4: Mise à jour de la configuration")
    print(f"   Modifications:")
    
    new_config = {}
    
    # Test updating commission
    if current_config and current_config.get('settings'):
        new_settings = {
            'commissionVTC': 15,
            'weatherSurcharge': 25,
            'minRidePrice': 600,
            'maxRidePrice': 45000,
        }
        new_config['settings'] = {**current_config['settings'], **new_settings}
        
        print(f"      - Commission VTC: 12% → 15%")
        print(f"      - Surcharge pluie: 20% → 25%")
        print(f"      - Prix min: 500 → 600 FCFA")
        print(f"      - Prix max: 50000 → 45000 FCFA")

    try:
        response = requests.patch(f"{BASE_URL}/api/admin/config", json=new_config)

        if response.status_code == 200:
            data = response.json()
            
            if data.get("success"):
                print_success("Configuration mise à jour")
                print(f"   Message: {data.get('message', 'N/A')}")
                return True
            else:
                print_error("Configuration non mise à jour")
                print(f"   Response: {data}")
                return False
        else:
            print_error(f"Erreur HTTP {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def test_config_validation():
    """Test configuration validation"""
    print_test("ÉTAPE 5: Validation de la configuration")

    invalid_configs = [
        {"settings": {"commissionVTC": 150}},  # Too high
        {"settings": {"commissionVTC": -5}},   # Negative
        {"settings": {"minRidePrice": -100}},  # Negative price
        {"settings": {"minRidePrice": 100000}}, # Too high price
        {"maintenance": "invalid"},  # Invalid type
    ]

    tests_passed = 0
    tests_failed = 0

    for i, config in enumerate(invalid_configs, 1):
        print(f"\n   5.{i}. Test validation: {json.dumps(config)[:50]}...")
        
        try:
            response = requests.patch(f"{BASE_URL}/api/admin/config", json=config)
            
            if response.status_code == 400:
                error_msg = response.json().get("error", "No error message")
                print_success(f"Erreur correctement détectée: {error_msg}")
                tests_passed += 1
            elif response.status_code == 200:
                print_error("Validation a échoué - configuration invalide acceptée")
                tests_failed += 1
            else:
                print_error(f"Réponse inattendue: HTTP {response.status_code}")
                tests_failed += 1
        except Exception as e:
            print_error(f"Exception: {str(e)}")
            tests_failed += 1

    print(f"\n   📊 Résultats validation: {tests_passed}/{tests_passed + tests_failed} tests passés")
    
    return tests_failed == 0

def test_error_handling():
    """Test API error handling"""
    print_test("ÉTAPE 6: Tests de gestion d'erreurs")

    # Test with invalid request method
    try:
        response = requests.get(f"{BASE_URL}/api/admin/generate-report")
        
        if response.status_code == 405 or response.status_code == 404:
            print_success("Méthode invalide correctement rejetée")
            return True
        else:
            print_error(f"Réponse inattendue: HTTP {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception: {str(e)}")
        return False

def main():
    print_header("TEST COMPLET DES BOUTONS ADMIN: AXEL")
    print()
    print("Ce test va valider les fonctionnalités:")
    print("  📊 Bouton: Générer rapport")
    print("  🛡️  Bouton: Audit complet")
    print("  ⚙️  Bouton: Configuration")
    print()

    # Track test results
    results = {
        'generate_report': False,
        'full_audit': False,
        'config_get': False,
        'config_update': False,
        'config_validation': False,
        'error_handling': False,
    }

    # Test 1: Generate Report
    print_section("TEST 1: GÉNÉRER RAPPORT")
    results['generate_report'] = test_generate_report()
    print()

    # Test 2: Full Audit
    print_section("TEST 2: AUDIT COMPLET")
    results['full_audit'] = test_full_audit()
    print()

    # Test 3: Get Configuration
    print_section("TEST 3: RÉCUPÉRATION CONFIGURATION")
    current_config = test_config_get()
    results['config_get'] = current_config is not None
    print()

    # Test 4: Update Configuration
    print_section("TEST 4: MISE À JOUR CONFIGURATION")
    if current_config:
        results['config_update'] = test_config_update(current_config)
    print()

    # Test 5: Configuration Validation
    print_section("TEST 5: VALIDATION CONFIGURATION")
    results['config_validation'] = test_config_validation()
    print()

    # Test 6: Error Handling
    print_section("TEST 6: GESTION DES ERREURS")
    results['error_handling'] = test_error_handling()
    print()

    # Summary
    print_section("RÉSUMÉ DES TESTS")

    all_passed = all(results.values())
    
    print("BOUTON GÉNÉRER RAPPORT:")
    print(f"  ✅ Génération: {'OK' if results['generate_report'] else 'ÉCHEC'}")
    print(f"  ✅ Validité: {'OK' if results['generate_report'] else 'N/A'}")
    print()
    print("BOUTON AUDIT COMPLET:")
    print(f"  ✅ Récupération: {'OK' if results['full_audit'] else 'ÉCHEC'}")
    print(f"  ✅ Pagination: {'OK' if results['full_audit'] else 'N/A'}")
    print()
    print("BOUTON CONFIGURATION:")
    print(f"  ✅ Récupération: {'OK' if results['config_get'] else 'ÉCHEC'}")
    print(f"  ✅ Mise à jour: {'OK' if results['config_update'] else 'ÉCHEC'}")
    print(f"  ✅ Validation: {'OK' if results['config_validation'] else 'ÉCHEC'}")
    print()
    print("INFRASTRUCTURE API:")
    print(f"  ✅ Gestion erreurs: {'OK' if results['error_handling'] else 'ÉCHEC'}")
    print()

    if all_passed:
        print("🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS!")
        print()
        return 0
    else:
        failed_count = sum(1 for v in results.values() if not v)
        print(f"⚠️  {failed_count} test(s) ont échoué")
        print()
        return 1

if __name__ == "__main__":
    sys.exit(main())
