import { Component, OnInit } from '@angular/core';
import { ProfileService } from 'src/app/shared/service/profile/profile.service';
import { routes } from 'src/app/shared/service/routes/routes';

interface data {
  active?:boolean;
}

@Component({
    selector: 'app-instructor-profile',
    templateUrl: './instructor-profile.component.html',
    styleUrls: ['./instructor-profile.component.scss'],
    standalone: false
})
export class InstructorProfileComponent implements OnInit {
  public routes = routes;
  public userProfile: any = {};
  public isLoading = true;

  constructor(private profileService: ProfileService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        if (response.success) {
          this.userProfile = response.data;
          console.log('Profile loaded:', this.userProfile);
        }
      },
      error: (error) => {
        console.error('Error loading profile:', error);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  toggleClass(data: data) {
    data.active = !data.active;
  }

  // Helper methods to display data or 'N/A'
  getDisplayValue(value: any): string {
    return value || 'N/A';
  }

  getFormattedDate(date: any): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getAge(): string {
    if (!this.userProfile.dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(this.userProfile.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  }

  getFullName(): string {
    if (this.userProfile.fullName) return this.userProfile.fullName;
    if (this.userProfile.firstName || this.userProfile.lastName) {
      return `${this.userProfile.firstName || ''} ${this.userProfile.lastName || ''}`.trim();
    }
    return 'N/A';
  }
}
