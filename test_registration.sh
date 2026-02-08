#!/bin/bash

echo "======================================"
echo "Test du système d'inscription AXEL"
echo "======================================"
echo ""

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Compteur de tests
TOTAL=0
PASSED=0
FAILED=0

# Fonction pour tester
test_api() {
    TOTAL=$((TOTAL+1))
    TEST_NAME=$1
    URL=$2
    DATA=$3
    EXPECTED=$4

    echo -n "Test $TOTAL: $TEST_NAME ... "

    RESPONSE=$(curl -s -X POST "$URL" \
        -H "Content-Type: application/json" \
        -d "$DATA")

    if echo "$RESPONSE" | grep -q "$EXPECTED"; then
        echo -e "${GREEN}PASSED${NC}"
        PASSED=$((PASSED+1))
        return 0
    else
        echo -e "${RED}FAILED${NC}"
        echo "  Expected: $EXPECTED"
        echo "  Got: $RESPONSE"
        FAILED=$((FAILED+1))
        return 1
    fi
}

# Tests
echo "=== Tests d'inscription Client ==="
test_api "Inscription client valide" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"client_test_'$(date +%s)'@example.com","password":"password123","name":"Client Test","phone":"+221 77 111 22 33","role":"CLIENT"}' \
    "success.*true"

test_api "Inscription client avec email existant" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"newclient123@example.com","password":"password123","name":"Client Test 2","phone":"+221 77 111 22 33","role":"CLIENT"}' \
    "Cet email est déjà utilisé"

test_api "Inscription client sans mot de passe" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"client_bad_test@example.com","name":"Client Test 3","phone":"+221 77 111 22 33","role":"CLIENT"}' \
    "Tous les champs obligatoires"

echo ""
echo "=== Tests d'inscription Chauffeur ==="
test_api "Inscription chauffeur VTC valide" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"driver_vtc_'$(date +%s)'@example.com","password":"password123","name":"Driver VTC","phone":"+221 77 222 33 44","role":"DRIVER","vehicleType":"VTC","vehiclePlate":"DK '$(date +%s)'","vehicleModel":"Toyota Corolla"}' \
    "success.*true"

test_api "Incription chauffeur TAXI valide" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"driver_taxi_'$(($(date +%s)*2))'@example.com","password":"password123","name":"Driver Taxi","phone":"+221 77 333 44 55","role":"DRIVER","vehicleType":"TAXI","vehiclePlate":"DTX '$(($(date +%s)*3))'","vehicleModel":"Toyota Avensis"}' \
    "success.*true"

test_api "Inscription chauffeur sans véhicule" \
    "http://localhost:3000/api/auth/register" \
    '{"email":"driver_bad_test_'$(($(date +%s)*5))'@example.com","password":"password123","name":"Bad Driver","phone":"+221 77 555 55 55","role":"DRIVER"}' \
    "Informations véhicule requises"

echo ""
echo "=== Tests de Connexion ==="
test_api "Connexion client valide" \
    "http://localhost:3000/api/auth/login" \
    '{"email":"newclient123@example.com","password":"password123"}' \
    "success.*true"

test_api "Connexion chauffeur valide" \
    "http://localhost:3000/api/auth/login" \
    '{"email":"driver1769079372@example.com","password":"password123"}' \
    "success.*true"

test_api "Connexion avec mauvais mot de passe" \
    "http://localhost:3000/api/auth/login" \
    '{"email":"newclient123@example.com","password":"wrongpassword"}' \
    "Identifiants invalides"

test_api "Connexion avec mauvais email" \
    "http://localhost:3000/api/auth/login" \
    '{"email":"nonexistent@example.com","password":"password123"}' \
    "Identifiants invalides"

# Résultats
echo ""
echo "======================================"
echo "Résumé des tests"
echo "======================================"
echo "Total:  $TOTAL"
echo -e "Passés: ${GREEN}$PASSED${NC}"
echo -e "Échoués: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}Tous les tests sont passés! ✅${NC}"
    exit 0
else
    echo -e "${RED}Certains tests ont échoué! ❌${NC}"
    exit 1
fi
