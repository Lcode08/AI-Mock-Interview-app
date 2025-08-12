import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/shared/service/data/data.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { routes } from 'src/app/shared/service/routes/routes';
import { welcomeLogin } from 'src/app/models/model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
  message?: string;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: false
})
export class LoginComponent implements OnInit {
  public routes = routes;
  public welcomeLogin: welcomeLogin[] = [];
  passwordVisible = false;
  errorMessage = '';
  successMessage = '';
  isLoading = false;
  isRegistering = false;
  loginForm: FormGroup;
  submitted = false;
  googleLoaded = false;

  public authSlider = {
    dots: true,
    infinite: false,
    speed: 300,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    responsive: [
      {
        breakpoint: 1300,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  }

  constructor(
    private DataService: DataService,
    public router: Router,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private toastr: ToastrService
  ) {
    this.welcomeLogin = this.DataService.welcomeLogin;
    
    // Initialize form with validators
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Check if there's a stored token
    const token = localStorage.getItem('token');

    // Load Google Sign-In API
    this.loadGoogleSignInAPI();
  }

  // Load Google Sign-In API
  loadGoogleSignInAPI(): void {
    // Add Google's script to the document
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      this.initializeGoogleSignIn();
    };
    document.body.appendChild(script);
  }

  // Initialize Google Sign-In button
  initializeGoogleSignIn(): void {
    this.googleLoaded = true;
    
    // Wait for Google API to be fully loaded
    if (window.google && window.google.accounts) {
      window.google.accounts.id.initialize({
        client_id: environment.googleClientId, 
        callback: this.handleGoogleCredentialResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: false,
        use_fedcm_for_prompt: true
      });
    } else {
      // If Google API isn't ready yet, retry after a short delay
      setTimeout(() => this.initializeGoogleSignIn(), 100);
    }
  }

  // Explicitly render Google sign-in button
  renderGoogleButton(): void {
    if (window.google && window.google.accounts && this.googleLoaded) {
      window.google.accounts.id.renderButton(
        document.getElementById('googleSignInButton')!,
        { theme: 'outline', size: 'large', width: 240 }
      );
    }
  }

  handleGoogleCredentialResponse(response: any): void {
    console.log('Google credential response received:', { hasCredential: !!response.credential });
    
    // Extract the credential
    const credential = response.credential;
    if (!credential) {
      console.error('No credential in Google response');
      this.toastr.error('Google authentication failed', 'Error');
      return;
    }

    this.isLoading = true;
    console.log('Sending Google login request to:', `${environment.apiUrl}api/auth/google-login`);
    
    this.http.post<LoginResponse>(`${environment.apiUrl}api/auth/google-login`, { credential })
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          console.log('Google login response:', response);
          
          if (!response.success || !response.token || !response.user) {
            console.error('Invalid response structure:', response);
            this.toastr.error('Invalid response from server', 'Login Failed');
            return;
          }

          localStorage.setItem('token', response.token);
          const userData = {
            id: response.user.id,
            email: response.user.email,
            fullName: response.user.fullName,
            role: response.user.role
          };
          localStorage.setItem('currentUser', JSON.stringify(userData));
          console.log('Google login successful, stored user data:', userData);
          
          // Show success toast
          this.toastr.success(`Welcome ${userData.fullName}!`, 'Google Login Successful');

          switch(userData.role.toLowerCase()){
            case 'admin':
              this.router.navigate([routes.home2]); 
              break;
            case 'instructor':
              this.router.navigate([routes.instructor_dashboard]);
              break;
            case 'student':
              this.router.navigate([routes.students_Dashboard]);
              break;
            default:
              this.router.navigate([routes.home2]); 
          }
        },
        error: (error: HttpErrorResponse) => {
          console.error('Google login failed:', error);
          console.error('Error details:', {
            status: error.status,
            statusText: error.statusText,
            url: error.url,
            message: error.error?.message,
            fullError: error.error
          });
          
          let errorMessage = 'Failed to authenticate with Google. Please try again.';
          
          if (error.status === 0) {
            errorMessage = 'Network error. Please check your connection and try again.';
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.status === 500) {
            errorMessage = 'Server error. Please try again later.';
          }
          
          this.errorMessage = errorMessage;
          this.toastr.error(errorMessage, 'Google Login Failed');
        }
      });
  }

  // Click handler for Google login
  signInWithGoogle(): void {
    if (window.google && window.google.accounts) {
      window.google.accounts.id.prompt();
    } else {
      this.errorMessage = 'Google Sign-In is not available. Please try again later.';
    }
  }

  // Convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  togglePassword(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  // Detect role based on email
  detectRole(email: string): string {
    if (email === 'admin@gmail.com') {
      return 'admin';
    }
    
    // First try to fetch from remembered user data if available
    const rememberedUser = localStorage.getItem('currentUser');
    if (rememberedUser) {
      try {
        const userData = JSON.parse(rememberedUser);
        if (userData.email === email && userData.role) {
          return userData.role;
        }
      } catch (e) {
        console.error('Error parsing remembered user data', e);
      }
    }

    if (email.includes('instructor') || email.endsWith('instructor.edu')) {
      return 'instructor';
    }
    
    // Default to student role
    return 'student';
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';
  
    // Stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }
    
    const email = this.loginForm.value.username;
    const password = this.loginForm.value.password;
    const role = this.detectRole(email);
  
    this.isLoading = true;
    const loginPayload = {
      email: email,
      password: password,
      role: role
    };
  
    console.log('Login Payload:', loginPayload);
  
    this.http.post<LoginResponse>(`${environment.apiUrl}api/auth/login`, loginPayload)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          console.log('Login successful:', response);
          localStorage.setItem('token', response.token);
          const userData = {
            id: response.user.id,
            email: response.user.email,
            fullName: response.user.fullName,
            role: response.user.role || role // Use role from response if available
          };
          localStorage.setItem('currentUser', JSON.stringify(userData));
          console.log('Login successful, stored user data:', userData);
          
          // Show success toast
          this.toastr.success(`Welcome back, ${userData.fullName}!`, 'Login Successful');
  
          switch(userData.role.toLowerCase()){
            case 'admin':
              this.router.navigate([routes.home2]); 
              break;
            case 'instructor':
              this.router.navigate([routes.instructor_dashboard]);
              break;
            case 'student':
              this.router.navigate([routes.students_Dashboard]);
              break;
            default:
              this.router.navigate([routes.home2]); 
          }
        },
        error: (error: HttpErrorResponse) => {
          console.error('Login failed:', error);
          if (error.status === 401) {
            // If first attempt fails with default role, try with other roles
            this.tryAlternativeRoles(loginPayload.email, loginPayload.password);
          } else if (error.error?.message) {
            this.errorMessage = error.error.message;
            this.toastr.error(error.error.message, 'Login Failed');
          } else {
            this.errorMessage = 'Invalid credentials. Please check your email and password.';
            this.toastr.error('Invalid credentials. Please check your email and password.', 'Login Failed');
          }
        }
      });
  }
  
  // Try alternative roles if the first login attempt fails
  tryAlternativeRoles(email: string, password: string) {
    // Get current role
    const currentRole = this.detectRole(email);
    
    // Define alternative roles
    const roles = ['student', 'instructor', 'admin'].filter(role => role !== currentRole);
    
    // Try the first alternative role
    this.tryNextRole(email, password, roles, 0);
  }
  
  tryNextRole(email: string, password: string, roles: string[], index: number) {
    if (index >= roles.length) {
      // We've tried all roles, show error
      this.errorMessage = 'Invalid credentials. Please check your email and password.';
      return;
    }
    
    const role = roles[index];
    const loginPayload = { email, password, role };
    
    this.isLoading = true;
    this.http.post<LoginResponse>(`${environment.apiUrl}api/auth/login`, loginPayload)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          console.log(`Login successful with role ${role}:`, response);
          localStorage.setItem('token', response.token);
          const userData = {
            id: response.user.id,
            email: response.user.email,
            fullName: response.user.fullName,
            role: response.user.role || role
          };
          localStorage.setItem('currentUser', JSON.stringify(userData));
          
          switch(userData.role.toLowerCase()){
            case 'admin':
              this.router.navigate([routes.home2]); 
              break;
            case 'instructor':
              this.router.navigate([routes.instructor_dashboard]);
              break;
            case 'student':
              this.router.navigate([routes.students_Dashboard]);
              break;
            default:
              this.router.navigate([routes.home2]); 
          }
        },
        error: () => {
          // Try the next role
          this.tryNextRole(email, password, roles, index + 1);
        }
      });
  }
}

// Add interface for Google global object
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: () => void;
          renderButton: (element: HTMLElement, options: any) => void;
        }
      }
    };
  }
}