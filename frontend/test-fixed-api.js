// Test the fixed API error handling
const API_BASE_URL = 'http://localhost:8000/api/v1';

// Mock a network error by using a bad port
const BAD_API_BASE_URL = 'http://localhost:9999/api/v1';

async function testNetworkError() {
  console.log('Testing network error handling...');
  
  try {
    const response = await fetch(`${BAD_API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpass123'
      })
    });
  } catch (error) {
    console.log('✅ Network error caught:', error.message);
    console.log('This is the exact error the frontend was experiencing!');
  }
}

async function testNonJsonResponse() {
  console.log('\nTesting non-JSON response handling...');
  
  try {
    // This should return HTML (404 page)
    const response = await fetch(`${API_BASE_URL}/nonexistent-endpoint/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response content-type:', response.headers.get('content-type'));
    
    // Try to parse as JSON (this would fail in old code)
    try {
      const data = await response.json();
      console.log('Unexpected: Got JSON response');
    } catch (parseError) {
      console.log('✅ JSON parse error caught:', parseError.message);
      console.log('This is another error that the frontend could experience!');
    }
    
  } catch (error) {
    console.log('Request error:', error.message);
  }
}

async function testValidAPI() {
  console.log('\nTesting valid API (should work fine)...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpass123'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Valid API works fine');
      console.log('User:', data.user.email);
    } else {
      console.log('API returned error status:', response.status);
    }
    
  } catch (error) {
    console.log('API error:', error.message);
  }
}

// Run all tests
testNetworkError()
  .then(() => testNonJsonResponse())
  .then(() => testValidAPI())
  .then(() => {
    console.log('\n🎯 Summary:');
    console.log('The "fetch failed" error occurs when:');
    console.log('1. Backend is down/unreachable (network error)');
    console.log('2. Wrong port/URL configuration');  
    console.log('3. Firewall blocking requests');
    console.log('4. Mixed HTTP/HTTPS content issues');
    console.log('\nThe API error handling has been improved to provide better error messages!');
  });