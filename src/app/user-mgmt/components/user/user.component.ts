/**
 * User Management Component
 * Similar to Process Unit component with modern UI and API integration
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
import { UserService, UserDTO } from '../../services/user.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { ConfirmationDialogComponent } from '../../../asset-mgmt/components/facility/confirmation-dialog.component';
import { UserDetailsDialogComponent } from './user-details-dialog.component';
import { UserEditDialogComponent } from './user-edit-dialog/user-edit-dialog.component';

export interface UserData extends UserDTO {}

interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'date' | 'status' | 'actions';
}

@Component({
  selector: 'app-user',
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
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit, OnDestroy {
  searchTerm = '';
  loading = false;

  // Dynamic columns based on API specification
  columnDefinitions: ColumnDefinition[] = [
    { key: 'userid', label: 'Username', type: 'string' },
    { key: 'firstName', label: 'First Name', type: 'string' },
    { key: 'lastName', label: 'Last Name', type: 'string' },
    { key: 'email', label: 'Email', type: 'string' },
    { key: 'phoneNumber', label: 'Phone', type: 'string' },
    { key: 'status', label: 'Status', type: 'status' },
    { key: 'lastLoggedIn', label: 'Last Login', type: 'date' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  displayedColumns: string[] = this.columnDefinitions.map(col => col.key);

  dataSource: UserData[] = [];
  filteredData: UserData[] = [];
  selectedUser: UserData | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private userService: UserService,
    private router: Router,
    private permissionService: PermissionService
  ) {}

  canCreate(): boolean {
    return this.permissionService.hasActionPermission('UM', 'USER', 'CREATE');
  }

  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('UM', 'USER', 'UPDATE');
  }

  canDelete(): boolean {
    return this.permissionService.hasActionPermission('UM', 'USER', 'DELETE');
  }

  ngOnInit() {
    this.loadUsers();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users: UserData[]) => {
          this.dataSource = users;
          this.applyFilters();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading users:', error);
          this.snackBar.open('Error loading users. Please try again.', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          this.loading = false;
        }
      });
  }

  onSearch() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.dataSource];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        (item.id && item.id.toString().includes(searchLower)) ||
        (item.userid && item.userid.toLowerCase().includes(searchLower)) ||
        (item.firstName && item.firstName.toLowerCase().includes(searchLower)) ||
        (item.lastName && item.lastName.toLowerCase().includes(searchLower)) ||
        (item.email && item.email.toLowerCase().includes(searchLower)) ||
        (item.phoneNumber && item.phoneNumber.toLowerCase().includes(searchLower)) ||
        (item.status && item.status.toLowerCase().includes(searchLower))
      );
    }

    this.filteredData = filtered;
  }

  getColumnValue(element: UserData, key: string): any {
    return (element as any)[key] || 'N/A';
  }

  getNoDataIcon(): string {
    // return this.dataSource.length === 0 && !this.searchTerm ? 'people' : 'search_off';
     return this.dataSource.length === 0 && !this.searchTerm ? 'groups' : 'search_off';
  }

  getNoDataMessage(): string {
    if (this.dataSource.length === 0 && !this.searchTerm) {
      return 'No users have been created yet. Start by creating your first user to manage system access.';
    }
    return 'No users found matching your search criteria.';
  }

  onSelect(user: UserData) {
    this.selectedUser = this.selectedUser?.id === user.id ? null : user;
  }

  isSelected(user: UserData): boolean {
    return this.selectedUser?.id === user.id;
  }

  onView(element: UserData) {
    const dialogRef = this.dialog.open(UserDetailsDialogComponent, {
      width: '600px',
      data: { user: element },
      panelClass: 'user-details-dialog-panel',
      disableClose: false,
      autoFocus: false,
      restoreFocus: true
    });

    // No need to handle the result as this is view-only
    dialogRef.afterClosed().subscribe();
  }

  onEdit(element: UserData) {
    const dialogRef = this.dialog.open(UserEditDialogComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: { 
        user: element,
        mode: 'edit'
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'updated') {
        let message = `User "${result.user.firstName} ${result.user.lastName}" updated successfully`;
        if (result.warning) {
          message += `. Warning: ${result.warning}`;
        }
        this.snackBar.open(message, 'Close', {
          duration: result.warning ? 5000 : 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
        this.loadUsers(); // Reload the data
      }
    });
  }

  onDelete(element: UserData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete User',
        message: `Are you sure you want to delete user "${element.userid}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.performDelete(element);
      }
    });
  }

  private performDelete(element: UserData) {
    if (!element.id) return;
    
    this.userService.delete(element.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.dataSource = this.dataSource.filter(item => item.id !== element.id);
          this.applyFilters();
          this.snackBar.open(`User "${element.userid}" deleted successfully`, 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.snackBar.open('Error deleting user. Please try again.', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
        }
      });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(UserEditDialogComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: { 
        user: undefined,
        mode: 'create'
      },
      autoFocus: false,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'created') {
        let message = `User "${result.user.firstName} ${result.user.lastName}" created successfully`;
        if (result.warning) {
          message += `. Warning: ${result.warning}`;
        }
        this.snackBar.open(message, 'Close', {
          duration: result.warning ? 5000 : 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
        this.loadUsers(); // Reload the data
      }
    });
  }
}
