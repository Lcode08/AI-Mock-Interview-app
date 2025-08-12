// src/app/components/payment/payment.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentComponent } from './payment.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    PaymentComponent  // Import it instead of declaring it
  ],
  exports: [PaymentComponent]  // You can still export it
})
export class PaymentModule { }