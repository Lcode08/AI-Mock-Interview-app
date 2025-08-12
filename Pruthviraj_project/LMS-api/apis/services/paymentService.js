// services/paymentService.js
const Razorpay = require('razorpay');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET
});

const createOrder = async (amount, currency = 'INR', receipt = 'order_receipt') => {
  try {
    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt
    };
    const order = await razorpayInstance.orders.create(options);
    return order;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw error;
  }
};

const verifyPayment = (paymentData) => {
  const crypto = require('crypto');
  const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
  
  hmac.update(paymentData.razorpay_order_id + '|' + paymentData.razorpay_payment_id);
  const generatedSignature = hmac.digest('hex');
  
  return generatedSignature === paymentData.razorpay_signature;
};

module.exports = {
  createOrder,
  verifyPayment
};