import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { RoleData } from './roles.component';
import { PermissionService, PermissionDTO } from '../../services/permission.service';
import { RolePermissionService } from '../../services/role-permission.service';

export interface RoleDialogData {
  role?: RoleData;
  isEdit: boolean;
}

@Component({
  selector: 'app-role-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatCheckboxModule
  ],
  template: `
    <div class="role-edit-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>{{ isEdit ? 'Edit Role' : 'Create New Role' }}</h2>
        <button 
          mat-icon-button 
          (click)="onCancel()"
          class="close-button"
          [disabled]="loading"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div *ngIf="isEdit" class="role-id-display">
          <span class="id-label">Role ID:</span>
          <span class="id-value">{{ role?.id }}</span>
        </div>
        
        <form [formGroup]="roleForm" class="role-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Role Name</mat-label>
              <input 
                matInput 
                formControlName="roleName"
                placeholder="Enter role name"
                [disabled]="loading">
              <mat-error *ngIf="roleForm.get('roleName')?.hasError('required')">
                Role name is required
              </mat-error>
              <mat-error *ngIf="roleForm.get('roleName')?.hasError('minlength')">
                Role name must be at least 2 characters long
              </mat-error>
              <mat-error *ngIf="roleForm.get('roleName')?.hasError('maxlength')">
                Role name cannot exceed 50 characters
              </mat-error>
            </mat-form-field>
          </div>
          
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea 
                matInput 
                formControlName="description"
                placeholder="Enter role description"
                rows="3"
                [disabled]="loading">
              </textarea>
              <mat-error *ngIf="roleForm.get('description')?.hasError('maxlength')">
                Description cannot exceed 255 characters
              </mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Permissions</mat-label>
              <mat-select 
                formControlName="permissions"
                multiple
                placeholder="Select permissions for this role"
                [disabled]="loading || loadingPermissions">
                <mat-select-trigger>
                  <span *ngIf="roleForm.get('permissions')?.value?.length === 0" class="placeholder-text">
                    No permissions selected
                  </span>
                  <span *ngIf="roleForm.get('permissions')?.value?.length === 1">
                    {{ getPermissionName(roleForm.get('permissions')?.value[0]) }}
                  </span>
                  <span *ngIf="roleForm.get('permissions')?.value?.length > 1" class="multiple-selection">
                    {{ roleForm.get('permissions')?.value?.length }} permissions selected
                  </span>
                </mat-select-trigger>
                <mat-option *ngFor="let permission of availablePermissions" [value]="permission.id">
                  {{ permission.permissionName }}
                  <span class="permission-description" *ngIf="permission.description">
                    - {{ permission.description }}
                  </span>
                </mat-option>
              </mat-select>
              <mat-hint *ngIf="loadingPermissions">Loading permissions...</mat-hint>
              <mat-error *ngIf="roleForm.get('permissions')?.hasError('required')">
                At least one permission must be selected
              </mat-error>
            </mat-form-field>
          </div>
        </form>
      </div>
      
      <div class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button"
          [disabled]="loading">
          Cancel
        </button>
        <button 
          mat-raised-button 
          color="primary"
          (click)="onSubmit()"
          class="submit-button"
          [disabled]="!roleForm.valid || loading">
          <mat-spinner diameter="20" *ngIf="loading" class="button-spinner"></mat-spinner>
          {{ getSubmitButtonText() }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .role-edit-dialog {
      min-width: 400px;
      max-width: 90vw;
      width: 100%;
      display: flex;
      flex-direction: column;
      height: auto;
      overflow: hidden;
      max-height: 90vh;
      
      @media (max-width: 768px) {
        min-width: 280px;
        max-width: 100vw;
        max-height: 100vh;
      }
      
      @media (min-width: 769px) and (max-width: 1024px) {
        min-width: 500px;
        max-width: 700px;
      }
      
      @media (min-width: 1025px) {
        min-width: 600px;
        max-width: 800px;
      }
    }
    
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: -16px -16px 0 -16px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: #333;
        flex: 1;
        min-width: 0;
        
        @media (max-width: 768px) {
          font-size: 18px;
        }
      }
      
      .close-button {
        color: #666;
        transition: color 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;
        
        &:hover:not(:disabled) {
          color: #333;
          background-color: rgba(0, 0, 0, 0.04);
        }
        
        &:disabled {
          color: rgba(0, 0, 0, 0.26);
        }
      }
    }
    
    .dialog-content {
      padding: 0;
      overflow: hidden !important;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      height: 100%;
    }
    
    .role-id-display {
      background-color: #f8f9fa;
      padding: 12px 16px;
      border-radius: 4px;
      margin: 24px 24px 16px 24px;
      border-left: 4px solid #1976d2;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        margin: 16px 16px 12px 16px;
        padding: 10px 12px;
      }
      
      .id-label {
        font-weight: 500;
        color: #424242;
        margin-right: 8px;
        font-size: 14px;
        
        @media (max-width: 768px) {
          font-size: 13px;
        }
      }
      
      .id-value {
        font-weight: 600;
        color: #1976d2;
        font-size: 16px;
        
        @media (max-width: 768px) {
          font-size: 15px;
        }
      }
    }
    
    .role-form {
      padding: 24px 24px 24px 24px;
      overflow-y: auto;
      overflow-x: hidden;
      flex: 1;
      min-height: 0;
      max-height: calc(90vh - 200px);
      
      @media (max-width: 768px) {
        padding: 16px 16px 16px 16px;
        max-height: calc(100vh - 180px);
      }
      
      .form-row {
        margin-bottom: 12px;
        width: 100%;
        display: flex;
        gap: 16px;
        
        @media (max-width: 768px) {
          margin-bottom: 8px;
          flex-direction: column;
          gap: 12px;
        }
        
        .full-width {
          width: 100%;
          box-sizing: border-box;
        }
      }
    }
    
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      margin: 16px -24px -24px -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: 12px -16px -16px -16px;
        flex-direction: column-reverse;
        gap: 8px;
      }
      
      @media (max-width: 480px) {
        flex-direction: column-reverse;
        gap: 8px;
      }
      
      .cancel-button {
        color: #666;
        min-width: 100px;
        
        &:hover:not(:disabled) {
          background-color: #f5f5f5;
        }
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
      }
      
      .submit-button {
        min-width: 140px;
        position: relative;
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
        
        .button-spinner {
          margin-right: 8px;
        }
      }
    }
    
    // Form field styling
    :host ::ng-deep {
      // Prevent any scrollbars on the dialog overlay and container
      .cdk-overlay-pane {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-container {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-surface {
        overflow: hidden !important;
      }
      
      .mat-mdc-form-field {
        width: 100%;
        
        .mat-mdc-form-field-wrapper {
          padding-bottom: 0;
          width: 100%;
        }
        
        .mat-mdc-form-field-flex {
          width: 100%;
        }
        
        .mat-mdc-form-field-infix {
          width: 100%;
          min-width: 0;
          padding: 12px 0 8px;
        }
        
        // Ensure text inputs don't overflow
        .mat-mdc-input-element {
          max-width: 100%;
          box-sizing: border-box;
        }
        
        .mat-mdc-text-field-wrapper {
          width: 100%;
        }
        
        // Error message spacing
        .mat-mdc-form-field-subscript-wrapper {
          margin-top: 4px;
        }
        
        // Fix textarea resizing
        textarea.mat-mdc-input-element {
          resize: vertical;
          min-height: 60px;
          max-height: 120px;
        }
      }
      
      // Loading spinner alignment
      .mat-mdc-progress-spinner {
        margin-right: 8px;
        
        svg {
          width: 20px;
          height: 20px;
        }
      }

      // Permission multi-select styling
      .mat-mdc-select-panel {
        max-height: 300px;
      }

      .mat-mdc-option {
        min-height: 48px;
        
        .permission-description {
          color: rgba(0, 0, 0, 0.6);
          font-size: 12px;
          margin-left: 4px;
        }
      }

      .placeholder-text {
        color: rgba(0, 0, 0, 0.6);
      }

      .multiple-selection {
        font-weight: 500;
        color: #1976d2;
      }
    }
  `]
})
export class RoleEditDialogComponent implements OnInit {
  role?: RoleData;
  isEdit: boolean;
  roleForm!: FormGroup;
  loading = false;
  loadingPermissions = false;
  availablePermissions: PermissionDTO[] = [];
  selectedPermissions: number[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<RoleEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RoleDialogData,
    private permissionService: PermissionService,
    private rolePermissionService: RolePermissionService
  ) {
    this.role = data.role;
    this.isEdit = data.isEdit;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadPermissions();
    if (this.isEdit && this.role?.id) {
      this.loadRolePermissions(this.role.id);
    }
  }

