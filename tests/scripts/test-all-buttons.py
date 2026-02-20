#!/usr/bin/env python3
import json
import requests
import sys

BASE_URL = "http://localhost:3000"
HEADERS = {"x-test-bypass": "true"}

# Test client ID
CLIENT_ID = "cmldp1ydl000270bwgfljti0f"

def test_create_ride():
    """Test creating a ride (Reserver un chauffeur)"""
    print("\n" + "="*60)
    print("TEST 1: Réserver un chauffeur (Create Ride)")
    print("="*60)

    response = requests.post(f"{BASE_URL}/api/rides", json={
        "clientId": CLIENT_ID,
        "pickupLat": 14.7167,
        "pickupLng": -17.4677,
        "pickupAddress": "Dakar Plateau",
        "dropoffLat": 14.7267,
        "dropoffLng": -17.4777,
        "dropoffAddress": "Dakar Médina",
        "type": "VTC_AXEL",
        "paymentMethod": "WAVE",
        "estimatedDuration": 12
    }, headers=HEADERS)

    data = response.json()
    ride_id = data.get("ride", {}).get("id")

    if response.status_code == 200 and ride_id:
        print(f"✅ Course créée: ID = {ride_id}")
        print(f"   Statut: {data['ride']['status']}")
        print(f"   Prix: {data['ride']['finalPrice'] / 100:.0f} FCFA")
        return ride_id
    else:
        print(f"❌ Erreur lors de la création de la course")
        print(f"   Response: {data}")
        return None

def test_cancel_ride(ride_id):
    """Test canceling a ride (Annuler)"""
    print("\n" + "="*60)
    print("TEST 2: Annuler (Cancel Ride)")
    print("="*60)

    response = requests.patch(f"{BASE_URL}/api/rides/{ride_id}", json={
        "action": "cancel"
    }, headers=HEADERS)

    data = response.json()

    if response.status_code == 200 and data.get("ride", {}).get("status") == "CANCELLED":
        cancelled_at = data['ride'].get('cancelledAt')
        print(f"✅ Course annulée avec succès")
        print(f"   Statut: {data['ride']['status']}")
        print(f"   Annulée à: {cancelled_at}")
        return True
    else:
        print(f"❌ Erreur lors de l'annulation")
        print(f"   Response: {data}")
        return False

def test_call_driver(ride_id):
    """Test calling driver (Appeler le chauffeur)"""
    print("\n" + "="*60)
    print("TEST 3: Appeler le chauffeur (Call Driver)")
    print("="*60)

    # First accept a ride with a driver
    driver_response = requests.patch(f"{BASE_URL}/api/rides/{ride_id}", json={
        "action": "accept",
        "driverId": "cmldp1yi5000b70bw80e1h0jq"
    }, headers=HEADERS)

    if driver_response.status_code == 200:
        # Now try to call the driver
        response = requests.post(f"{BASE_URL}/api/rides/{ride_id}/call-driver", headers=HEADERS)
        data = response.json()

        if response.status_code == 200 and "driver" in data:
            print(f"✅ Appel au chauffeur réussi")
            print(f"   Chauffeur: {data['driver'].get('name', 'N/A')}")
            print(f"   Téléphone: {data['driver'].get('phone', 'N/A')}")
            return True
        else:
            print(f"ℹ️  Pas de chauffeur assigné")
            return False
    else:
        print(f"ℹ️  Impossible d'assigner un chauffeur")
        return False

def test_view_route(ride_id):
    """Test viewing route (Voir le trajet)"""
    print("\n" + "="*60)
    print("TEST 4: Voir le trajet (View Route)")
    print("="*60)

    response = requests.get(f"{BASE_URL}/api/rides/{ride_id}", headers=HEADERS)
    data = response.json()

    if response.status_code == 200 and "ride" in data:
        ride = data["ride"]
        print(f"✅ Trajet récupéré avec succès")
        print(f"   Départ: {ride['pickupAddress']}")
        print(f"   Arrivée: {ride['dropoffAddress']}")
        print(f"   Statut: {ride['status']}")

        # Generate Google Maps URL
        maps_url = f"https://www.google.com/maps/dir/?api=1&origin={ride['pickupAddress']}&destination={ride['dropoffAddress']}"
        print(f"   URL Google Maps: {maps_url}")
        return True
    else:
        print(f"❌ Erreur lors de la récupération du trajet")
        print(f"   Response: {data}")
        return False

def test_share_ride(ride_id):
    """Test sharing ride (Partager le trajet)"""
    print("\n" + "="*60)
    print("TEST 5: Partager le trajet (Share Ride)")
    print("="*60)

    response = requests.post(f"{BASE_URL}/api/rides/{ride_id}/share", headers=HEADERS)
    data = response.json()

    if response.status_code == 200 and "shareLink" in data:
        print(f"✅ Lien de partage généré")
        print(f"   Lien: {data['shareLink']}")
        print(f"   Adresse de départ: {data.get('pickupAddress', 'N/A')}")
        print(f"   Adresse d'arrivée: {data.get('dropoffAddress', 'N/A')}")
        return True
    else:
        print(f"❌ Erreur lors du partage")
        print(f"   Response: {data}")
        return False

def main():
    print("\n" + "="*60)
    print("TEST COMPLET DES BOUTONS CLIENT AXEL")
    print("="*60)

    # Test 1: Create ride
    ride_id = test_create_ride()
    if not ride_id:
        print("\n❌ ÉCHEC: Impossible de créer une course de test")
        sys.exit(1)

    # Test 2: Cancel ride
    cancel_ok = test_cancel_ride(ride_id)

    # Create another ride for other tests
    print("\n" + "="*60)
    print("CRÉATION D'UNE NOUVELLE POUR LES AUTRES TESTS")
    print("="*60)
    ride_id = test_create_ride()
    if not ride_id:
        print("\n❌ ÉCHEC: Impossible de créer une seconde course de test")
        sys.exit(1)

    # Test 3: Call driver
    call_ok = test_call_driver(ride_id)

    # Test 4: View route
    view_ok = test_view_route(ride_id)

    # Test 5: Share ride
    share_ok = test_share_ride(ride_id)

    # Summary
    print("\n" + "="*60)
    print("RÉSUMÉ DES TESTS")
    print("="*60)
    print(f"✅ Réserver un chauffeur: {'OK' if ride_id else 'KO'}")
    print(f"✅ Annuler: {'OK' if cancel_ok else 'KO'}")
    print(f"✅ Appeler le chauffeur: {'OK' if call_ok else 'KO'}")
    print(f"✅ Voir le trajet: {'OK' if view_ok else 'KO'}")
    print(f"✅ Partager le trajet: {'OK' if share_ok else 'KO'}")
    print("="*60)

    all_ok = all([ride_id, cancel_ok, call_ok, view_ok, share_ok])
    if all_ok:
        print("\n🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS!")
    else:
        print("\n⚠️  CERTAINS TESTS ONT ÉCHOUÉ")

    return 0 if all_ok else 1

if __name__ == "__main__":
    sys.exit(main())
