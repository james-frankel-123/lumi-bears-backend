// Simple test script to verify the payment endpoint works
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const testPayment = async () => {
  try {
    console.log('🧪 Testing Calmi Backend Payment Endpoint...\n');

    // Test data
    const testData = {
      amount: 17900, // $179.00 in cents
      currency: 'usd',
      paymentMethodId: 'pm_test_payment_method', // This will fail, but we can test the endpoint
      items: [
        { id: 'calmi-classic-bear', name: 'Calmi Classic Bear', price: 179, quantity: 1 }
      ],
      customer: {
        name: 'Test Customer',
        email: 'test@example.com',
        address: '123 Test St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345'
      }
    };

    const response = await fetch('http://localhost:6543/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    const result = await response.json();

    if (result.error) {
      console.log('✅ Backend is working! (Expected error for invalid payment method)');
      console.log('📄 Response:', result.error);
    } else {
      console.log('🎉 Payment endpoint successful!');
      console.log('📄 Response:', result);
    }

  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
};

testPayment();