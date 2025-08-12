// src/app/components/payment/payment.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentService } from 'src/app/shared/service/payment/payment.service'; 

declare var Razorpay: any;

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss'],
  imports: [CommonModule, FormsModule]
})
export class PaymentComponent implements OnInit {
  amount: number = 0;
  paymentProcessing: boolean = false;

  constructor(private paymentService: PaymentService) { }

  ngOnInit(): void {
    this.paymentService.loadRazorpayScript().then(loaded => {
      if (!loaded) {
        alert('Failed to load Razorpay SDK. Please check your internet connection.');
      }
    });
  }

  initiatePayment(): void {
    if (this.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    this.paymentProcessing = true;
    this.paymentService.createOrder(this.amount).subscribe(
      response => {
        this.paymentProcessing = false;
        this.openRazorpayCheckout(response);
      },
      error => {
        this.paymentProcessing = false;
        console.error('Payment initiation error:', error);
        alert('Failed to initiate payment. Please try again.');
      }
    );
  }

  openRazorpayCheckout(orderData: any): void {
    const options = {
      key: orderData.keyId,
      amount: orderData.amount * 100, // Amount in paise
      currency: orderData.currency,
      name: 'Your Company Name',
      description: 'Payment for your service',
      image: 'your-logo-url', // Optional
      order_id: orderData.orderId,
      handler: (response: any) => {
        this.verifyPayment(response);
      },
      prefill: {
        name: 'Customer Name', // Can be dynamically set based on logged-in user
        email: 'customer@example.com',
        contact: '9999999999'
      },
      notes: {
        address: 'Your Company Address'
      },
      theme: {
        color: '#3399cc'
      },
      modal: {
        ondismiss: () => {
          console.log('Payment cancelled');
        }
      }
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
  }

  verifyPayment(paymentResponse: any): void {
    this.paymentService.verifyPayment(paymentResponse).subscribe(
      response => {
        alert('Payment successful!');
        // Handle successful payment (redirect to success page, update UI, etc.)
      },
      error => {
        console.error('Payment verification error:', error);
        alert('Payment verification failed. Please contact support.');
      }
    );
  }
}