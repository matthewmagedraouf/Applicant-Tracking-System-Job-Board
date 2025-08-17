// Simple API test to reproduce the frontend fetch error
const API_BASE_URL = 'http://localhost:8000/api/v1';

async function testLogin() {
  try {
    console.log('Testing login API...');
    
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

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Login successful!');
    console.log('User:', data.user.email);

    // Test PersonalInfo API with the token
    return testPersonalInfo(data.tokens.access);

  } catch (error) {
    console.error('Login failed:', error.message);
    console.error('Error details:', error);
  }
}

async function testPersonalInfo(token) {
  try {
    console.log('\nTesting PersonalInfo API...');
    
    const response = await fetch(`${API_BASE_URL}/profile/personal-info/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        first_name: 'Test',
        last_name: 'User',
        birth_date: '1990-01-01',
        gender: 'male',
        nationality: 'Egyptian',
        marital_status: 'single',
        military_service: 'completed'
      })
    });

    console.log('PersonalInfo response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const data = await response.json();
    console.log('PersonalInfo saved successfully!');
    console.log('Name:', data.first_name, data.last_name);

  } catch (error) {
    console.error('PersonalInfo failed:', error.message);
    console.error('Error details:', error);
  }
}

// Run the test
testLogin();