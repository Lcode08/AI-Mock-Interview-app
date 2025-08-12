import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StudentComponent } from './student.component';
import { StudentDashboardComponent } from './student-dashboard/student-dashboard.component';
import { StudentMessageComponent } from './student-message/student-message.component';
import { StudentQaComponent } from './student-qa/student-qa.component';
import { StudentOrderHistoryComponent } from './student-order-history/student-order-history.component';
import { StudentWishlistComponent } from './student-wishlist/student-wishlist.component';
import { StudentCoursesComponent } from './student-courses/student-courses.component';
import { StudentProfileComponent } from './student-profile/student-profile.component';
import { StudentReviewsComponent } from './student-reviews/student-reviews.component';
import { StudentCertificateComponent } from './student-certificate/student-certificate.component';

const routes: Routes = [
  {
    path: '',
    component: StudentComponent,
    children: [

      {
        path: 'student-profile',
        component: StudentProfileComponent,
      },
      { path: 'student-dashboard', component: StudentDashboardComponent },
      { path: 'student-quiz-questions', component: StudentQaComponent },
      { path: 'student-message', component: StudentMessageComponent },
      {
        path: 'student-order-history',
        component: StudentOrderHistoryComponent,
      },
      { path: 'student-wishlist', component: StudentWishlistComponent },
      { path: 'student-courses', component: StudentCoursesComponent },
      { path: 'student-certificate', component: StudentCertificateComponent },
      { path: 'student-reviews', component: StudentReviewsComponent },
      {
        path: 'settings',
        loadChildren: () =>
          import('./settings/settings.module').then((m) => m.SettingsModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StudentRoutingModule {}
