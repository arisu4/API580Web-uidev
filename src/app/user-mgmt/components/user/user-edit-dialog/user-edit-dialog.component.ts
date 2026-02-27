import { Component, Inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { UserDTO, UserCreateDTO, UserService } from '../../../services/user.service';
import { RoleService, RoleDTO } from '../../../services/role.service';
import { UserRoleService } from '../../../services/user-role.service';

@Component({
  selector: 'app-user-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './user-edit-dialog.component.html',
  styleUrls: ['./user-edit-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserEditDialogComponent implements OnInit {
  userForm!: FormGroup;
  isEditMode: boolean;
  isLoading = false;
  error: string | null = null;

  // Data for dropdowns
  statusOptions = [
    'ACTIVE',
    'INACTIVE',
    'SUSPENDED',
    'PENDING'
  ];
  
  availableRoles: RoleDTO[] = [];
  selectedRoles: number[] = [];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private roleService: RoleService,
    private userRoleService: UserRoleService,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<UserEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user?: UserDTO; mode: 'create' | 'edit' }
  ) {
    this.isEditMode = data.mode === 'edit';
  }

  ngOnInit(): void {
    this.loadRoles();
    this.initializeForm();
    if (this.isEditMode && this.data.user?.id) {
      this.loadUserRoles();
    }
  }

  private loadRoles(): void {
    this.roleService.getAll().subscribe({
      next: (roles) => {
        this.availableRoles = roles;
      },
      error: (error) => {
        console.error('Error loading roles:', error);
      }
    });
  }

  private loadUserRoles(): void {
    if (this.data.user?.id) {
      this.userRoleService.getByUserId(this.data.user.id).subscribe({
        next: (userRoles) => {
          this.selectedRoles = userRoles.map(ur => ur.roleId);
          this.userForm.patchValue({ roles: this.selectedRoles });
        },
        error: (error) => {
          console.error('Error loading user roles:', error);
        }
      });
    }
  }

  private initializeForm(): void {
    const user = this.data.user;

    this.userForm = this.fb.group({
      firstName: [
        user?.firstName || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)]
      ],
      lastName: [
        user?.lastName || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(50)]
      ],
      userid: [
        user?.userid || '',
        [Validators.required, Validators.minLength(3), Validators.maxLength(50)]
      ],
      email: [
        user?.email || '',
        [Validators.required, Validators.email, Validators.maxLength(100)]
      ],
      phoneNumber: [
        user?.phoneNumber || '',
        [Validators.pattern(/^[\+]?[1-9]?[\d\s\-\(\)]{7,15}$/)]
      ],
      status: [
        user?.status || 'ACTIVE',
        [Validators.required]
      ],
      passwordChangeRequired: [
        user?.passwordChangeRequired ?? true
      ],
      roles: [
        this.selectedRoles || []
      ]
    });

    // Add password field only for create mode
    if (!this.isEditMode) {
      this.userForm.addControl('password', this.fb.control('', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(50),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      ]));
      this.userForm.addControl('confirmPassword', this.fb.control('', [
        Validators.required
      ]));

      // Add custom validator for password confirmation
      this.userForm.addValidators(this.passwordMatchValidator);
    }
  }

  private passwordMatchValidator = (control: AbstractControl): ValidationErrors | null => {
    const form = control as FormGroup;
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    if (confirmPassword?.errors?.['passwordMismatch'] && password?.value === confirmPassword?.value) {
      delete confirmPassword.errors['passwordMismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
    
    return null;
  };

  get title(): string {
    return this.isEditMode ? 'Edit User' : 'Create New User';
  }

  get submitButtonText(): string {
    return this.isEditMode ? 'Update User' : 'Create User';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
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
        if (fieldName === 'password') {
          return 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character';
        }
        if (fieldName === 'phoneNumber') {
          return 'Please enter a valid phone number';
        }
        return `${this.getFieldLabel(fieldName)} format is invalid`;
      }
      if (field.errors['passwordMismatch']) {
        return 'Passwords do not match';
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'First name',
      lastName: 'Last name',
      userid: 'User ID',
      email: 'Email',
      phoneNumber: 'Phone number',
      password: 'Password',
      confirmPassword: 'Confirm password',
      status: 'Status',
      roles: 'Roles'
    };
    return labels[fieldName] || fieldName;
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error = null;

    const formValue = this.userForm.value;

    if (this.isEditMode && this.data.user?.id) {
      const updateData: UserDTO = {
        ...this.data.user,
        ...formValue
      };
      delete (updateData as any).password;
      delete (updateData as any).confirmPassword;
      delete (updateData as any).roles;

      this.userService.update(this.data.user.id, updateData).subscribe({
        next: (updatedUser) => {
          // Handle role updates
          const newRoles = formValue.roles || [];
          this.updateUserRoles(this.data.user!.id!, newRoles, updatedUser);
        },
        error: (error) => {
          this.isLoading = false;
          this.error = error.error?.error || 'Failed to update user. Please try again.';
          this.cdr.markForCheck();
        }
      });
    } else {
      const createData: UserCreateDTO = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        userid: formValue.userid,
        email: formValue.email,
        phoneNumber: formValue.phoneNumber,
        password: formValue.password,
        status: formValue.status,
        passwordChangeRequired: formValue.passwordChangeRequired,
        roleIds: formValue.roles || []
      };

      this.userService.create(createData).subscribe({
        next: (newUser) => {
          // Assign roles to the new user
          if (createData.roleIds && createData.roleIds.length > 0) {
            this.userRoleService.assignRolesToUser(newUser.id!, createData.roleIds).subscribe({
              next: () => {
                this.isLoading = false;
                this.dialogRef.close({
                  action: 'created',
                  user: newUser
                });
              },
              error: (error) => {
                this.isLoading = false;
                // User created but role assignment failed
                console.error('User created but role assignment failed:', error);
                this.dialogRef.close({
                  action: 'created',
                  user: newUser,
                  warning: 'User created successfully, but some role assignments failed.'
                });
              }
            });
          } else {
            this.isLoading = false;
            this.dialogRef.close({
              action: 'created',
              user: newUser
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.error = error.error?.error || 'Failed to create user. Please try again.';
          this.cdr.markForCheck();
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private updateUserRoles(userId: number, newRoleIds: number[], updatedUser: UserDTO): void {
    // Get current roles
    this.userRoleService.getByUserId(userId).subscribe({
      next: (currentUserRoles) => {
        const currentRoleIds = currentUserRoles.map(ur => ur.roleId);
        
        // Find roles to add and remove
        const rolesToAdd = newRoleIds.filter(id => !currentRoleIds.includes(id));
        const rolesToRemove = currentRoleIds.filter(id => !newRoleIds.includes(id));
        
        let operations = 0;
        const totalOperations = rolesToAdd.length + rolesToRemove.length;
        
        if (totalOperations === 0) {
          // No role changes needed
          this.isLoading = false;
          this.dialogRef.close({
            action: 'updated',
            user: updatedUser
          });
          return;
        }
        
        let completedOperations = 0;
        let hasError = false;
        
        const checkCompletion = () => {
          completedOperations++;
          if (completedOperations === totalOperations) {
            this.isLoading = false;
            this.dialogRef.close({
              action: 'updated',
              user: updatedUser,
              warning: hasError ? 'User updated but some role changes failed.' : undefined
            });
          }
        };
        
        // Add new roles
        rolesToAdd.forEach(roleId => {
          this.userRoleService.create({ userId, roleId }).subscribe({
            next: () => checkCompletion(),
            error: (error) => {
              console.error('Failed to add role:', error);
              hasError = true;
              checkCompletion();
            }
          });
        });
        
        // Remove roles
        rolesToRemove.forEach(roleId => {
          this.userRoleService.delete(userId, roleId).subscribe({
            next: () => checkCompletion(),
            error: (error) => {
              console.error('Failed to remove role:', error);
              hasError = true;
              checkCompletion();
            }
          });
        });
      },
      error: (error) => {
        console.error('Failed to get current user roles:', error);
        this.isLoading = false;
        this.dialogRef.close({
          action: 'updated',
          user: updatedUser,
          warning: 'User updated but role changes could not be processed.'
        });
      }
    });
  }
}
