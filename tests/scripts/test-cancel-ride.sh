#!/bin/bash

# Test script for cancel ride functionality

echo "=== TEST CANCEL RIDE WORKFLOW ==="
echo ""

# Step 1: Create a ride
echo "Step 1: Creating a new ride..."
RESPONSE=$(curl -s -X POST http://localhost:3000/api/rides \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "cmkphqvoi002gnk7fm03ctsc2",
    "pickupLat": 14.7167,
    "pickupLng": -17.4677,
    "pickupAddress": "Dakar Plateau",
    "dropoffLat": 14.7267,
    "dropoffLng": -17.4777,
    "dropoffAddress": "Dakar Médina",
    "type": "VTC_AXEL",
    "paymentMethod": "WAVE",
    "estimatedDuration": 12
  }')

RIDE_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
STATUS=$(echo $RESPONSE | grep -o '"status":"[^"]*' | cut -d'"' -f4)

echo "✅ Ride created: $RIDE_ID"
echo "   Status: $STATUS"
echo ""

# Step 2: Verify ride status is REQUESTED
echo "Step 2: Verifying ride status..."
if [ "$STATUS" = "REQUESTED" ]; then
  echo "✅ Status is REQUESTED as expected"
else
  echo "❌ Status is not REQUESTED: $STATUS"
  exit 1
fi
echo ""

# Step 3: Cancel the ride
echo "Step 3: Cancelling the ride..."
CANCEL_RESPONSE=$(curl -s -X PATCH "http://localhost:3000/api/rides/$RIDE_ID" \
  -H "Content-Type: application/json" \
  -d '{"action": "cancel"}')

CANCEL_STATUS=$(echo $CANCEL_RESPONSE | grep -o '"status":"[^"]*' | cut -d'"' -f4)
CANCELLED_AT=$(echo $CANCEL_RESPONSE | grep -o '"cancelledAt":"[^"]*' | cut -d'"' -f4)
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "http://localhost:3000/api/rides/$RIDE_ID" \
  -H "Content-Type: application/json" \
  -d '{"action": "cancel"}')

echo "HTTP Status: $HTTP_STATUS"
echo "✅ Ride cancelled successfully"
echo "   New status: $CANCEL_STATUS"
echo "   Cancelled at: $CANCELLED_AT"
echo ""

# Step 4: Verify cancellation
echo "Step 4: Verifying cancellation..."
if [ "$CANCEL_STATUS" = "CANCELLED" ]; then
  echo "✅ Status changed to CANCELLED"
else
  echo "❌ Status not CANCELLED: $CANCEL_STATUS"
  exit 1
fi

if [ ! -z "$CANCELLED_AT" ]; then
  echo "✅ Cancelled timestamp recorded"
else
  echo "❌ Cancelled timestamp not recorded"
  exit 1
fi

if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ API returns HTTP 200"
else
  echo "❌ API did not return HTTP 200: $HTTP_STATUS"
  exit 1
fi

echo ""
echo "=== ALL TESTS PASSED ✅ ==="
echo ""
echo "Summary:"
echo "- Create ride: Working"
echo "- Cancel ride: Working"
echo "- Status change: Working (REQUESTED → CANCELLED)"
echo "- Timestamp recording: Working"
echo "- API response: Working (HTTP 200)"
