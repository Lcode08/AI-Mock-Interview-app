import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  private getFileHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Don't set Content-Type for file uploads, let browser set it
    });
  }

  // Get user profile
  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}api/profile`, {
      headers: this.getHeaders()
    });
  }

  // Update user profile
  updateProfile(profileData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/profile`, profileData, {
      headers: this.getHeaders()
    });
  }

  // Upload profile picture
  uploadProfilePicture(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('profilePicture', file);

    return this.http.post(`${this.apiUrl}api/profile/upload-picture`, formData, {
      headers: this.getFileHeaders()
    });
  }

  // Education CRUD operations
  addEducation(educationData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}api/profile/education`, educationData, {
      headers: this.getHeaders()
    });
  }

  updateEducation(educationId: string, educationData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/profile/education/${educationId}`, educationData, {
      headers: this.getHeaders()
    });
  }

  deleteEducation(educationId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}api/profile/education/${educationId}`, {
      headers: this.getHeaders()
    });
  }

  // Experience CRUD operations
  addExperience(experienceData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}api/profile/experience`, experienceData, {
      headers: this.getHeaders()
    });
  }

  updateExperience(experienceId: string, experienceData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/profile/experience/${experienceId}`, experienceData, {
      headers: this.getHeaders()
    });
  }

  deleteExperience(experienceId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}api/profile/experience/${experienceId}`, {
      headers: this.getHeaders()
    });
  }

  // Update social links
  updateSocialLinks(socialLinks: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/profile/social-links`, socialLinks, {
      headers: this.getHeaders()
    });
  }
}