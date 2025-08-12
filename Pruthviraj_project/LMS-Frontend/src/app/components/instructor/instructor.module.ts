import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { InstructorRoutingModule } from './instructor-routing.module';
import { InstructorComponent } from './instructor.component';
import { FeatherIconModule } from 'src/app/shared/module/feather.module';
import { InstructorTicketsComponent } from './instructor-tickets/instructor-tickets.component';
import { InstructorProfileComponent } from './instructor-profile/instructor-profile.component';
import { InstructorEarningsComponent } from './instructor-earnings/instructor-earnings.component';
import { InstructorDashboardComponent } from './instructor-dashboard/instructor-dashboard.component';
import { InstructorCourseComponent } from './instructor-course/instructor-course.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/module/shared.module';
import { CustomPaginationModule } from 'src/app/shared/service/custom-pagination/custom-pagination.module';
@NgModule({
  declarations: [
    InstructorComponent,
    InstructorTicketsComponent,
    InstructorProfileComponent,
    InstructorEarningsComponent,
    InstructorDashboardComponent,
    InstructorCourseComponent,
  ],
  imports: [
    CommonModule,
    InstructorRoutingModule,
    FeatherIconModule,
    RouterModule,
    SharedModule,
    CustomPaginationModule,
    ReactiveFormsModule,
    FormsModule,
  ],
})
export class InstructorModule { }
