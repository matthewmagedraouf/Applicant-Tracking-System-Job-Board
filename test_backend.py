#!/usr/bin/env python
"""
Quick test script to check if Django backend is running and accessible.
Run this script from the Django project root directory.
"""

import requests
import sys
import os

def test_backend():
    """Test basic connectivity to the Django backend."""
    
    # Test basic Django server
    try:
        print("Testing Django server connectivity...")
        response = requests.get('http://localhost:8000/', timeout=5)
        print(f"✅ Django server is running (Status: {response.status_code})")
    except requests.exceptions.ConnectionError:
        print("❌ Django server is not running on http://localhost:8000")
        print("Please start the Django development server with: python manage.py runserver")
        return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Error connecting to Django server: {e}")
        return False
    
    # Test API root
    try:
        print("Testing API root...")
        response = requests.get('http://localhost:8000/api/', timeout=5)
        print(f"✅ API root accessible (Status: {response.status_code})")
        print(f"Response: {response.json()}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Error accessing API root: {e}")
        return False
    
    # Test jobs endpoint
    try:
        print("Testing jobs endpoint...")
        response = requests.get('http://localhost:8000/api/v1/jobs/', timeout=5)
        print(f"✅ Jobs endpoint accessible (Status: {response.status_code})")
        if response.status_code == 200:
            data = response.json()
            print(f"Jobs found: {data.get('count', 'Unknown')}")
        else:
            print(f"Response: {response.text[:200]}...")
    except requests.exceptions.RequestException as e:
        print(f"❌ Error accessing jobs endpoint: {e}")
        return False
    
    # Test CORS headers
    try:
        print("Testing CORS headers...")
        response = requests.options('http://localhost:8000/api/v1/jobs/', 
                                  headers={'Origin': 'http://localhost:3000'}, 
                                  timeout=5)
        cors_headers = {k: v for k, v in response.headers.items() if 'cors' in k.lower() or 'access-control' in k.lower()}
        if cors_headers:
            print("✅ CORS headers found:")
            for header, value in cors_headers.items():
                print(f"  {header}: {value}")
        else:
            print("⚠️  No CORS headers found in OPTIONS response")
            print("Response headers:", dict(response.headers))
    except requests.exceptions.RequestException as e:
        print(f"❌ Error testing CORS: {e}")
        return False
    
    print("\n🎉 Backend connectivity test completed!")
    return True

if __name__ == '__main__':
    success = test_backend()
    sys.exit(0 if success else 1)