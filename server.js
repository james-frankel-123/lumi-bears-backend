require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = process.env.STRIPE_SECRET_KEY ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null;

const app = express();
const PORT = process.env.PORT || 6543;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'https://familyinnovationgroup.com', 'https://www.familyinnovationgroup.com', 'https://lumibears.com', 'https://www.lumibears.com'], // Production domains
  credentials: true
}));

// For webhooks - must come before express.json()
app.use('/api/stripe-webhook', express.raw({type: 'application/json'}));

// JSON middleware for other routes
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Lumi Backend Server is running',
    timestamp: new Date().toISOString()
  });
});

// Create payment intent endpoint
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency, paymentMethodId, items, customer } = req.body;

    console.log('Creating payment intent:', {
      amount,
      currency: currency || 'usd',
      customerEmail: customer?.email,
      itemsCount: items?.length
    });

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount, // Amount in cents
      currency: currency || 'usd',
      payment_method: paymentMethodId,
      confirmation_method: 'manual',
      confirm: true,
      return_url: 'https://your-site.com/return',
      metadata: {
        customer_email: customer.email,
        customer_name: customer.name,
        items: JSON.stringify(items)
      },
      shipping: {
        address: {
          line1: customer.address,
          city: customer.city,
          state: customer.state,
          postal_code: customer.zipCode,
          country: 'US',
        },
        name: customer.name,
      },
    });

    // Handle different payment intent statuses
    if (paymentIntent.status === 'requires_action') {
      res.send({
        requires_action: true,
        client_secret: paymentIntent.client_secret
      });
    } else if (paymentIntent.status === 'succeeded') {
      // Payment succeeded
      console.log('Payment succeeded:', paymentIntent.id);
      
      // Here you would:
      // 1. Save order to database
      // 2. Update inventory
      // 3. Send confirmation email
      // 4. Trigger fulfillment process
      
      res.send({ 
        success: true,
        payment_intent: paymentIntent
      });
    } else {
      res.status(400).send({
        error: 'Invalid PaymentIntent status'
      });
    }
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).send({
      error: error.message
    });
  }
});

// Webhook endpoint for Stripe events
app.post('/api/stripe-webhook', (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('PaymentIntent was successful:', paymentIntent.id);
      handleSuccessfulPayment(paymentIntent);
      break;
    
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('PaymentIntent failed:', failedPayment.id);
      handleFailedPayment(failedPayment);
      break;
    
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({received: true});
});

async function handleSuccessfulPayment(paymentIntent) {
  // Implementation for successful payment:
  // 1. Update order status in database
  // 2. Send confirmation email to customer
  // 3. Notify fulfillment team
  // 4. Update inventory
  console.log('Processing successful payment:', paymentIntent.id);
  
  // TODO: Add your business logic here
  // - Save order to your database
  // - Send confirmation email
  // - Update inventory
  // - Notify fulfillment team
}

async function handleFailedPayment(paymentIntent) {
  // Implementation for failed payment:
  // 1. Log the failure
  // 2. Notify customer
  // 3. Update order status
  console.log('Processing failed payment:', paymentIntent.id);
  
  // TODO: Add your error handling logic here
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Lumi Backend Server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`💳 Payment endpoint: http://localhost:${PORT}/api/create-payment-intent`);
});