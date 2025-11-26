# Calmi Backend - Stripe Payment Processing

Simple Express.js backend for processing Stripe payments for the Calmi e-commerce site.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Server will run on:** http://localhost:6543

## API Endpoints

### Health Check
- **GET** `/api/health` - Returns server status

### Payment Processing
- **POST** `/api/create-payment-intent` - Creates Stripe payment intent
  - Body: `{ amount, currency, paymentMethodId, items, customer }`

### Webhooks
- **POST** `/api/stripe-webhook` - Stripe webhook endpoint for payment confirmations

## Environment Variables

Create a `.env` file with:
```
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
PORT=6543
NODE_ENV=development
```

## Test Cards

Use these Stripe test cards for testing:
- **Success:** 4242 4242 4242 4242
- **Declined:** 4000 0000 0000 0002
- **Insufficient funds:** 4000 0000 0000 9995
- **Requires authentication:** 4000 0025 0000 3155

## Production Deployment

1. **Deploy to Railway/Heroku/Vercel**
2. **Set environment variables** in hosting platform
3. **Update frontend API URL** in React app

Your Stripe integration is now ready to process real payments! 🎉