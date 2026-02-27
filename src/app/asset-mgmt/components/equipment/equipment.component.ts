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
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CircuitOrEquipmentService, CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';
import { CircuitOrEquipmentTypeService, CircuitOrEquipmentTypeDTO } from '../../services/circuit-or-equipment-type.service';
import { ProcessUnitService, ProcessUnitDTO } from '../../services/process-unit.service';
import { EquipmentCreateDialogComponent } from './equipment-create-dialog.component';
import { EquipmentEditDialogComponent } from './equipment-edit-dialog.component';
import { EquipmentDetailsDialogComponent } from './equipment-details-dialog.component';
import { ConfirmationDialogComponent } from '../facility/confirmation-dialog.component';
import { ProcessUnitData } from '../../services/process-unit.service';
import { FacilityService, FacilityDisplayData } from '../../services/facility.service';
import { HierarchySelectionService } from '../../services/hierarchy-selection.service';
import { ViewSettingService } from '../../../system-mgmt/services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';
import { PermissionService } from '../../../auth/services/permission.service';

export interface EquipmentData {
  coeId: number;
  coeName: string;
  coeType: number;
  processUnitIds: number[];
  description: string;
}

export interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'actions';
}

@Component({
  selector: 'app-equipment',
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
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.scss']
})
export class EquipmentComponent implements OnInit, OnDestroy {
  searchTerm = '';
  loading = false;
  
  // Dynamic columns from view settings
  columnDefinitions: ColumnDefinition[] = [];
  
  displayedColumns: string[] = [];
  
  dataSource: EquipmentData[] = [];
  filteredData: EquipmentData[] = [];
  selectedEquipment: EquipmentData | null = null;
  
  // Reference data for lookups
  circuitOrEquipmentTypes: CircuitOrEquipmentTypeDTO[] = [];
  processUnits: ProcessUnitDTO[] = [];
  allProcessUnits: ProcessUnitDTO[] = []; // Cache all process units for filtering
  facilities: FacilityDisplayData[] = [];
  
  // Filter state
  selectedProcessUnit: ProcessUnitData | null = null;
  selectedFacility: FacilityDisplayData | null = null;
  selectedFacilityId: number | null = null;
  selectedProcessUnitId: number | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private circuitOrEquipmentTypeService: CircuitOrEquipmentTypeService,
    private processUnitService: ProcessUnitService,
    private facilityService: FacilityService,
    private hierarchySelection: HierarchySelectionService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {}

