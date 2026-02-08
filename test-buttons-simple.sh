#!/bin/bash

echo "========================================="
echo "AXEL BUTTONS TESTING - SIMPLIFIED"
echo "========================================="
echo ""

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

PASSED=0
FAILED=0

echo "Step 1: Get Client and Driver IDs"
echo "--------------------------------------"

CLIENT_ID="cmkfjfl2c0003qnc1a88mlxm0"  # Valid client ID from database
DRIVER_ID="cmkfjfl3b000rqnc1cfbhrrwa"  # Valid driver ID from database

echo "Using Client ID: $CLIENT_ID"
echo "Using Driver ID: $DRIVER_ID"
echo ""

echo "========================================="
echo "CLIENT BUTTONS TESTS"
echo "========================================="
echo ""

echo "1. Create Ride (Réserver un chauffeur)"
echo "--------------------------------------"
response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "{\"clientId\":\"$CLIENT_ID\",\"pickupLat\":14.7167,\"pickupLng\":-17.4677,\"pickupAddress\":\"Dakar Plateau\",\"dropoffLat\":14.7267,\"dropoffLng\":-17.4777,\"dropoffAddress\":\"Sacré-Cœur\",\"type\":\"VTC_AXEL\",\"paymentMethod\":\"WAVE\",\"estimatedDuration\":12}" \
    http://localhost:3000/api/rides 2>/dev/null)

if echo "$response" | grep -q "success.*true"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
    RIDE_ID=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
    echo "Ride ID: $RIDE_ID"
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "2. Call Driver (Appeler le chauffeur)"
echo "--------------------------------------"
response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{}' \
    http://localhost:3000/api/rides/$RIDE_ID/call-driver 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Appel en cours"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "3. Cancel Ride (Annuler la course)"
echo "--------------------------------------"
response=$(curl -s -X PATCH \
    -H "Content-Type: application/json" \
    -d '{"action":"cancel"}' \
    http://localhost:3000/api/rides/$RIDE_ID 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Course annulée"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "4. Create another Ride for Driver tests"
echo "--------------------------------------"
response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "{\"clientId\":\"$CLIENT_ID\",\"pickupLat\":14.7167,\"pickupLng\":-17.4677,\"pickupAddress\":\"Dakar Plateau\",\"dropoffLat\":14.7267,\"dropoffLng\":-17.4777,\"dropoffAddress\":\"Mermoz\",\"type\":\"VTC_AXEL\",\"paymentMethod\":\"WAVE\",\"estimatedDuration\":12}" \
    http://localhost:3000/api/rides 2>/dev/null)

if echo "$response" | grep -q "success.*true"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
    RIDE_ID2=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
    echo "Ride ID: $RIDE_ID2"
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
    RIDE_ID2="test-ride-id"
fi
echo ""

echo "========================================="
echo "DRIVER BUTTONS TESTS"
echo "========================================="
echo ""

echo "5. Accept Ride (Accepter la course)"
echo "--------------------------------------"
response=$(curl -s -X PATCH \
    -H "Content-Type: application/json" \
    -d "{\"action\":\"accept\",\"driverId\":\"$DRIVER_ID\"}" \
    http://localhost:3000/api/rides/$RIDE_ID2 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Course acceptée"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "6. Arrive (Arrivé)"
echo "--------------------------------------"
response=$(curl -s -X PATCH \
    -H "Content-Type: application/json" \
    -d '{"action":"arrived"}' \
    http://localhost:3000/api/rides/$RIDE_ID2 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Chauffeur arrivé"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "7. Start Ride (Démarrer la course)"
echo "--------------------------------------"
response=$(curl -s -X PATCH \
    -H "Content-Type: application/json" \
    -d '{"action":"start"}' \
    http://localhost:3000/api/rides/$RIDE_ID2 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Course démarrée"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "8. Call Client (Appeler le client)"
echo "--------------------------------------"
response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{}' \
    http://localhost:3000/api/rides/$RIDE_ID2/call-client 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Appel en cours"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "9. Complete Ride (Terminer la course)"
echo "--------------------------------------"
response=$(curl -s -X PATCH \
    -H "Content-Type: application/json" \
    -d '{"action":"complete"}' \
    http://localhost:3000/api/rides/$RIDE_ID2 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Course terminée"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "10. Share Ride (Partager le trajet)"
echo "--------------------------------------"
response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{}' \
    http://localhost:3000/api/rides/$RIDE_ID2/share 2>/dev/null)

if echo "$response" | grep -q "success.*true\|Lien de partage\|Trajet partagé"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "11. Get Ride Details"
echo "--------------------------------------"
response=$(curl -s http://localhost:3000/api/rides/$RIDE_ID2 2>/dev/null)

if echo "$response" | grep -q "success.*true"; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC}"
    ((FAILED++))
    echo "Response: $response"
fi
echo ""

echo "========================================="
echo "TEST SUMMARY"
echo "========================================="
echo "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed! ✓${NC}"
else
    echo -e "${RED}Some tests failed!${NC}"
fi
