import { Component, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/service/routes/routes';
import { AuthService } from 'src/app/shared/service/auth/auth.service';
import { User } from 'src/app/models/model';

@Component({
    selector: 'app-student-dashboard',
    templateUrl: './student-dashboard.component.html',
    styleUrl: './student-dashboard.component.scss',
    standalone: false
})
export class StudentDashboardComponent implements OnInit {
  public routes = routes;
  isSelected:boolean[]=[false];
  currentUser: User | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Get current user data
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  iconSelect(index:number) : void{
    this.isSelected[index]=!this.isSelected[index]
    }
}
