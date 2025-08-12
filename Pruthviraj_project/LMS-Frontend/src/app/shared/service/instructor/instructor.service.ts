import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InstructorService {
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
    return this.http.get(`${this.apiUrl}api/instructor/dashboard-stats`, {
      headers: this.getHeaders()
    });
  }

  // Courses
  getCourses(params?: any): Observable<any> {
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

    return this.http.get(`${this.apiUrl}api/instructor/courses${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  createCourse(courseData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}api/instructor/courses`, courseData, {
      headers: this.getHeaders()
    });
  }

  updateCourse(courseId: string, courseData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}api/instructor/courses/${courseId}`, courseData, {
      headers: this.getHeaders()
    });
  }

  deleteCourse(courseId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}api/instructor/courses/${courseId}`, {
      headers: this.getHeaders()
    });
  }

  // Students
  getStudents(params?: any): Observable<any> {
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

    return this.http.get(`${this.apiUrl}api/instructor/students${queryParams}`, {
      headers: this.getHeaders()
    });
  }

  getStudentDetails(studentId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}api/instructor/students/${studentId}`, {
      headers: this.getHeaders()
    });
  }
}