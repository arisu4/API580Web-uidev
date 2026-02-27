/**
 * Permission Management Component
 * Similar to Role component with modern UI and API integration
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
import { PermissionService, PermissionDTO } from '../../services/permission.service';
import { PermissionService as AuthPermissionService } from '../../../auth/services/permission.service';
import { PermissionDetailsDialogComponent } from './permission-details-dialog/permission-details-dialog.component';
import { PermissionEditDialogComponent } from './permission-edit-dialog/permission-edit-dialog.component';
import { ConfirmationDialogComponent } from '../../../asset-mgmt/components/facility/confirmation-dialog.component';

export interface PermissionData extends PermissionDTO {}

interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'date' | 'status' | 'actions';
}

@Component({
  selector: 'app-permissions',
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
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})
export class PermissionsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // UI State
  searchTerm = '';
  loading = false;
  
  // Table Configuration  
  displayedColumns: string[] = ['id', 'permissionName', 'systemModule', 'resource', 'action', 'permissionLevel', 'actions'];
  columnDefinitions: ColumnDefinition[] = [
    { key: 'id', label: 'ID', type: 'string' },
    { key: 'permissionName', label: 'Permission Name', type: 'string' },
    { key: 'systemModule', label: 'System Module', type: 'string' },
    { key: 'resource', label: 'Resource', type: 'string' },
    { key: 'action', label: 'Action', type: 'string' },
    { key: 'permissionLevel', label: 'Level', type: 'string' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];
  
  // Data
  dataSource: PermissionData[] = [];
  filteredData: PermissionData[] = [];

  constructor(
    private permissionService: PermissionService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router,
    private authPermissionService: AuthPermissionService
  ) {}

  canCreate(): boolean {
    return this.authPermissionService.hasActionPermission('UM', 'PERMISSION', 'CREATE');
  }

  canUpdate(): boolean {
    return this.authPermissionService.hasActionPermission('UM', 'PERMISSION', 'UPDATE');
  }

  canDelete(): boolean {
    return this.authPermissionService.hasActionPermission('UM', 'PERMISSION', 'DELETE');
  }

  ngOnInit() {
    this.loadPermissions();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Data Loading Methods
  loadPermissions() {
    this.loading = true;
    this.permissionService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (permissions) => {
          this.dataSource = permissions;
          this.filteredData = [...this.dataSource];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading permissions:', error);
          this.showErrorMessage('Failed to load permissions. Please try again.');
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
      item.permissionName?.toLowerCase().includes(searchLower) ||
      item.description?.toLowerCase().includes(searchLower) ||
      item.systemModule?.toLowerCase().includes(searchLower) ||
      item.resource?.toLowerCase().includes(searchLower) ||
      item.action?.toLowerCase().includes(searchLower) ||
      item.permissionLevel?.toLowerCase().includes(searchLower)
    );
  }

  // Action Methods
  onView(element: PermissionData) {
    const dialogRef = this.dialog.open(PermissionDetailsDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { permission: element },
      autoFocus: false
    });
  }

  onEdit(element: PermissionData) {
    const dialogRef = this.dialog.open(PermissionEditDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { 
        permission: element,
        mode: 'edit'
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'updated') {
        this.showSuccessMessage(`Permission "${result.permission.permissionName}" updated successfully`);
        this.loadPermissions(); // Reload the data
      }
    });
  }

  onDelete(element: PermissionData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Permission',
        message: `Are you sure you want to delete the permission "${element.permissionName}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && element.id) {
        this.loading = true;
        this.permissionService.delete(element.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.showSuccessMessage(`Permission "${element.permissionName}" deleted successfully`);
              this.loadPermissions(); // Reload the data
            },
            error: (error) => {
              console.error('Error deleting permission:', error);
              this.showErrorMessage('Failed to delete permission. Please try again.');
              this.loading = false;
            }
          });
      }
    });
  }

  onRefresh() {
    this.loadPermissions();
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(PermissionEditDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: { 
        permission: undefined,
        mode: 'create'
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'created') {
        this.showSuccessMessage(`Permission "${result.permission.permissionName}" created successfully`);
        this.loadPermissions(); // Reload the data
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
