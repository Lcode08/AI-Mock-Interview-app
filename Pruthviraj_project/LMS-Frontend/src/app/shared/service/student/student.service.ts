import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Dashboard Stats
  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}api/student/dashboard-stats`, {
      headers: this.getHeaders()
    });
  }

  // Available Courses
  getAvailableCourses(params?: any): Observable<any> {
    let queryParams = '';
    if (params) {
      const searchParams = new URLSearchParams();
      Object.keys(params).forEach(key => {
        if (params[key]) {
          searchParams.append(key, params[key]);
        }
      });
      queryParams = searchParams.toString() ? `?${searchParams.toString()}` : '';
    }

    return this.http.get(`${this.apiUrl}api/student/available-courses${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  // Enrolled Courses
  getEnrolledCourses(params?: any): Observable<any> {
    let queryParams = '';
    if (params) {
      const searchParams = new URLSearchParams();
      Object.keys(params).forEach(key => {
        if (params[key]) {
          searchParams.append(key, params[key]);
        }
      });
      queryParams = searchParams.toString() ? `?${searchParams.toString()}` : '';
    }

    return this.http.get(`${this.apiUrl}api/student/enrolled-courses${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  // Enroll in Course
  enrollInCourse(courseId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}api/student/enroll/${courseId}`, {}, {
      headers: this.getHeaders()
    });
  }

  // Update Progress
  updateProgress(enrollmentId: string, progressData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/student/progress/${enrollmentId}`, progressData, {
      headers: this.getHeaders()
    });
  }

  // Get Course Details
  getCourseDetails(courseId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}api/student/course/${courseId}`, {
      headers: this.getHeaders()
    });
  }
}