import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { PermissionService } from '../../services/permission.service';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  loading = false;
  hidePassword = true;
  returnUrl: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private notificationService: NotificationService,
    private permissionService: PermissionService
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    // Get return URL from route parameters if present
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '';
    
    // Check if user was redirected due to token expiry
    const expired = this.route.snapshot.queryParams['expired'];
    if (expired === 'true') {
      this.snackBar.open('Your session has expired. Please login again.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['warning-snackbar']
      });
    }
    
    // Redirect if already authenticated
    if (this.authService.isAuthenticated()) {
      this.redirectToDefaultRoute();
    }
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.loading = true;
      const credentials = this.loginForm.value;

      this.authService.login(credentials).subscribe({
        next: (success) => {
          this.loading = false;
          if (success) {
            // Clear all notifications on successful login
            this.notificationService.clearAllMessages();
            
            this.snackBar.open('Login successful!', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
            });
            
            // Navigate to return URL if explicitly set (from query params), otherwise use role-based routing
            if (this.returnUrl && this.returnUrl !== '/login') {
              this.router.navigateByUrl(this.returnUrl);
            } else {
              this.redirectToDefaultRoute();
            }
          } else {
            this.snackBar.open('Login failed. Please try again.', 'Close', {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
            });
          }
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Invalid username/email or password', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
        }
      });
    }
  }

  private redirectToDefaultRoute() {
    //Wait for permissions to be loaded before navigation
    this.router.navigate(['/dataloading']);
    this.permissionService.userPermissions$.pipe(
      filter(permissions => permissions.length > 0),
      take(1)
    ).subscribe(() => {
       const roles = this.authService.getUserRoles();
      
      if (roles.includes('Admin')) {
        this.router.navigate(['/user/dashboard']);
      } else if (roles.includes('Inspector')) {
        this.router.navigate(['/inspection/dashboard']);
      } else if (roles.includes('Asset Manager')) {
        this.router.navigate(['/asset-home/dashboard']);
      } else if (roles.includes('Analyst')) {
        this.router.navigate(['/analyst-dashboard']);
      } else if (roles.includes('Senior Inspection Engineer')) {
        this.router.navigate(['/approval/dashboard']); 
      } else {
        this.router.navigate(['/dashboard']);
      }
    });
  }
  
  onForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

}
