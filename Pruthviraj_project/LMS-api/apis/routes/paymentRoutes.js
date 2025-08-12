const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');

// Initialize Razorpay with your test keys
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID ,
  key_secret: process.env.RAZORPAY_SECRET 
});

// Create order endpoint
router.post('/orders', async (req, res) => {
  try {
    console.log('Order creation request received:', req.body);
    const { amount, currency = 'INR', receipt = 'order_receipt' } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }
    
    const options = {
      amount: amount * 100, // Amount in smallest currency unit (paise)
      currency,
      receipt
    };
    
    const order = await razorpay.orders.create(options);
    console.log('Order created:', order);
    
    res.status(200).json({
      orderId: order.id,
      amount: order.amount / 100,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'your_test_key_id'
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Failed to create payment order', error: error.message });
  }
});

// Verify payment route
router.post('/verify', (req, res) => {
  try {
    console.log('Payment verification request received:', req.body);
    // Add verification logic here
    res.status(200).json({ message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

module.exports = router;