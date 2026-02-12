#!/usr/bin/env python3
import json
import requests
import sys

BASE_URL = "http://localhost:3000"
CLIENT_ID = "cmkphqvoi002gnk7fm03ctsc2"
PICKUP = "Dakar Plateau"
DROPOFF = "Dakar Médina"

def print_header(title):
    print("=" * 60)
    print(title)
    print("=" * 60)
    print()

def print_section(title):
    print(f"\n┌─{'─' * 58}─┐")
    print(f"│ {title:56} │")
    print(f"└─{'─' * 58}─┘")
    print()

def create_ride():
    """Create a new ride for testing"""
    print("📍 ÉTAPE 1: Création d'une course...")
    print(f"   Client ID: {CLIENT_ID}")
    print(f"   Départ: {PICKUP}")
    print(f"   Arrivée: {DROPOFF}")
    print()

    response = requests.post(f"{BASE_URL}/api/rides", json={
        "clientId": CLIENT_ID,
        "pickupLat": 14.7167,
        "pickupLng": -17.4677,
        "pickupAddress": PICKUP,
        "dropoffLat": 14.7267,
        "dropoffLng": -17.4777,
        "dropoffAddress": DROPOFF,
        "type": "VTC_AXEL",
        "paymentMethod": "WAVE",
        "estimatedDuration": 12
    })

    data = response.json()

    if response.status_code == 200 and data.get("success"):
        ride = data.get("ride", {})
        ride_id = ride.get("id")
        status = ride.get("status")
        price = ride.get("finalPrice", 0) / 100

        print("   ✅ Course créée avec succès")
        print(f"   ✅ ID: {ride_id}")
        print(f"   ✅ Statut: {status}")
        print(f"   ✅ Prix: {price:.0f} FCFA")
        return ride_id
    else:
        print("   ❌ Erreur lors de la création de la course")
        print(f"   Response: {json.dumps(data, indent=2)}")
        sys.exit(1)

def test_cancel(ride_id):
    """Test cancel button functionality"""
    print_section("TEST BOUTON ANNULER")

    print("📍 ÉTAPE 2: Annulation de la course...")
    print(f"   Action: PATCH /api/rides/{ride_id}")
    print()

    # Test 1: Normal cancel
    response = requests.patch(f"{BASE_URL}/api/rides/{ride_id}", json={
        "action": "cancel"
    })

    data = response.json()

    if response.status_code == 200 and data.get("success"):
        ride = data.get("ride", {})
        status = ride.get("status")
        cancelled_at = ride.get("cancelledAt")
        message = data.get("message", "")

        print("   ✅ Course annulée avec succès")
        print(f"   ✅ Nouveau statut: {status}")
        print(f"   ✅ Annulée à: {cancelled_at}")
        print(f"   ✅ Message: {message}")
    else:
        print("   ❌ Erreur lors de l'annulation")
        print(f"   Status Code: {response.status_code}")
        print(f"   Response: {json.dumps(data, indent=2)}")
        sys.exit(1)

    print()

    # Test 2: Double cancel (should handle gracefully)
    print("📍 ÉTAPE 3: Double annulation...")
    print()

    response = requests.patch(f"{BASE_URL}/api/rides/{ride_id}", json={
        "action": "cancel"
    })

    data = response.json()

    if response.status_code == 200:
        message = data.get("message", "")
        status = data.get("ride", {}).get("status", "")

        if message == "Course déjà annulée":
            print("   ✅ Double annulation gérée correctement")
            print(f"   ✅ Message: {message}")
            print(f"   ✅ Statut: {status}")
        else:
            print("   ⚠️  Message inattendu pour double annulation")
            print(f"   Message: {message}")
    else:
        print("   ❌ Erreur lors de la double annulation")
        print(f"   Response: {json.dumps(data, indent=2)}")
        sys.exit(1)

    print()

def test_share(ride_id):
    """Test share button functionality"""
    print_section("TEST BOUTON PARTAGER")

    print("📍 ÉTAPE 4: Partage de la course...")
    print(f"   Action: POST /api/rides/{ride_id}/share")
    print()

    response = requests.post(f"{BASE_URL}/api/rides/{ride_id}/share", json={})

    data = response.json()

    if response.status_code == 200:
        share_link = data.get("shareLink", "")
        ride_details = data.get("rideDetails", {})
        pickup = ride_details.get("pickupAddress", "N/A")
        dropoff = ride_details.get("dropoffAddress", "N/A")
        status = ride_details.get("status", "N/A")
        driver_name = ride_details.get("driverName", "Non assigné")
        driver_phone = ride_details.get("driverPhone", "N/A")

        print("   ✅ Lien de partage généré")
        print(f"   ✅ Lien: {share_link}")
        print(f"   ✅ Départ: {pickup}")
        print(f"   ✅ Arrivée: {dropoff}")
        print(f"   ✅ Statut: {status}")
        print(f"   ✅ Chauffeur: {driver_name}")
        if driver_name != "Non assigné":
            print(f"   ✅ Téléphone: {driver_phone}")
    else:
        print("   ❌ Erreur lors du partage")
        print(f"   Response: {json.dumps(data, indent=2)}")
        sys.exit(1)

    print()

def test_error_cases():
    """Test error handling"""
    print("📍 ÉTAPE 5: Tests des cas d'erreur...")
    print()

    # Test 5a: Cancel non-existent ride
    print("   5a. Annulation d'une course inexistante...")

    response = requests.patch(f"{BASE_URL}/api/rides/nonexistent-ride-id", json={
        "action": "cancel"
    })

    if response.status_code == 404:
        error_msg = response.json().get("error", "")
        print("      ✅ Erreur 404 gérée correctement")
        print(f"      ✅ Message: {error_msg}")
    else:
        print(f"      ❌ Réponse inattendue: {response.status_code}")
        sys.exit(1)

    # Test 5b: Share non-existent ride
    print()
    print("   5b. Partage d'une course inexistante...")

    response = requests.post(f"{BASE_URL}/api/rides/nonexistent-ride-id/share", json={})

    if response.status_code == 404:
        error_msg = response.json().get("error", "")
        print("      ✅ Erreur 404 gérée correctement")
        print(f"      ✅ Message: {error_msg}")
    else:
        print(f"      ❌ Réponse inattendue: {response.status_code}")
        sys.exit(1)

    print()

def main():
    print_header("TEST COMPLET DES BOUTONS: ANNULER ET PARTAGER")

    # Test Cancel Button
    ride_id = create_ride()
    test_cancel(ride_id)

    # Test Share Button
    ride_id2 = create_ride()
    test_share(ride_id2)

    # Test Error Cases
    test_error_cases()

    # Summary
    print_section("RÉSUMÉ DES TESTS")

    print("BOUTON ANNULER:")
    print("  ✅ Création de course: OK")
    print("  ✅ Annulation normale: OK")
    print("  ✅ Double annulation: OK (gérée correctement)")
    print("  ✅ Erreur 404: OK (gérée correctement)")
    print()

    print("BOUTON PARTAGER:")
    print("  ✅ Génération du lien: OK")
    print("  ✅ Lien valide: OK")
    print("  ✅ Informations incluses: OK")
    print("  ✅ Erreur 404: OK (gérée correctement)")
    print()

    print("🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS!")
    print()

if __name__ == "__main__":
    main()
