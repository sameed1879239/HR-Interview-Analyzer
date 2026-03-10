import requests

try:
    print("Testing Registration...")
    res = requests.post("http://localhost:8000/auth/register", json={
        "name": "New User",
        "email": "newuser@example.com",
        "password": "password123"
    })
    print(res.status_code, res.text)
    
    print("\nTesting Login...")
    res2 = requests.post("http://localhost:8000/auth/login", json={
        "email": "newuser@example.com",
        "password": "password123"
    })
    print(res2.status_code, res2.text)
except Exception as e:
    print("Error:", e)
