import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ComponentsRoutingModule } from './components-routing.module';
import { ComponentsComponent } from './components.component';
import { AdminHeaderComponent } from '../layouts/admin-header/admin-header.component';
import { HeaderComponent } from '../layouts/header/header.component';
import { SharedModule } from '../shared/module/shared.module';
import { FooterTopContainerComponent } from '../layouts/footer/footer-top-container/footer-top-container.component';
import { FooterComponent } from '../layouts/footer/footer.component';
import { PaymentComponent } from './payment/payment.component';
import { FormsModule } from '@angular/forms';
// import { HeaderComponent } from './home-list/home2/components/header/header.component';

@NgModule({
  declarations: [
    ComponentsComponent,
    // HeaderComponent,
    HeaderComponent,
    AdminHeaderComponent,
    FooterTopContainerComponent,
    FooterComponent,
    
  ],
  imports: [CommonModule, ComponentsRoutingModule, SharedModule, FormsModule],
})
export class ComponentsModule {}
