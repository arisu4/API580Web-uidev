/**
 * Role Management Component
 * Similar to User component with modern UI and API integration
 */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { RoleService, RoleDTO } from '../../services/role.service';
import { RolePermissionService } from '../../services/role-permission.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { ConfirmationDialogComponent } from '../../../asset-mgmt/components/facility/confirmation-dialog.component';
import { RoleDetailsDialogComponent } from './role-details-dialog.component';
import { RoleEditDialogComponent } from './role-edit-dialog.component';

export interface RoleData extends RoleDTO {}

interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'date' | 'status' | 'actions';
}

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatMenuModule,
    MatDividerModule,
    MatDialogModule,
    FormsModule
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // UI State
  searchTerm = '';
  loading = false;
  
  // Table Configuration  
  displayedColumns: string[] = ['id', 'roleName', 'description', 'actions'];
  columnDefinitions: ColumnDefinition[] = [
    { key: 'id', label: 'ID', type: 'string' },
    { key: 'roleName', label: 'Role Name', type: 'string' },
    { key: 'description', label: 'Description', type: 'string' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];
  
  // Data
  dataSource: RoleData[] = [];
  filteredData: RoleData[] = [];

  constructor(
    private roleService: RoleService,
    private rolePermissionService: RolePermissionService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router,
    private permissionService: PermissionService
  ) {}

  canCreate(): boolean {
    return this.permissionService.hasActionPermission('UM', 'ROLE', 'CREATE');
  }

  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('UM', 'ROLE', 'UPDATE');
  }

  canDelete(): boolean {
    return this.permissionService.hasActionPermission('UM', 'ROLE', 'DELETE');
  }

  ngOnInit() {
    this.loadRoles();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Data Loading Methods
  loadRoles() {
    this.loading = true;
    this.roleService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (roles) => {
          this.dataSource = roles;
          this.filteredData = [...this.dataSource];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading roles:', error);
          this.showErrorMessage('Failed to load roles. Please try again.');
          this.loading = false;
        }
      });
  }

  // Search and Filter Methods
  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredData = [...this.dataSource];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase();
    this.filteredData = this.dataSource.filter(item =>
      item.id?.toString().includes(searchLower) ||
      item.roleName?.toLowerCase().includes(searchLower) ||
      item.description?.toLowerCase().includes(searchLower)
    );
  }

  // Action Methods
  onView(element: RoleData) {
    const dialogRef = this.dialog.open(RoleDetailsDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { role: element },
      autoFocus: false
    });
  }

  onEdit(element: RoleData) {
    const dialogRef = this.dialog.open(RoleEditDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { 
        role: element,
        isEdit: true
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.updateRole(result.data, result.permissions || []);
      }
    });
  }

  private updateRole(roleData: any, permissions: number[] = []) {
    if (!roleData.id) {
      this.showErrorMessage('Invalid role ID');
      return;
    }

    this.loading = true;
    this.roleService.update(roleData.id, roleData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedRole) => {
          if (permissions.length > 0) {
            this.updateRolePermissions(updatedRole.id!, permissions);
          } else {
            this.showSuccessMessage(`Role "${updatedRole.roleName}" updated successfully`);
            this.loadRoles();
          }
        },
        error: (error) => {
          console.error('Error updating role:', error);
          this.showErrorMessage('Failed to update role. Please try again.');
          this.loading = false;
        }
      });
  }

  onDelete(element: RoleData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Role',
        message: `Are you sure you want to delete the role "${element.roleName}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.deleteRole(element);
      }
    });
  }

  private deleteRole(role: RoleData) {
    if (!role.id) {
      this.showErrorMessage('Invalid role ID');
      return;
    }

    this.loading = true;
    this.roleService.delete(role.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showSuccessMessage(`Role "${role.roleName}" deleted successfully`);
          this.loadRoles(); // Reload the data
        },
        error: (error) => {
          console.error('Error deleting role:', error);
          this.showErrorMessage('Failed to delete role. Please try again.');
          this.loading = false;
        }
      });
  }

  onRefresh() {
    this.loadRoles();
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(RoleEditDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { 
        role: undefined,
        isEdit: false
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.createRole(result.data, result.permissions || []);
      }
    });
  }

  private createRole(roleData: any, permissions: number[] = []) {
    this.loading = true;
    this.roleService.create(roleData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (createdRole) => {
          if (permissions.length > 0 && createdRole.id) {
            this.updateRolePermissions(createdRole.id, permissions);
          } else {
            this.showSuccessMessage(`Role "${createdRole.roleName}" created successfully`);
            this.loadRoles();
          }
        },
        error: (error) => {
          console.error('Error creating role:', error);
          this.showErrorMessage('Failed to create role. Please try again.');
          this.loading = false;
        }
      });
  }

  private updateRolePermissions(roleId: number, permissions: number[]) {
    this.rolePermissionService.assignPermissionsToRole(roleId, permissions)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showSuccessMessage(`Role permissions updated successfully`);
          this.loadRoles();
        },
        error: (error) => {
          console.error('Error updating role permissions:', error);
          this.showErrorMessage('Failed to update role permissions. Please try again.');
          this.loading = false;
        }
      });
  }

  // Utility Methods
  private showSuccessMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  private showErrorMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }

  private showInfoMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }
}
