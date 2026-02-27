import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { ViewSettingService, ViewSettingDTO, ViewConfig } from '../../services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { Subject, takeUntil } from 'rxjs';

export interface ViewOption {
  name: string;
  displayName: string;
}

@Component({
  selector: 'app-view-settings',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatDividerModule,
    MatTooltipModule,
    DragDropModule,
    FormsModule
  ],
  templateUrl: './view-settings.component.html',
  styleUrls: ['./view-settings.component.scss']
})
export class ViewSettingsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  loading = false;
  saving = false;
  selectedView = '';
  viewOptions: ViewOption[] = [
    { name: 'facility', displayName: 'Facility View' },
    { name: 'processunit', displayName: 'Process System View' },
    { name: 'corrosionloop', displayName: 'Corrosion Loop View' },
    { name: 'equipment', displayName: 'Equipment View' },
    { name: 'tag', displayName: 'Tag View' },
    { name: 'part', displayName: 'Part View' }
  ];
  
  currentViewConfiguration: any = null;
  hasConfiguration = false;
  workingColumns: any[] = [];
  isDefault = false;
  isAdmin = false;
  canUpdatePermission = false;

  constructor(
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private permissionService: PermissionService
  ) {}

  canUpdate(): boolean {
    return this.canUpdatePermission;
  }

  ngOnInit() {
    // Check if user is admin
    this.isAdmin = this.authService.hasRole('Admin');
    
    // Cache permission check result
    this.canUpdatePermission = this.permissionService.hasActionPermission('SM', 'VIEW_SETTINGS', 'UPDATE');
    
    // Set default view
    this.selectedView = 'facility';
    this.loadViewConfiguration();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onViewSelectionChange() {
    if (this.selectedView) {
      this.loadViewConfiguration();
    }
  }

  loadViewConfiguration() {
    if (!this.selectedView) return;

    this.loading = true;
    const currentUser = this.authService.getCurrentUser();
    
    if (!this.isDefault && !currentUser?.id) {
      this.showError('User not authenticated');
      this.loading = false;
      return;
    }

    // Use NULL userId for default settings, otherwise use current user's ID
    const userId = this.isDefault ? null : currentUser!.id;
    this.viewSettingService.getViewSettingByUser(this.selectedView, userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (configJson) => {
          try {
            this.currentViewConfiguration = JSON.parse(configJson);
            this.hasConfiguration = this.currentViewConfiguration && this.currentViewConfiguration.length > 0;
            this.workingColumns = this.currentViewConfiguration ? [...this.currentViewConfiguration] : this.getHardcodedConfigForSelectedView();
            this.sortWorkingColumns();
          } catch (error) {
            console.error('Error parsing view configuration:', error);
            this.currentViewConfiguration = null;
            this.hasConfiguration = false;
            this.workingColumns = this.getHardcodedConfigForSelectedView();
            this.sortWorkingColumns();
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading view configuration:', error);
          this.currentViewConfiguration = null;
          this.hasConfiguration = false;
          this.workingColumns = this.getHardcodedConfigForSelectedView();
          this.sortWorkingColumns();
          this.loading = false;
          this.showError('Failed to load view configuration');
        }
      });
  }

  // Drag and drop handling
  drop(event: CdkDragDrop<any[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      moveItemInArray(this.workingColumns, event.previousIndex, event.currentIndex);
      this.updateOrder();
    }
  }

  trackByKey(index: number, column: any): string {
    return column.key;
  }

  // Column management methods
  showAllColumns(): void {
    this.workingColumns.forEach(column => {
      column.visible = true;
    });
  }

  // Save the current configuration
  saveConfiguration(): void {
    if (!this.selectedView) return;

    this.saving = true;
    this.updateOrder();
    
    const currentUser = this.authService.getCurrentUser();
    
    if (!this.isDefault && !currentUser?.id) {
      this.showError('User not authenticated');
      this.saving = false;
      return;
    }

    // Create a proper ViewConfig object
    const viewConfig: ViewConfig = {
      viewName: this.selectedView,
      columns: this.workingColumns,
      pageSize: 10,
      sortColumn: this.workingColumns.find(col => col.visible)?.key || 'id',
      sortDirection: 'asc'
    };

    this.viewSettingService.saveViewConfig(this.selectedView, this.isDefault ? null : currentUser!.id, viewConfig)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showSuccess('View configuration saved successfully');
          this.currentViewConfiguration = [...this.workingColumns];
          this.hasConfiguration = true;
          this.saving = false;
        },
        error: (error) => {
          console.error('Error saving view configuration:', error);
          this.showError('Failed to save view configuration');
          this.saving = false;
        }
      });
  }

  private updateOrder(): void {
    this.workingColumns.forEach((column, index) => {
      column.order = index + 1;
    });
  }

  onDefaultCheckboxChange(): void {
    // Reload configuration when default checkbox state changes
    this.loadViewConfiguration();
  }

  private sortWorkingColumns(): void {
    this.workingColumns.sort((a, b) => a.order - b.order);
  }

  private getHardcodedConfigForSelectedView(): any[] {
    switch (this.selectedView) {
      case 'facility':
        return this.viewSettingService.getHardcodedFacilityViewConfig().columns;
      case 'processunit':
        return this.viewSettingService.getHardcodedProcessUnitViewConfig().columns;
      case 'corrosionloop':
        return this.viewSettingService.getHardcodedCorrosionLoopViewConfig().columns;
      case 'equipment':
        return this.viewSettingService.getHardcodedEquipmentViewConfig().columns;
      case 'tag':
        return this.viewSettingService.getHardcodedTagViewConfig().columns;
      case 'part':
        return this.viewSettingService.getHardcodedPartViewConfig().columns;
      default:
        return [];
    }
  }

  getSelectedViewDisplayName(): string {
    const viewOption = this.viewOptions.find(option => option.name === this.selectedView);
    return viewOption ? viewOption.displayName : 'View';
  }



  resetToDefaults() {
    if (!this.selectedView) {
      this.showError('Please select a view first');
      return;
    }

    this.workingColumns = this.getHardcodedConfigForSelectedView().map(col => ({ ...col }));
    this.sortWorkingColumns();
  }


  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }
}