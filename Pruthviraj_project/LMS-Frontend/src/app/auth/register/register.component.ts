import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { welcomeLogin } from 'src/app/models/model';
import { DataService } from 'src/app/shared/service/data/data.service';
import { routes } from 'src/app/shared/service/routes/routes';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { AuthService } from 'src/app/shared/service/auth/auth.service';
import { environment } from 'src/environments/environment';
interface Register {
  img: string;
  name: string;
  email: string;
  content1?: string;
  content2?: string;
  paragraph?: string;
}
@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
routes=routes;
 public welcomeLogin: welcomeLogin[] = [];
   password: boolean[] = [false]; // Add more as needed
   public registerFormCustom = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    agreeTerms: false
  };

  public passwordResponce = {
    passwordResponceText: '',
    passwordResponceImage: '',
    passwordResponceKey: ''
  };
  public register: Register[] = [];
  public passwordType = 'password';
  public typingStarted = false;
  public errorMessage = '';
  public isLoading = false;

   togglePassword(index:number): void {
     this.password[index]= !this.password[index];
   }
   public authSlider ={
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
    private authService: AuthService, 
    public router: Router,
    private toastr: ToastrService,
    private http: HttpClient
  ) {
     this.welcomeLogin = this.DataService.welcomeLogin;
   }

   ngOnInit(): void {
     this.loadGoogleSignInAPI();
   }

   // Load Google Sign-In API
   loadGoogleSignInAPI(): void {
     const script = document.createElement('script');
     script.src = 'https://accounts.google.com/gsi/client';
     script.async = true;
     script.defer = true;
     script.onload = () => {
       this.initializeGoogleSignIn();
     };
     document.body.appendChild(script);
   }

   // Initialize Google Sign-In
   initializeGoogleSignIn(): void {
     if (window.google && window.google.accounts) {
       window.google.accounts.id.initialize({
         client_id: environment.googleClientId,
         callback: this.handleGoogleCredentialResponse.bind(this),
         auto_select: false,
         cancel_on_tap_outside: false,
         use_fedcm_for_prompt: true
       });
     } else {
       setTimeout(() => this.initializeGoogleSignIn(), 100);
     }
   }

   // Handle Google credential response
   handleGoogleCredentialResponse(response: any): void {
     const credential = response.credential;
     this.isLoading = true;
     
     this.http.post<any>(`${environment.apiUrl}api/auth/google-login`, { credential })
       .subscribe({
         next: (response) => {
           if (response && response.success && response.user) {
             localStorage.setItem('token', response.token);
             localStorage.setItem('currentUser', JSON.stringify(response.user));
             
             this.toastr.success(`Welcome ${response.user.fullName}!`, 'Google Registration/Login Successful');
             
             // Redirect based on role
             switch(response.user.role.toLowerCase()) {
               case 'instructor':
                 this.router.navigate([routes.instructor_dashboard]);
                 break;
               case 'student':
                 this.router.navigate([routes.students_Dashboard]);
                 break;
               default:
                 this.router.navigate([routes.home2]);
             }
           }
         },
         error: (error) => {
           console.error('Google authentication failed:', error);
           this.toastr.error('Google authentication failed. Please try again.', 'Error');
         },
         complete: () => {
           this.isLoading = false;
         }
       });
   }

   // Click handler for Google sign-in
   signInWithGoogle(): void {
     if (window.google && window.google.accounts) {
       window.google.accounts.id.prompt();
     } else {
       this.toastr.error('Google Sign-In is not available. Please try again later.', 'Error');
     }
   }
 
   directIndex() {
     this.router.navigate([routes.login]);
   }
   passwordValue: string = '';
   strengthLevel: string = '';
   passwordInfoMessage: string | null = null;
   passwordInfoColor: string = '';
 
   private poorRegExp = /[a-z]/;
   private weakRegExp = /(?=.*?[0-9])/;
   private strongRegExp = /(?=.*?[#?!@$%^&*-])/;
   private whitespaceRegExp = /^$|\s+/;
 
   checkPasswordStrength(event: Event): void {
     const inputElement = event.target as HTMLInputElement;
     const password = inputElement.value;
     this.passwordValue = password;
   
     const passwordLength = password.length;
     const hasPoor = this.poorRegExp.test(password);
     const hasWeak = this.weakRegExp.test(password);
     const hasStrong = this.strongRegExp.test(password);
     const hasWhitespace = this.whitespaceRegExp.test(password);
   
     if (password === '') {
       this.resetStrength();
       return;
     }
   
     if (hasWhitespace) {
       this.passwordInfoMessage = 'Whitespaces are not allowed';
       this.passwordInfoColor = 'red';
       this.strengthLevel = '';
       return;
     }
   
     if (passwordLength < 8) {
       this.strengthLevel = 'poor';
       this.passwordInfoMessage = 'Weak. Must contain at least 8 characters.';
       this.passwordInfoColor = 'red';
     } else if (hasPoor || hasWeak || hasStrong) {
       this.strengthLevel = 'weak';
       this.passwordInfoMessage = 'Average. Must contain at least 1 letter or number.';
       this.passwordInfoColor = '#FFB54A';
     }
   
     if (passwordLength >= 8 && hasPoor && (hasWeak || hasStrong)) {
       this.strengthLevel = 'strong';
       this.passwordInfoMessage = 'Almost strong. Must contain a special symbol.';
       this.passwordInfoColor = '#1D9CFD';
     }
   
     if (passwordLength >= 8 && hasPoor && hasWeak && hasStrong) {
       this.strengthLevel = 'heavy';
       this.passwordInfoMessage = 'Awesome! You have a secure password.';
       this.passwordInfoColor = '#159F46';
     }
   }
   
 
   private resetStrength(): void {
     this.strengthLevel = '';
     this.passwordInfoMessage = null;
   }

   isEmailValid(): boolean {
    if (!this.registerFormCustom.email) {
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.registerFormCustom.email);
  }

  registerFormIsValid(): boolean {
    return (
      this.registerFormCustom.fullName.trim() !== '' &&
      this.isEmailValid() &&
      this.registerFormCustom.password === this.registerFormCustom.confirmPassword &&
      this.registerFormCustom.role !== '' &&
      this.registerFormCustom.agreeTerms &&
      this.strengthLevel === 'heavy' // Ensure password meets strength requirement
    );
  }

  async onRegister() {
    this.errorMessage = '';
  
    if (!this.registerFormIsValid()) {
      this.errorMessage = 'Please fill all fields correctly and ensure password meets requirements';
      return;
    }
  
    this.isLoading = true;
    try {
      const response = await this.authService.getRegister({
        fullName: this.registerFormCustom.fullName,
        email: this.registerFormCustom.email,
        password: this.registerFormCustom.password,
        role: this.registerFormCustom.role
      }).toPromise();
      
      console.log('Registration successful:', response);
      
      if (response && response.success && response.user) {
        console.log('User data received:', response.user);
        console.log('Token received:', response.token);
        
        // Show success toast
        this.toastr.success(`Welcome ${response.user.fullName}! Registration successful.`, 'Success');
        
        // Wait a moment for the auth service to process the data
        setTimeout(async () => {
          // Registration successful, redirect to appropriate dashboard
          const userRole = response.user.role;
          console.log('Redirecting user with role:', userRole);
          
          switch(userRole.toLowerCase()) {
            case 'admin':
              await this.router.navigate([routes.home2]); 
              break;
            case 'instructor':
              await this.router.navigate([routes.instructor_dashboard]);
              break;
            case 'student':
              await this.router.navigate([routes.students_Dashboard]);
              break;
            default:
              await this.router.navigate([routes.home2]); 
          }
        }, 100);
      } else {
        console.error('Registration response missing required data:', response);
        this.toastr.error('Registration failed. Please try again.', 'Error');
        // If registration didn't auto-login, redirect to login
        await this.router.navigate([routes.login]);
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      
      // Handle specific error cases
      if (error.status === 400 && error.error?.message?.includes('already exists')) {
        this.toastr.error('User with this email already exists. Please use a different email or try logging in.', 'Registration Failed');
        this.errorMessage = 'User already exists';
      } else if (error.status === 400) {
        this.toastr.error(error.error?.message || 'Invalid registration data. Please check your inputs.', 'Registration Failed');
        this.errorMessage = error.error?.message || 'Invalid data';
      } else {
        this.toastr.error('Registration failed. Please try again later.', 'Error');
        this.errorMessage = 'Registration failed. Please try again.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  trackByFn(index: number, item: Register) {
    return item ? item.img : index;
  }

  // togglePassword() {
  //   this.passwordType = this.passwordType === 'password' ? 'text' : 'password';
  // }

  onChangePassword(password: string) {
    if (password.trim().length === 0) {
      this.passwordResponce = { passwordResponceText: '', passwordResponceImage: '', passwordResponceKey: '' };
      return;
    }

    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[#?!@$%^&*-]/.test(password);

    if (password.length < 8) {
      this.passwordResponce.passwordResponceText = "Weak. Must be at least 8 characters.";
      this.passwordResponce.passwordResponceKey = '0';
    } else if (!hasUpper || !hasNumber) {
      this.passwordResponce.passwordResponceKey = '1';
    } else if (!hasSymbol) {
      this.passwordResponce.passwordResponceKey = '2';
    } else {
      this.passwordResponce.passwordResponceKey = '3';
    }
  }

  onInputChange() {
    this.typingStarted = true;
  }
}
