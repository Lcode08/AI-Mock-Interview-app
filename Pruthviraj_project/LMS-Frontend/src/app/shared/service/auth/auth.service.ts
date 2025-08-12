import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { User, AuthResponse } from 'src/app/models/model';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}api/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadStoredUser();
    this.setupTabCloseListener();
  }

  private setupTabCloseListener(): void {
    // Note: Removed automatic logout on tab close for better UX in LMS
    // Users should be able to have multiple tabs open without losing session
  }

  public loadStoredUser(): void {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('currentUser');
  
    if (token && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        
        // Check if the user structure is valid
        if (user && user.role) {
          this.currentUserSubject.next(user);
        } else {
          console.error('Invalid user structure');
          this.clearAuthData();
        }
      } catch (e) {
        console.error('Error parsing stored user:', e);
        this.clearAuthData();
      }
    } else {
      this.clearAuthData();
    }
  }
  
  // Clear auth data - enhanced to ensure complete cleanup
  private clearAuthData(): void {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('rememberedEmail');
      localStorage.removeItem('refreshToken'); 
      sessionStorage.removeItem('token'); // Also check session storage just in case
      this.currentUserSubject.next(null);
    } catch (e) {
      console.error('Error clearing auth data:', e);
    }
  }
  
  getRegister(userData: any): Observable<AuthResponse> {
    const requestBody = {
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'student'
    };
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, requestBody).pipe(
      tap((response: AuthResponse) => {
        if (response && response.success && response.token && response.user) {
          console.log('Registration successful, storing user data:', response.user);
          localStorage.setItem('token', response.token);
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          this.currentUserSubject.next(response.user);
        }
      }),
      catchError(this.handleError)
    );
  }

  login(credentials: { email: string; password: string; role: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: AuthResponse) => {
        if (response && response.success && response.token && response.user) {
          console.log('Storing user data:', response.user);
          localStorage.setItem('token', response.token);
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          this.currentUserSubject.next(response.user);
          console.log('User data stored, currentUser now:', this.currentUserSubject.value);
        }
      }),
      catchError((error) => {
        console.error('Login error:', error);
        return this.handleError(error);
      })
    );
  }

  logout(): void {
    // Attempt to invalidate token on the server if needed
    const token = this.getToken();
    if (token) {
      // Optionally call a backend endpoint to invalidate the token
      // this.http.post(`${this.apiUrl}/logout`, {}, this.getAuthHeaders())
      //   .pipe(catchError(() => of(null)))
      //   .subscribe(() => {
      //     this.clearAuthData();
      //     this.router.navigate(['/auth/login']);
      //   });
      
      // For now, just clear local data and redirect
      this.clearAuthData();
      this.router.navigate(['/auth/login']);
    } else {
      this.clearAuthData();
      this.router.navigate(['/auth/login']);
    }
  }
  
  // Add extra logging to getCurrentUser and getUserRole
  getCurrentUser(): any {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  }
  
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserRole(): string | null {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    const isAdmin = user?.role === 'admin';
    console.log('isAdmin:', isAdmin); 
    return isAdmin;
  }
  
  isInstructor(): boolean {
    const user = this.getCurrentUser();
    const isInstructor = user?.role === 'instructor' || user?.role === 'admin';
    console.log('isInstructor:', isInstructor); 
    return isInstructor;
  }

  isStudent(): boolean {
    return this.getCurrentUser()?.role === 'student';
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token') && !!this.getCurrentUser();
  }

  addInstructor(instructorData: any): Observable<AuthResponse> {
    if (!this.isAdmin()) {
      return throwError(() => new Error('Unauthorized: Admin access required'));
    }

    const requestBody = {
      ...instructorData,
      role: 'instructor'
    };

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/add-instructor`, 
      requestBody,
      this.getAuthHeaders()
    ).pipe(
      catchError(this.handleError)
    );
  }

  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
  }

  private refreshToken() {
    return this.http.post(`${this.apiUrl}/refresh-token`, {
      refreshToken: localStorage.getItem('refreshToken')
    }).pipe(
      tap((res: any) => {
        localStorage.setItem('token', res.newToken);
      })
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = error.error?.message || `Error Code: ${error.status}\nMessage: ${error.message}`;
      
      if (error.status === 401) {
        this.clearAuthData();
        this.router.navigate(['/auth/login']);
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }

  validateToken(): Observable<boolean> {
    const token = localStorage.getItem('token');
    if (!token) {
      return of(false);  
    }

    return this.http.get<{ valid: boolean }>(`${this.apiUrl}/validate-token`, this.getAuthHeaders())
      .pipe(
        map(response => response.valid),
        catchError(() => {
          this.clearAuthData();
          this.router.navigate(['/auth/login']);
          return of(false);  
        })
      );
  }
}