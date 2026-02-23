import requests
import time
import json

BASE_URL = "http://localhost:3000"

def test_api(name, path, data, expected_substring):
    print(f"Test: {name} ... ", end="", flush=True)
    try:
        response = requests.post(f"{BASE_URL}{path}", json=data)
        text = response.text
        if expected_substring in text or (isinstance(expected_substring, str) and expected_substring in str(response.status_code)):
             print("✅ PASSED")
             return True
        else:
            print("❌ FAILED")
            print(f"  Expected substring: {expected_substring}")
            print(f"  Got: {text}")
            return False
    except Exception as e:
        print(f"❌ ERROR: {e}")
        return False

def main():
    print("======================================")
    print("Test du système d'inscription AXEL (Python)")
    print("======================================")
    
    timestamp = int(time.time())
    results = []

    print("\n=== Tests d'inscription Client ===")
    results.append(test_api("Inscription client valide", "/api/auth/register", {
        "email": f"client_test_{timestamp}@example.com",
        "password": "password123",
        "name": "Client Test",
        "phone": "+221 77 111 22 33",
        "role": "CLIENT"
    }, "success\":true"))

    results.append(test_api("Inscription client avec email existant", "/api/auth/register", {
        "email": f"client_test_{timestamp}@example.com",
        "password": "password123",
        "name": "Client Test 2",
        "phone": "+221 77 111 22 33",
        "role": "CLIENT"
    }, "déjà utilisé"))

    print("\n=== Tests d'inscription Chauffeur ===")
    results.append(test_api("Inscription chauffeur VTC valide", "/api/auth/register", {
        "email": f"driver_vtc_{timestamp}@example.com",
        "password": "password123",
        "name": "Driver VTC",
        "phone": "+221 77 222 33 44",
        "role": "DRIVER",
        "vehicleType": "VTC",
        "vehiclePlate": f"DK {timestamp}",
        "vehicleModel": "Toyota Corolla"
    }, "success\":true"))

    results.append(test_api("Inscription chauffeur sans véhicule", "/api/auth/register", {
        "email": f"driver_bad_{timestamp}@example.com",
        "password": "password123",
        "name": "Bad Driver",
        "phone": "+221 77 555 55 55",
        "role": "DRIVER"
    }, "Les informations du véhicule sont requises pour les chauffeurs"))

    print("\n=== Tests de Connexion ===")
    results.append(test_api("Connexion client valide", "/api/auth/login", {
        "email": f"client_test_{timestamp}@example.com",
        "password": "password123"
    }, "success\":true"))

    results.append(test_api("Connexion avec mauvais mot de passe", "/api/auth/login", {
        "email": f"client_test_{timestamp}@example.com",
        "password": "wrongpassword"
    }, "invalides"))

    total = len(results)
    passed = sum(1 for r in results if r)
    failed = total - passed

    print("\n======================================")
    print("Résumé des tests")
    print("======================================")
    print(f"Total:  {total}")
    print(f"Passés: {passed}")
    print(f"Échoués: {failed}")

    if failed == 0:
        print("\nTous les tests sont passés! ✅")
        exit(0)
    else:
        print("\nCertains tests ont échoué! ❌")
        exit(1)

if __name__ == "__main__":
    main()
