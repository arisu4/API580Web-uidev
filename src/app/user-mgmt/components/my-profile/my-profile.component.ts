import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserDTO, UserService } from '../../services/user.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './my-profile.component.html',
  styleUrls: ['./my-profile.component.scss']
})
export class MyProfileComponent implements OnInit {
  profileForm!: FormGroup;
  currentUser: UserDTO | null = null;
  isLoading = false;
  isEditMode = false;

  // Password change properties
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;
  isSubmittingPassword = false;
  
  // Add ViewChild to access the password form
  @ViewChild('passwordForm') passwordFormRef: any;

  statusOptions = [
    'ACTIVE',
    'INACTIVE',
    'SUSPENDED',
    'PENDING'
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadCurrentUser();
  }

  private initializeForm(): void {
    this.profileForm = this.fb.group({
      firstName: [
        { value: '', disabled: true },
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)]
      ],
      lastName: [
        { value: '', disabled: true },
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)]
      ],
      userid: [
        { value: '', disabled: true },
        [Validators.required]
      ],
      email: [
        { value: '', disabled: true },
        [Validators.required, Validators.email, Validators.maxLength(100)]
      ],
      phoneNumber: [
        { value: '', disabled: true },
        [Validators.pattern(/^[\+]?[1-9]?[\d\s\-\(\)]{7,15}$/)]
      ],
      status: [
        { value: '', disabled: true },
        [Validators.required]
      ]
    });
  }


  private loadCurrentUser(): void {
    this.isLoading = true;
    // Get current user from localStorage
 
        this.userService.geCurrentUser().subscribe({
          next: (user) => {
            this.currentUser = user;
            this.populateForm(user);
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Error loading user profile:', error);
            this.showError('Failed to load user profile');
            this.isLoading = false;
          }
        });
  }

  private populateForm(user: UserDTO): void {
    this.profileForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      userid: user.userid,
      email: user.email,
      phoneNumber: user.phoneNumber,
      status: user.status
    });
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode) {
      // Enable fields for editing (except userid)
      this.profileForm.get('firstName')?.enable();
      this.profileForm.get('lastName')?.enable();
      this.profileForm.get('email')?.enable();
      this.profileForm.get('phoneNumber')?.enable();
    } else {
      // Disable all fields and reset to original values
      this.disableAllFields();
      if (this.currentUser) {
        this.populateForm(this.currentUser);
      }
    }
  }

  private disableAllFields(): void {
    this.profileForm.get('firstName')?.disable();
    this.profileForm.get('lastName')?.disable();
    this.profileForm.get('userid')?.disable();
    this.profileForm.get('email')?.disable();
    this.profileForm.get('phoneNumber')?.disable();
    this.profileForm.get('status')?.disable();
  }

  onSave(): void {
    if (this.profileForm.valid && this.currentUser?.id) {
      this.isLoading = true;
      
      // Get form values (including disabled fields)
      const formValue = this.profileForm.getRawValue();
      
      const updatedUser: UserDTO = {
        ...this.currentUser,
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        phoneNumber: formValue.phoneNumber
      };

      this.userService.updateProfile(updatedUser).subscribe({
        next: (user) => {
          this.currentUser = user;
          this.populateForm(user);
          this.isEditMode = false;
          this.disableAllFields();
          this.isLoading = false;
          this.showSuccess('Profile updated successfully');
          
          // Update localStorage with new user data
          const currentUserData = JSON.parse(localStorage.getItem('currentUser') || '{}');
          currentUserData.firstName = user.firstName;
          currentUserData.lastName = user.lastName;
          currentUserData.email = user.email;
          localStorage.setItem('currentUser', JSON.stringify(currentUserData));
        },
        error: (error) => {
          console.error('Error updating profile:', error);
          this.showError('Failed to update profile');
          this.isLoading = false;
        }
      });
    }
  }

  onCancel(): void {
    this.isEditMode = false;
    this.disableAllFields();
    if (this.currentUser) {
      this.populateForm(this.currentUser);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} cannot exceed ${field.errors['maxlength'].requiredLength} characters`;
      }
      if (field.errors['email']) {
        return 'Please enter a valid email address';
      }
      if (field.errors['pattern']) {
        return 'Please enter a valid phone number';
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'First Name',
      lastName: 'Last Name',
      userid: 'User ID',
      email: 'Email',
      phoneNumber: 'Phone Number',
      status: 'Status'
    };
    return labels[fieldName] || fieldName;
  }

  // Password change methods
  onPasswordSubmit(): void {
    // Basic validation
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.showError('Please fill in all fields');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.showError('New password and confirmation do not match');
      return;
    }

    if (this.newPassword.length < 6) {
      this.showError('Password must be at least 6 characters long');
      return;
    }

    if (this.currentPassword === this.newPassword) {
      this.showError('New password must be different from current password');
      return;
    }

    this.isSubmittingPassword = true;

    const changePasswordData = {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword
    };

    this.userService.changePassword(changePasswordData).subscribe({
      next: (response: any) => {
        this.isSubmittingPassword = false;
        if (response.success) {
          this.showSuccess('Password changed successfully');
          this.resetPasswordForm();
        } else {
          this.showError(response.message || 'Failed to change password');
        }
      },
      error: (error) => {
        this.isSubmittingPassword = false;
        const errorMessage = error.error?.message || 'Failed to change password';
        this.showError(errorMessage);
      }
    });
  }

  resetPasswordForm(): void {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.hideCurrentPassword = true;
    this.hideNewPassword = true;
    this.hideConfirmPassword = true;
    
    // Reset form validation state to prevent red outline on empty fields
    if (this.passwordFormRef) {
      this.passwordFormRef.resetForm();
    }
  }

  private showSuccess(message: string): void {
    this.notificationService.showSuccess(message);
  }

  private showError(message: string): void {
    this.notificationService.showError(message);
  }
}
