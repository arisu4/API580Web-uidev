/**
 * Process Unit list
 * 
 * Change History
 * ===============
 * 12 Sep, 2025: Removed id from the list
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
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';
import { ProcessUnitService, ProcessUnitData } from '../../services/process-unit.service';
import { FacilityService, FacilityDisplayData, FacilityDTO } from '../../services/facility.service';
import { HierarchySelectionService } from '../../services/hierarchy-selection.service';
import { ProcessUnitCreateDialogComponent } from './process-unit-create-dialog.component';
import { ProcessUnitDetailsDialogComponent } from './process-unit-details-dialog.component';
import { ProcessUnitEditDialogComponent } from './process-unit-edit-dialog.component';
import { ConfirmationDialogComponent } from '../facility/confirmation-dialog.component';
import { ViewSettingService, ColumnConfig } from '../../../system-mgmt/services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';
import { PermissionService } from '../../../auth/services/permission.service';

@Component({
  selector: 'app-process-unit',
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
    MatChipsModule,
    MatSelectModule,
    FormsModule
  ],
  templateUrl: './process-unit.component.html',
  styleUrls: ['./process-unit.component.scss']
})
export class ProcessUnitComponent implements OnInit, OnDestroy {
  searchTerm = '';
  loading = false;
  
  // Dynamic columns from view settings
  columnDefinitions: any[] = [];
  
  displayedColumns: string[] = [];
  
  dataSource: ProcessUnitData[] = [];
  filteredData: ProcessUnitData[] = [];
  selectedProcessUnit: ProcessUnitData | null = null;
  selectedFacility: FacilityDisplayData | null = null;
  facilities: FacilityDisplayData[] = [];
  selectedFacilityId: number | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private processUnitService: ProcessUnitService,
    private facilityService: FacilityService,
    private hierarchySelection: HierarchySelectionService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    private permissionService: PermissionService
  ) {}

  ngOnInit() {
    this.loadViewConfiguration();
    this.loadProcessUnits();
    this.loadFacilities();
    
    // Subscribe to process unit selection changes
    this.hierarchySelection.processUnit$
      .pipe(takeUntil(this.destroy$))
      .subscribe(selectedProcessUnit => {
        this.selectedProcessUnit = selectedProcessUnit;
      });
    
    // Subscribe to facility selection changes to filter process units
    this.hierarchySelection.facility$
      .pipe(takeUntil(this.destroy$))
      .subscribe(selectedFacility => {
        this.selectedFacility = selectedFacility;
        this.selectedFacilityId = selectedFacility ? selectedFacility.facilityId : null;
        this.applyFilters();
      });
  }

  private loadViewConfiguration() {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('processunit', userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (viewConfig) => {
          // Map view settings columns to component column definitions
          this.columnDefinitions = viewConfig.columns
            .filter(col => col.visible)
            .sort((a, b) => a.order - b.order)
            .map(col => ({
              key: col.key,
              label: col.displayName,
              type: col.key === 'actions' ? 'actions' : 'string'
            }));
          
          this.displayedColumns = this.columnDefinitions.map(col => col.key);
        },
        error: (error) => {
          console.error('Error loading view configuration:', error);
          // Fallback to default columns if view settings fail
          this.setDefaultColumns();
        }
      });
  }

  private setDefaultColumns() {
    this.columnDefinitions = [
      { key: 'unitName', label: 'Unit Name', type: 'string' },
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'areaName', label: 'Area Name', type: 'string' },
      { key: 'facilityName', label: 'Facility', type: 'string' },
      { key: 'operatingConditionPressure', label: 'Operating Pressure', type: 'string' },
      { key: 'operatingConditionTemperature', label: 'Operating Temperature', type: 'string' },
      { key: 'actions', label: 'Actions', type: 'actions' }
    ];
    this.displayedColumns = this.columnDefinitions.map(col => col.key);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProcessUnits() {
    this.loading = true;
    
    // Load both process units and facilities to map facility names
    forkJoin({
      processUnits: this.processUnitService.getAllProcessUnits(),
      facilities: this.facilityService.getAllFacilities()
    }).pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (data) => {
        // Create a map of facility ID to facility name
        const facilityMap = new Map<number, string>();
        data.facilities.forEach(facility => {
          facilityMap.set(facility.facilityId, facility.facilityName);
        });
        
        // Map facility names to process units
        this.dataSource = data.processUnits.map(unit => ({
          ...unit,
          facilityName: facilityMap.get(unit.facilityId) || `Facility ID: ${unit.facilityId}`
        }));
        
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading process units:', error);
        this.snackBar.open('Error loading process units. Please try again.', 'Close', {
          duration: 5000
        });
        this.loading = false;
        
        // Try to load just process units without facility mapping as fallback
        this.processUnitService.getAllProcessUnits()
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (data: ProcessUnitData[]) => {
              this.dataSource = data.map(unit => ({
                ...unit,
                facilityName: unit.facilityName || `Facility ID: ${unit.facilityId}`
              }));
              this.applyFilters();
            },
            error: () => {
              // Final fallback to mock data
            }
          });
      }
    });
  }

  loadFacilities() {
    this.facilityService.getAllFacilities()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (facilities: FacilityDisplayData[]) => {
          this.facilities = facilities;
        },
        error: (error) => {
          console.error('Error loading facilities:', error);
          this.snackBar.open('Error loading facilities. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  onSearch() {
    this.applyFilters();
  }

  onFacilityChange() {
    if (this.selectedFacilityId) {
      const selectedFacility = this.facilities.find(f => f.facilityId === this.selectedFacilityId);
      if (selectedFacility) {
        this.hierarchySelection.selectFacility(selectedFacility);
      }
    } else {
      this.hierarchySelection.clearFacility();
    }
    this.applyFilters();
  }

  applyFilters() {
    let filteredData = [...this.dataSource];
    
    // First apply facility filter if a facility is selected
    if (this.selectedFacility) {
      filteredData = filteredData.filter(item => 
        item.facilityId === this.selectedFacility!.facilityId
      );
    }
    
    // Then apply search filter if search term exists
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filteredData = filteredData.filter(item =>
        (item.unitId?.toString().toLowerCase().includes(searchLower)) ||
        item.unitName.toLowerCase().includes(searchLower) ||
        (item.facilityName && item.facilityName.toLowerCase().includes(searchLower)) ||
        (item.description && item.description.toLowerCase().includes(searchLower)) ||
        (item.areaName && item.areaName.toLowerCase().includes(searchLower))
      );
    }
    
    this.filteredData = filteredData;
  }

  clearFacilityFilter() {
    this.hierarchySelection.clearFacility();
  }

  getColumnValue(element: ProcessUnitData, columnKey: string): string {
    const value = (element as any)[columnKey];
    
    // Handle special formatting for different column types
    switch (columnKey) {
      case 'unitId':
      case 'facilityId':
        return value?.toString() || '';
      case 'operatingConditionPressure':
      case 'operatingConditionTemperature':
      case 'unitName':
      case 'description':
      case 'areaName':
      case 'facilityName':
        return value || '';
      default:
        return value || '';
    }
  }

  getNoDataIcon(): string {
    if (this.dataSource.length === 0 && !this.searchTerm) {
      return 'store'; // No data at all
    } else {
      return 'search_off'; // No search results
    }
  }

  getNoDataMessage(): string {
    if (this.dataSource.length === 0 && !this.searchTerm) {
      return 'No process units have been created yet. Create your first process unit to get started.';
    } else if (this.selectedFacility && this.searchTerm) {
      return `No process units found in facility "${this.selectedFacility.facilityName}" matching "${this.searchTerm}". Try adjusting your search criteria.`;
    } else if (this.selectedFacility) {
      return `No process units found in facility "${this.selectedFacility.facilityName}". This facility may not have any process units yet.`;
    } else if (this.searchTerm) {
      return `No process units found matching "${this.searchTerm}". Try adjusting your search criteria.`;
    } else {
      return 'No process units found.';
    }
  }

  onEdit(element: ProcessUnitData) {
    const dialogRef = this.dialog.open(ProcessUnitEditDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      data: { processUnit: element },
      panelClass: 'process-unit-edit-dialog-panel',
      disableClose: true,
      autoFocus: false,
      restoreFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.performUpdate(element.unitId!, result.data);
      }
    });
  }

  private performUpdate(unitId: number, updatedData: any) {
    this.loading = true;
    
    this.processUnitService.updateProcessUnit(unitId, updatedData).subscribe({
      next: (updatedUnit) => {
        this.snackBar.open(`Process unit "${updatedUnit.unitName}" updated successfully`, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        this.loadProcessUnits(); // Reload the list to show updated data
      },
      error: (error) => {
        console.error('Error updating process unit:', error);
        this.snackBar.open(`Failed to update process unit. Please try again.`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  onDelete(element: ProcessUnitData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Process Unit',
        message: `Are you sure you want to delete the process unit "${element.unitName}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // User confirmed deletion
        this.performDelete(element);
      }
    });
  }

  private performDelete(element: ProcessUnitData) {
    this.loading = true;
    this.processUnitService.deleteProcessUnit(element.unitId!).subscribe({
      next: () => {
        this.snackBar.open(`Process unit "${element.unitName}" deleted successfully`, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        this.loadProcessUnits(); // Reload the list to remove deleted item
      },
      error: (error) => {
        console.error('Error deleting process unit:', error);
        this.snackBar.open(`Failed to delete process unit. Please try again.`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  onView(element: ProcessUnitData) {
    const dialogRef = this.dialog.open(ProcessUnitDetailsDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      data: { processUnit: element },
      panelClass: 'process-unit-details-dialog-panel',
      disableClose: false,
      autoFocus: false,
      restoreFocus: true
    });

    // No need to handle the result as this is view-only
    dialogRef.afterClosed().subscribe();
  }

  onSelect(element: ProcessUnitData) {
    console.log('Selected process unit:', element);
    
    // Check if this process unit is already selected
    if (this.isSelected(element)) {
      // Deselect the process unit
      this.hierarchySelection.clearProcessUnit();
      
      this.snackBar.open(`Process unit "${element.unitName}" deselected`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
    } else {
      // Select the process unit
      this.hierarchySelection.selectProcessUnit(element);
      
      this.snackBar.open(`Process unit "${element.unitName}" selected successfully`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
    }
  }

  isSelected(processUnit: ProcessUnitData): boolean {
    return this.selectedProcessUnit?.unitId === processUnit.unitId;
  }

  onCorrosionLoops(element: ProcessUnitData) {
    console.log('Navigating to corrosion loops for process unit:', element);
    
    // First select the process unit to provide context
    this.hierarchySelection.selectProcessUnit(element);
    
    // Navigate to corrosion loops page - same behavior as clicking left menu
    // This will trigger menu highlighting and breadcrumb updates automatically
    this.router.navigate(['/asset-home/corrosion-loop']);
    
    // Show a snackbar message
    this.snackBar.open(`Viewing corrosion loops for process unit "${element.unitName}"`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }

  onEquipments(element: ProcessUnitData) {
    console.log('Navigating to equipments for process unit:', element);

    // First select the process unit to provide context
    this.hierarchySelection.selectProcessUnit(element);
    
    // Navigate to equipment page - same behavior as clicking left menu
    // This will trigger menu highlighting and breadcrumb updates automatically
    this.router.navigate(['/asset-home/equipment']);
    
    // Show a snackbar message
    this.snackBar.open(`Viewing equipment for process unit \"${element.unitName}\"`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }

  // Check if user can create process units (has CREATE or WRITE permission)
  canCreate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'C') ||
           this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'W');
  }

  // Check if user can update process units (has UPDATE or WRITE permission)
  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'U') ||
           this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'W');
  }

  // Check if user can delete process units (has DELETE or WRITE permission)
  canDelete(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'D') ||
           this.permissionService.hasActionPermission('AM', 'PROCESS_UNIT', 'W');
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(ProcessUnitCreateDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        // Refresh the data to show the newly created process unit
        this.loadProcessUnits();
      }
    });
  }
}
