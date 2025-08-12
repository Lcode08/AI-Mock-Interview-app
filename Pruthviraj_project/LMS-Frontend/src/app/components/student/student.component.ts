import { Component, OnInit } from '@angular/core';
import { NavigationStart, Router, Event as RouterEvent } from '@angular/router';
import { routes } from 'src/app/shared/service/routes/routes';
import { AuthService } from 'src/app/shared/service/auth/auth.service';
import { User } from 'src/app/models/model';

@Component({
    selector: 'app-student',
    templateUrl: './student.component.html',
    styleUrls: ['./student.component.scss'],
    standalone: false
})
export class StudentComponent implements OnInit {
  public routes = routes;
  last = '';
  currentUser: User | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.updateLastFromUrl(this.router.url);
    this.router.events.subscribe((data: RouterEvent) => {
      if (data instanceof NavigationStart) {
        this.updateLastFromUrl(data.url);
      }
    });
  }

  ngOnInit(): void {
    // Get current user data
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log('Student component - Current user updated:', this.currentUser);
      
      // Also check localStorage directly
      const storedUser = localStorage.getItem('currentUser');
      console.log('Student component - Stored user in localStorage:', storedUser);
    });
  }

  private updateLastFromUrl(url: string): void {
    const parts = url.split('/');
    const lastPart = parts[2]?.replace('student-', '').trim();

    if (lastPart === 'profile') {
      this.last = 'My Profile';
    } else if (lastPart === 'courses') {
      this.last = 'Enrolled Courses';
    } else if (lastPart === 'chat') {
      this.last = 'Messages';
    } else if (lastPart === 'quiz'){
      this.last = 'My Quiz Attempts';
    }
    else if (lastPart === 'qa'){
      this.last = 'Question & Answer';
    }
    else if (lastPart === 'tickets'){
      this.last = 'Support Tickets';
    }
    else if (lastPart === 'certificate'){
      this.last = 'My Certificates';
    }
    else if (lastPart === 'quiz-questions'){
      this.last = 'My Quiz Attempts';
    }
    else {
      this.last = lastPart;
    }
  }
}
