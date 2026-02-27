import { Component, Inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { PermissionDTO, PermissionCreateDTO, PermissionService } from '../../../services/permission.service';
import { 
  PermissionMasterDataService, 
  SystemModuleDTO, 
  PermissionLevelDTO, 
  ResourceDTO, 
  ActionDTO 
} from '../../../services/permission-master-data.service';

@Component({
  selector: 'app-permission-edit-dialog',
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
  templateUrl: './permission-edit-dialog.component.html',
  styleUrls: ['./permission-edit-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PermissionEditDialogComponent implements OnInit {
  permissionForm!: FormGroup;
  isEditMode: boolean;
  isLoading = false;
  error: string | null = null;

  // Dynamic data for dropdowns loaded from API
  systemModules: SystemModuleDTO[] = [];
  permissionLevels: PermissionLevelDTO[] = [];
  resources: ResourceDTO[] = [];
  actions: ActionDTO[] = [];

  constructor(
    private fb: FormBuilder,
    private permissionService: PermissionService,
    private permissionMasterDataService: PermissionMasterDataService,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<PermissionEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { permission?: PermissionDTO; mode: 'create' | 'edit' }
  ) {
    this.isEditMode = data.mode === 'edit';
  }

  ngOnInit(): void {
    this.loadMasterData();
  }

  private loadMasterData(): void {
    this.isLoading = true;
    
    // Load all master data in parallel
    forkJoin({
      systemModules: this.permissionMasterDataService.getSystemModules(),
      permissionLevels: this.permissionMasterDataService.getPermissionLevels(),
      resources: this.permissionMasterDataService.getResources(),
      actions: this.permissionMasterDataService.getActions()
    }).subscribe({
      next: (data) => {
        this.systemModules = data.systemModules.filter(sm => sm.isActive !== false);
        this.permissionLevels = data.permissionLevels.filter(pl => pl.isActive !== false).sort((a, b) => a.levelOrder - b.levelOrder);
        this.resources = data.resources.filter(r => r.isActive !== false);
        this.actions = data.actions.filter(a => a.isActive !== false);
        
        this.isLoading = false;
        this.initializeForm();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading master data:', error);
        this.error = 'Failed to load form data. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private initializeForm(): void {
    const permission = this.data.permission;

    this.permissionForm = this.fb.group({
      permissionName: [
        permission?.permissionName || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
      ],
      description: [
        permission?.description || '',
        [Validators.maxLength(500)]
      ],
      resource: [
        permission?.resource || '',
        [Validators.required]
      ],
      action: [
        permission?.action || '',
        [Validators.required]
      ],
      systemModule: [
        permission?.systemModule || '',
        [Validators.required]
      ],
      permissionLevel: [
        permission?.permissionLevel || '',
        [Validators.required]
      ],
      isActive: [
        permission?.isActive ?? true
      ]
    });
  }

  get title(): string {
    return this.isEditMode ? 'Edit Permission' : 'Create New Permission';
  }

  get submitButtonText(): string {
    return this.isEditMode ? 'Update Permission' : 'Create Permission';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.permissionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.permissionForm.get(fieldName);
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
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      permissionName: 'Permission name',
      description: 'Description',
      resource: 'Resource',
      action: 'Action',
      systemModule: 'System module',
      permissionLevel: 'Permission level'
    };
    return labels[fieldName] || fieldName;
  }

  onSubmit(): void {
    if (this.permissionForm.invalid) {
      this.permissionForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error = null;

    const formValue = this.permissionForm.value;

    if (this.isEditMode && this.data.permission?.id) {
      const updateData: PermissionDTO = {
        ...this.data.permission,
        ...formValue
      };

      this.permissionService.update(this.data.permission.id, updateData).subscribe({
        next: (updatedPermission) => {
          this.isLoading = false;
          this.dialogRef.close({
            action: 'updated',
            permission: updatedPermission
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.error = error.error?.message || 'Failed to update permission. Please try again.';
        }
      });
    } else {
      const createData: PermissionCreateDTO = formValue;

      this.permissionService.create(createData).subscribe({
        next: (newPermission) => {
          this.isLoading = false;
          this.dialogRef.close({
            action: 'created',
            permission: newPermission
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.error = error.error?.message || 'Failed to create permission. Please try again.';
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