  ngOnInit() {
    // Clear selections beyond equipment level
    this.hierarchySelection.clearFromLevel('equipment');
    
    this.loadViewConfiguration();
    this.loadFacilities();
    this.loadReferenceData();
    this.loadEquipment();
    this.subscribeToProcessUnitSelection();
    this.subscribeToFacilitySelection();
    
    // Subscribe to equipment selection changes
    this.hierarchySelection.equipment$
      .pipe(takeUntil(this.destroy$))
      .subscribe(equipment => {
        this.selectedEquipment = equipment;
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadViewConfiguration(): void {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('equipment', userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (viewConfig) => {
          if (viewConfig && viewConfig.columns) {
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
          } else {
            console.warn('No effective view configuration found, using hardcoded defaults for equipment');
            this.setDefaultColumns();
          }
        },
        error: (error) => {
          console.error('Error loading view configuration for equipment:', error);
          // Fallback to default columns if view settings fail
          this.setDefaultColumns();
        }
      });
  }

  private setDefaultColumns(): void {
    this.columnDefinitions = [
      { key: 'coeId', label: 'Equipment ID', type: 'number' },
      { key: 'coeName', label: 'Equipment Name', type: 'string' },
      { key: 'coeType', label: 'Type', type: 'string' },
      { key: 'processUnitIds', label: 'Systems', type: 'string' },
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'actions', label: 'Actions', type: 'actions' }
    ];
    this.displayedColumns = this.columnDefinitions.map(col => col.key);
  }



  private loadFacilities() {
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

  private subscribeToFacilitySelection() {
    this.hierarchySelection.facility$
      .pipe(takeUntil(this.destroy$))
      .subscribe(selectedFacility => {
        this.selectedFacility = selectedFacility;
        this.selectedFacilityId = selectedFacility ? selectedFacility.facilityId : null;
        this.filterProcessUnits(); // Filter process units when facility changes from breadcrumb
        this.applyFilters();
      });
  }

  private subscribeToProcessUnitSelection() {
    this.hierarchySelection.processUnit$
      .pipe(takeUntil(this.destroy$))
      .subscribe(processUnit => {
        this.selectedProcessUnit = processUnit;
        this.selectedProcessUnitId = processUnit && processUnit.unitId !== undefined ? processUnit.unitId : null;
        this.applyFilters();
      });
  }

  private loadReferenceData() {
    // Load circuit/equipment types
    this.circuitOrEquipmentTypeService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (types) => {
          this.circuitOrEquipmentTypes = types;
        },
        error: (error) => {
          console.error('Error loading circuit/equipment types:', error);
        }
      });

    // Load process units
    this.processUnitService.getAllProcessUnits()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (units) => {
          this.allProcessUnits = units; // Cache all process units
          this.processUnits = units; // Initially show all process units
          // Apply facility filter if one is already selected (from breadcrumb)
          if (this.selectedFacilityId) {
            this.filterProcessUnits();
          }
        },
        error: (error) => {
          console.error('Error loading process units:', error);
        }
      });
  }

  loadEquipment() {
    this.loading = true;
    this.circuitOrEquipmentService.getAllEquipment()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (equipment) => {
          this.dataSource = equipment;
          this.applyFilters();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading equipment:', error);
          this.snackBar.open('Error loading equipment data', 'Close', {
            duration: 3000
          });
          this.loading = false;
        }
      });
  }

  onFacilityChange() {
    const selectedFacility = this.selectedFacilityId 
      ? this.facilities.find(f => f.facilityId === this.selectedFacilityId) 
      : null;
    
    if (selectedFacility) {
      this.hierarchySelection.selectFacility(selectedFacility);
    } else {
      this.hierarchySelection.clearFacility();
    }
    
    this.filterProcessUnits();
  }

  private filterProcessUnits() {
    if (this.selectedFacilityId && this.allProcessUnits.length > 0) {
      // Filter process units to show only those belonging to selected facility
      this.processUnits = this.allProcessUnits.filter(pu => pu.facilityId === this.selectedFacilityId);
      
      // Only clear process unit selection if it doesn't belong to the selected facility
      if (this.selectedProcessUnit && this.selectedProcessUnit.facilityId !== this.selectedFacilityId) {
        this.selectedProcessUnitId = null;
        this.hierarchySelection.clearProcessUnit();
      }
    } else {
      // Show all process units when no facility is selected
      this.processUnits = [...this.allProcessUnits];
    }
  }

  onProcessUnitChange() {
    const selectedProcessUnit = this.selectedProcessUnitId 
      ? this.processUnits.find(pu => pu.unitId === this.selectedProcessUnitId) 
      : null;
    
    if (selectedProcessUnit) {
      // Get facility name from facilities array
      const facilityName = this.facilities.find(f => f.facilityId === selectedProcessUnit.facilityId)?.facilityName || '';
      
      // Convert ProcessUnitDTO to ProcessUnitData format expected by selection service
      const processUnitData: ProcessUnitData = {
        unitId: selectedProcessUnit.unitId,
        unitName: selectedProcessUnit.unitName,
        description: selectedProcessUnit.description || '',
        facilityId: selectedProcessUnit.facilityId,
        facilityName: facilityName
      };
      this.hierarchySelection.selectProcessUnit(processUnitData);
    } else {
      this.hierarchySelection.clearProcessUnit();
    }
  }

  onSearch() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.dataSource];

    // Apply facility filter (filter equipment that belong to process units in the selected facility)
    if (this.selectedFacility && this.selectedFacility.facilityId) {
      const facilityProcessUnitIds = this.processUnits
        .filter(pu => pu.facilityId === this.selectedFacility!.facilityId)
        .map(pu => pu.unitId!)
        .filter(id => id !== undefined);
      
      filtered = filtered.filter(item => 
        item.processUnitIds && item.processUnitIds.some(id => facilityProcessUnitIds.includes(id))
      );
    }

    // Apply process unit filter
    if (this.selectedProcessUnit && this.selectedProcessUnit.unitId !== undefined) {
      filtered = filtered.filter(item => 
        item.processUnitIds && item.processUnitIds.includes(this.selectedProcessUnit!.unitId!)
      );
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.coeId.toString().includes(searchLower) ||
        item.coeName.toLowerCase().includes(searchLower) ||
        this.getTypeName(item.coeType).toLowerCase().includes(searchLower) ||
        this.getProcessUnitNames(item.processUnitIds).toLowerCase().includes(searchLower) ||
        (item.description && item.description.toLowerCase().includes(searchLower))
      );
    }

    this.filteredData = filtered;
  }

  clearFacilityFilter() {
    this.hierarchySelection.clearFacility();
  }

  clearProcessUnitFilter() {
    this.hierarchySelection.clearProcessUnit();
  }

  getColumnValue(element: EquipmentData, key: string): any {
    switch (key) {
      case 'coeType':
        return this.getTypeName(element.coeType);
      case 'processUnitIds':
        return this.getProcessUnitNames(element.processUnitIds);
      default:
        return (element as any)[key];
    }
  }

  getTypeName(typeId: number): string {
    const type = this.circuitOrEquipmentTypes.find(t => t.id === typeId);
    return type ? type.name : `Type ${typeId}`;
  }

  getProcessUnitName(unitId: number): string {
    const unit = this.processUnits.find(u => u.unitId === unitId);
    return unit ? unit.unitName : `Unit ${unitId}`;
  }

  getProcessUnitNames(unitIds: number[]): string {
    if (!unitIds || unitIds.length === 0) {
      return 'No Process Systems';
    }
    
    const names = unitIds.map(id => this.getProcessUnitName(id));
    return names.join(', ');
  }

  getNoDataIcon(): string {
    return this.dataSource.length === 0 && !this.searchTerm ? 'manage_accounts' : 'search_off';
  }

  getNoDataMessage(): string {
    if (this.dataSource.length === 0 && !this.searchTerm && !this.selectedProcessUnit) {
      return 'No equipment has been created yet. Start by creating your first equipment to manage RBI assessments.';
    }
    
    if (this.selectedProcessUnit && this.dataSource.length > 0) {
      return `No equipment found for process system "${this.selectedProcessUnit.unitName}".`;
    }
    
    return 'No equipment found matching your search criteria.';
  }

  onSelect(equipment: EquipmentData) {
    if (this.selectedEquipment?.coeId === equipment.coeId) {
      this.selectedEquipment = null;
      this.hierarchySelection.clearEquipment();
    } else {
      this.selectedEquipment = equipment;
      this.hierarchySelection.selectEquipment(equipment);
    }
  }

  isSelected(equipment: EquipmentData): boolean {
    return this.selectedEquipment?.coeId === equipment.coeId;
  }

  onAssets(element: EquipmentData) {
    console.log('Navigating to assets for equipment:', element);
    
    // First select the equipment to provide context
    this.hierarchySelection.selectEquipment(element);
    
    // Navigate to assets page - same behavior as clicking left menu
    // This will trigger menu highlighting and breadcrumb updates automatically
    this.router.navigate(['/asset-home/asset']);
    
    // Show a snackbar message
    this.snackBar.open(`Viewing assets for equipment "${element.coeName}"`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }

  // Check if user can create equipment (has CREATE or WRITE permission)
  canCreate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'C') ||
           this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'W');
  }

  // Check if user can update equipment (has UPDATE or WRITE permission)
  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'U') ||
           this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'W');
  }

  // Check if user can delete equipment (has DELETE or WRITE permission)
  canDelete(): boolean {
    return this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'D') ||
           this.permissionService.hasActionPermission('AM', 'CIRCUIT_OR_EQUIPMENT', 'W');
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(EquipmentCreateDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: true,
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        // Refresh the data after successful creation
        this.loadEquipment();
        console.log('New equipment created:', result.data);
      }
    });
  }

  onView(element: EquipmentData) {
    const typeName = this.getTypeName(element.coeType);
    const processUnitNames = this.getProcessUnitNames(element.processUnitIds);
    
    const dialogRef = this.dialog.open(EquipmentDetailsDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      data: { 
        corrosionLoop: element,
        typeName: typeName,
        processUnitName: processUnitNames
      },
      panelClass: 'equipment-details-dialog-panel',
      disableClose: false,
      autoFocus: false,
      restoreFocus: true
    });

    // No need to handle the result as this is view-only
    dialogRef.afterClosed().subscribe();
  }

  onEdit(element: EquipmentData) {
    const dialogRef = this.dialog.open(EquipmentEditDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      data: { corrosionLoop: element },
      panelClass: 'equipment-edit-dialog-panel',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.loading = true;
        
        this.circuitOrEquipmentService.update(element.coeId, result.data)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (updatedEquipment) => {
              // Update the local data
              const index = this.dataSource.findIndex(item => item.coeId === updatedEquipment.coeId);
              if (index !== -1) {
                this.dataSource[index] = updatedEquipment;
                this.applyFilters(); // Refresh the filtered data
              }
              
              this.snackBar.open(`Equipment "${updatedEquipment.coeName}" updated successfully`, 'Close', {
                duration: 3000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['success-snackbar']
              });
              this.loading = false;
            },
            error: (error) => {
              console.error('Error updating equipment:', error);
              this.snackBar.open(`Failed to update equipment. Please try again.`, 'Close', {
                duration: 5000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['error-snackbar']
              });
              this.loading = false;
            }
          });
      }
    });
  }

  onDelete(element: EquipmentData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Equipment',
        message: `Are you sure you want to delete the equipment "${element.coeName}"? This action cannot be undone.`,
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

  private performDelete(element: EquipmentData) {
    this.loading = true;
    this.circuitOrEquipmentService.delete(element.coeId).subscribe({
      next: () => {
        this.snackBar.open(`Equipment "${element.coeName}" deleted successfully`, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        
        // Remove the item from local data
        const index = this.dataSource.findIndex(item => item.coeId === element.coeId);
        if (index !== -1) {
          this.dataSource.splice(index, 1);
          this.applyFilters(); // Refresh the filtered data
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error deleting equipment:', error);
        this.snackBar.open(`Failed to delete equipment. Please try again.`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }
}
