import requests
import json
import time

BASE_URL = "http://localhost:3001" # Running on 3001 port in dev

def test_unauthorized_access():
    print("\n--- Testing Unauthorized Access (Should be blocked) ---")
    endpoints = [
        ("/api/rides", "GET"),
        ("/api/rides", "POST"),
        ("/api/payments/process", "POST")
    ]
    
    for path, method in endpoints:
        print(f"Testing {method} {path}...")
        try:
            if method == "GET":
                response = requests.get(f"{BASE_URL}{path}")
            else:
                response = requests.post(f"{BASE_URL}{path}", json={})
            
            # NextAuth middleware usually redirects to signin for pages, 
            # but for API it should return 401 or redirect depending on config.
            # In our case, getServerSession returns null -> we return 401.
            if response.status_code in [401, 403, 307]:
                print(f"✅ Correctly blocked: {response.status_code}")
            else:
                print(f"❌ Weakness! Endpoint returned {response.status_code}")
                if response.status_code == 200:
                    print(f"   Body: {response.text[:100]}...")
        except Exception as e:
            print(f"❌ Error connecting to server: {e}")

def test_registration_flow():
    print("\n--- Testing Secure Registration (Should be allowed + Zod check) ---")
    # Test valid registration
    new_user = {
        "email": f"test_{int(1000 * time.time())}@example.com",
        "password": "securepassword123",
        "name": "Audit Test User",
        "role": "CLIENT"
    }
    
    print("Testing valid registration...")
    response = requests.post(f"{BASE_URL}/api/auth/register", json=new_user)
    if response.status_code == 200:
        print("✅ Registration successful")
    else:
        print(f"❌ Registration failed: {response.status_code}")
        print(f"   Response: {response.text}")

    # Test invalid registration (Zod check)
    print("Testing invalid registration (short password)...")
    invalid_user = new_user.copy()
    invalid_user["password"] = "123"
    response = requests.post(f"{BASE_URL}/api/auth/register", json=invalid_user)
    if response.status_code == 400:
        print("✅ Zod validation correctly rejected short password")
    else:
        print(f"❌ Error! Server accepted short password with status {response.status_code}")

if __name__ == "__main__":
    test_unauthorized_access()
    test_registration_flow()