  private initializeForm(): void {
    this.roleForm = this.fb.group({
      roleName: [
        this.role?.roleName || '', 
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50)
        ]
      ],
      description: [
        this.role?.description || '',
        [Validators.maxLength(255)]
      ],
      permissions: [
        [],
        []
      ]
    });
  }

  private loadPermissions(): void {
    this.loadingPermissions = true;
    this.permissionService.getAll().subscribe({
      next: (permissions) => {
        this.availablePermissions = permissions.filter(p => p.isActive !== false);
        this.loadingPermissions = false;
      },
      error: (error) => {
        console.error('Error loading permissions:', error);
        this.loadingPermissions = false;
      }
    });
  }

  private loadRolePermissions(roleId: number): void {
    this.rolePermissionService.getByRoleId(roleId).subscribe({
      next: (rolePermissions) => {
        const permissionIds = rolePermissions.map(rp => rp.permissionId).filter(id => id !== undefined) as number[];
        this.selectedPermissions = permissionIds;
        this.roleForm.patchValue({
          permissions: permissionIds
        });
      },
      error: (error) => {
        console.error('Error loading role permissions:', error);
      }
    });
  }

  getPermissionName(permissionId: number): string {
    const permission = this.availablePermissions.find(p => p.id === permissionId);
    return permission ? permission.permissionName : 'Unknown Permission';
  }

  onSubmit(): void {
    if (this.roleForm.valid && !this.loading) {
      this.loading = true;
      const formData = this.roleForm.value;
      const selectedPermissions = formData.permissions || [];
      
      // Simulate API call delay
      setTimeout(() => {
        this.dialogRef.close({
          action: 'submit',
          data: {
            ...(this.isEdit && this.role?.id && { id: this.role.id }),
            roleName: formData.roleName,
            description: formData.description
          },
          permissions: selectedPermissions,
          isEdit: this.isEdit
        });
      }, 1000);
    }
  }

  onCancel(): void {
    this.dialogRef.close({ action: 'cancel' });
  }

  getSubmitButtonText(): string {
    if (this.loading) {
      return this.isEdit ? 'Updating...' : 'Creating...';
    }
    return this.isEdit ? 'Update Role' : 'Create Role';
  }
}
