/**
 * Asset list
 * 
 * Change History
 * ==============
 * 17 Sep, 2025: Removed id column from the list
 */
import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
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
import { AssetService, AssetDTO } from '../../services/asset.service';
import { AssetCreateDialogComponent } from './asset-create-dialog.component';
import { AssetEditDialogComponent } from './asset-edit-dialog.component';
import { AssetDetailsDialogComponent } from './asset-details-dialog.component';
import { ConfirmationDialogComponent } from '../facility/confirmation-dialog.component';
import { CorrosionLoopData } from '../corrosion-loop/corrosion-loop.component';
import { EquipmentData } from '../equipment/equipment.component';
import { FacilityService, FacilityDisplayData } from '../../services/facility.service';
import { ProcessUnitService, ProcessUnitDTO, ProcessUnitData } from '../../services/process-unit.service';
import { HierarchySelectionService } from '../../services/hierarchy-selection.service';
import { CircuitOrEquipmentService, CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';
import { PermissionService } from '../../../auth/services/permission.service';

export interface AssetData extends AssetDTO {}

export interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'actions';
}

@Component({
  selector: 'app-asset',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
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
  templateUrl: './asset.component.html',
  styleUrls: ['./asset.component.scss']
})
export class AssetComponent implements OnInit, OnDestroy, AfterViewInit {
  searchTerm = '';
  loading = false;
  
  // Dynamic columns based on API specification
  columnDefinitions: ColumnDefinition[] = [
    { key: 'assetId', label: 'ID', type: 'string' },
    { key: 'assetName', label: 'Tag Name', type: 'string' },
    { key: 'coeName', label: 'Equipment/Loop', type: 'string' },
    { key: 'description', label: 'Description', type: 'string' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];
  
  displayedColumns: string[] = this.columnDefinitions.map(col => col.key);
  
  dataSource = new MatTableDataSource<AssetData>([]);
  allAssets: AssetData[] = [];
  selectedAsset: AssetData | null = null;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  // Reference data for dropdowns
  facilities: FacilityDisplayData[] = [];
  processUnits: ProcessUnitDTO[] = [];
  circuitOrEquipments: CircuitOrEquipmentDTO[] = [];
  
  // Filter state
  selectedFacility: FacilityDisplayData | null = null;
  selectedProcessUnit: ProcessUnitData | null = null;
  selectedCorrosionLoop: CorrosionLoopData | null = null;
  selectedEquipment: EquipmentData | null = null;
  
  // Dropdown selected values
  selectedFacilityId: number | null = null;
  selectedProcessUnitId: number | null = null;
  selectedCircuitOrEquipmentId: number | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private assetService: AssetService,
    private facilityService: FacilityService,
    private processUnitService: ProcessUnitService,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private hierarchySelection: HierarchySelectionService,
    private router: Router,
    private permissionService: PermissionService
  ) {}

  ngOnInit() {
    // Clear selections beyond asset level
    this.hierarchySelection.clearFromLevel('asset');

    this.loadFacilities();
    this.loadProcessUnits();
    this.loadCircuitOrEquipments();
     this.loadAssets();
    
    
    this.subscribeToSelections();
    
    // Subscribe to asset selection changes
    this.hierarchySelection.asset$
      .pipe(takeUntil(this.destroy$))
      .subscribe((asset: AssetDTO | null) => {
        this.selectedAsset = asset;
      });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToSelections() {
    // Subscribe to facility selection changes
    this.hierarchySelection.facility$
      .pipe(takeUntil(this.destroy$))
      .subscribe(selectedFacility => {
        this.selectedFacility = selectedFacility;
        this.selectedFacilityId = selectedFacility ? selectedFacility.facilityId : null;
        this.applyFilters();
      });

    // Subscribe to process unit selection changes  
    this.hierarchySelection.processUnit$
      .pipe(takeUntil(this.destroy$))
      .subscribe(processUnit => {
        this.selectedProcessUnit = processUnit;
        this.selectedProcessUnitId = processUnit && processUnit.unitId !== undefined ? processUnit.unitId : null;
        this.applyFilters();
      });

    // Subscribe to corrosion loop selection changes
    this.hierarchySelection.corrosionLoop$
      .pipe(takeUntil(this.destroy$))
      .subscribe(corrosionLoop => {
        this.selectedCorrosionLoop = corrosionLoop;
        if (corrosionLoop) {
          // Set dropdown to corrosion loop and clear equipment selection
          this.selectedCircuitOrEquipmentId = corrosionLoop.coeId;
          this.selectedEquipment = null;
        } else if (!this.selectedEquipment) {
          // Only clear dropdown if equipment is also not selected
          this.selectedCircuitOrEquipmentId = null;
        }
        this.applyFilters();
      });

    // Subscribe to equipment selection changes
    this.hierarchySelection.equipment$
      .pipe(takeUntil(this.destroy$))
      .subscribe(equipment => {
        this.selectedEquipment = equipment;
        if (equipment) {
          // Set dropdown to equipment and clear corrosion loop selection
          this.selectedCircuitOrEquipmentId = equipment.coeId;
          this.selectedCorrosionLoop = null;
        } else if (!this.selectedCorrosionLoop) {
          // Only clear dropdown if corrosion loop is also not selected
          this.selectedCircuitOrEquipmentId = null;
        }
        this.applyFilters();
      });
  }

  private loadFacilities() {
    this.facilityService.getAllFacilities()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (facilities: FacilityDisplayData[]) => {
          this.facilities = facilities;
        },
        error: (error: any) => {
          console.error('Error loading facilities:', error);
          this.snackBar.open('Error loading facilities. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  private loadProcessUnits() {
    this.processUnitService.getAllProcessUnits()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (processUnits: ProcessUnitData[]) => {
          // Convert ProcessUnitData to ProcessUnitDTO format for dropdowns
          this.processUnits = processUnits.map(pu => ({
            unitId: pu.unitId,
            unitName: pu.unitName,
            description: pu.description,
            areaName: pu.areaName,
            facilityId: pu.facilityId,
            operatingConditionPressure: pu.operatingConditionPressure,
            operatingConditionTemperature: pu.operatingConditionTemperature
          })) as ProcessUnitDTO[];
          // Re-apply filters now that reference data is loaded
          this.applyFilters();
        },
        error: (error: any) => {
          console.error('Error loading process systems:', error);
          this.snackBar.open('Error loading process systems. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  private loadCircuitOrEquipments() {
    this.circuitOrEquipmentService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (circuitOrEquipments: CircuitOrEquipmentDTO[]) => {
          this.circuitOrEquipments = circuitOrEquipments;
          // Re-apply filters now that reference data is loaded
          this.applyFilters();
        },
        error: (error: any) => {
          console.error('Error loading circuit/equipments:', error);
          this.snackBar.open('Error loading circuit/equipments. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  loadAssets() {
    this.loading = true;
    // Using asset service to call /api/am/asset
    this.assetService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (assets: AssetData[]) => {
          this.allAssets = assets;
          this.dataSource.data = assets;
          // Reconnect paginator to ensure it works
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          this.applyFilters();
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading assets:', error);
          this.snackBar.open('Error loading asset data', 'Close', {
            duration: 3000
          });
          this.loading = false;
        }
      });
  }

  onSearch() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.allAssets];
    
    // Don't filter if reference data isn't loaded yet
    if (this.allAssets.length === 0) {
      this.dataSource.data = filtered;
      if (this.paginator) {
        this.paginator.firstPage();
      }
      return;
    }

    // Apply equipment filter
    if (this.selectedEquipment) {
      filtered = filtered.filter(item => item.coeId === this.selectedEquipment!.coeId);
    } else if (this.selectedCorrosionLoop) // Apply corrosion loop filter
    {
      filtered = filtered.filter(item => item.coeId === this.selectedCorrosionLoop!.coeId);
    } else if (this.selectedProcessUnit && this.selectedProcessUnit.unitId) // Apply process unit filter (filter assets that belong to circuit/equipment in the selected process unit)
    {
      // Only apply if reference data is loaded
      if (this.circuitOrEquipments.length > 0) {
        const processUnitCircuitOrEquipmentIds = this.circuitOrEquipments
          .filter(coe => coe.processUnitIds?.includes(this.selectedProcessUnit!.unitId!))
          .map(coe => coe.coeId!)
          .filter(id => id !== undefined);
        
        filtered = filtered.filter(item => processUnitCircuitOrEquipmentIds.includes(item.coeId!));
      }
    }else if (this.selectedFacility && this.selectedFacility.facilityId) {
      // Apply facility filter (filter assets that belong to circuit/equipment in process units in the selected facility)
      // Only apply if reference data is loaded
      if (this.processUnits.length > 0 && this.circuitOrEquipments.length > 0) {
        const facilityProcessUnitIds = this.processUnits
          .filter(pu => pu.facilityId === this.selectedFacility!.facilityId)
          .map(pu => pu.unitId!)
          .filter(id => id !== undefined);
        
        const facilityCircuitOrEquipmentIds = this.circuitOrEquipments
          .filter(coe => coe.processUnitIds?.some(puId => facilityProcessUnitIds.includes(puId)))
          .map(coe => coe.coeId!)
          .filter(id => id !== undefined);
        
        filtered = filtered.filter(item => facilityCircuitOrEquipmentIds.includes(item.coeId!));
      }
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        (item.assetId && item.assetId.toString().includes(searchLower)) ||
        item.assetName.toLowerCase().includes(searchLower) ||
        (item.assetTag && item.assetTag.toLowerCase().includes(searchLower)) ||
        (item.coeName && item.coeName.toLowerCase().includes(searchLower)) ||
        (item.description && item.description.toLowerCase().includes(searchLower))
      );
    }

    this.dataSource.data = filtered;
    // Ensure paginator is reconnected
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.paginator.firstPage();
    }
  }

  clearCorrosionLoopFilter() {
    this.hierarchySelection.clearCorrosionLoop();
  }

  clearEquipmentFilter() {
    this.hierarchySelection.clearEquipment();
  }

  clearFacilityFilter() {
    this.selectedFacilityId = null;
    this.hierarchySelection.clearFacility();
  }

  clearProcessUnitFilter() {
    this.selectedProcessUnitId = null;
    this.hierarchySelection.clearProcessUnit();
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
        unitId: selectedProcessUnit.unitId!,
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

  onCircuitOrEquipmentChange() {
    const selectedCircuitOrEquipment = this.selectedCircuitOrEquipmentId 
      ? this.circuitOrEquipments.find(coe => coe.coeId === this.selectedCircuitOrEquipmentId) 
      : null;
    
    if (selectedCircuitOrEquipment) {
      // Determine if it's a circuit (type 1) or equipment (type 2)
      if (selectedCircuitOrEquipment.coeType === 1) {
        // It's a corrosion loop/circuit
        const corrosionLoopData: CorrosionLoopData = {
          coeId: selectedCircuitOrEquipment.coeId!,
          coeName: selectedCircuitOrEquipment.coeName,
          coeType: selectedCircuitOrEquipment.coeType,
          processUnitIds: selectedCircuitOrEquipment.processUnitIds || [],
          description: selectedCircuitOrEquipment.description || ''
        };
        this.hierarchySelection.selectCorrosionLoop(corrosionLoopData);
      } else {
        // It's equipment
        const equipmentData: EquipmentData = {
          coeId: selectedCircuitOrEquipment.coeId!,
          coeName: selectedCircuitOrEquipment.coeName,
          coeType: selectedCircuitOrEquipment.coeType,
          processUnitIds: selectedCircuitOrEquipment.processUnitIds || [],
          description: selectedCircuitOrEquipment.description || ''
        };
        this.hierarchySelection.selectEquipment(equipmentData);
      }
    } else {
      this.hierarchySelection.clearCorrosionLoop();
      this.hierarchySelection.clearEquipment();
    }
  }

  // Getter methods for filtered dropdown options
  getFilteredProcessUnits(): ProcessUnitDTO[] {
    if (!this.selectedFacility || !this.selectedFacility.facilityId) {
      return this.processUnits;
    }
    return this.processUnits.filter(pu => pu.facilityId === this.selectedFacility!.facilityId);
  }

  getFilteredCircuitOrEquipments(): CircuitOrEquipmentDTO[] {
    if (!this.selectedProcessUnit || !this.selectedProcessUnit.unitId) {
      return this.circuitOrEquipments;
    }
    return this.circuitOrEquipments.filter(coe => 
      coe.processUnitIds?.includes(this.selectedProcessUnit!.unitId!)
    );
  }

  getColumnValue(element: AssetData, key: string): any {
    // Since asset API returns resolved names, we can directly access properties
    return (element as any)[key] || 'N/A';
  }

  getNoDataIcon(): string {
    // return this.allAssets.length === 0 && !this.searchTerm ? 'tag' : 'search_off';
    return this.allAssets.length === 0 && !this.searchTerm ? 'bookmark' : 'search_off';
  }

  getNoDataMessage(): string {
    if (this.allAssets.length === 0 && !this.searchTerm && !this.selectedCorrosionLoop && !this.selectedEquipment) {
      return 'No tags have been created yet. Start by creating your first tag to manage RBI assessments.';
    }
    
    if (this.selectedCorrosionLoop && this.allAssets.length > 0) {
      return `No tags found for corrosion loop "${this.selectedCorrosionLoop.coeName}".`;
    }
    
    if (this.selectedEquipment && this.allAssets.length > 0) {
      return `No tags found for equipment "${this.selectedEquipment.coeName}".`;
    }
    
    return 'No tags found matching your search criteria.';
  }

  onSelect(asset: AssetData) {
    if (this.selectedAsset?.assetId === asset.assetId) {
      this.selectedAsset = null;
      this.hierarchySelection.clearAsset();
    } else {
      this.selectedAsset = asset;
      this.hierarchySelection.selectAsset(asset);
    }
  }

  isSelected(asset: AssetData): boolean {
    return this.selectedAsset?.assetId === asset.assetId;
  }

  onParts(element: AssetData) {
    console.log('Navigating to parts for asset:', element);
    
    // First select the asset to provide context
    this.hierarchySelection.selectAsset(element);
    
    // Navigate to parts page - same behavior as clicking left menu
    // This will trigger menu highlighting and breadcrumb updates automatically
    this.router.navigate(['/asset-home/parts']);
    
    // Show a snackbar message
    this.snackBar.open(`Viewing parts for tag "${element.assetName}"`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }

  // Check if user can create assets (has CREATE or WRITE permission)
  canCreate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'TAG', 'C') ||
           this.permissionService.hasActionPermission('AM', 'TAG', 'W');
  }

  // Check if user can update assets (has UPDATE or WRITE permission)
  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'TAG', 'U') ||
           this.permissionService.hasActionPermission('AM', 'TAG', 'W');
  }

  // Check if user can delete assets (has DELETE or WRITE permission)
  canDelete(): boolean {
    return this.permissionService.hasActionPermission('AM', 'TAG', 'D') ||
           this.permissionService.hasActionPermission('AM', 'TAG', 'W');
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(AssetCreateDialogComponent, {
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
        this.loadAssets();
        console.log('New asset created:', result.data);
      }
    });
  }

  onView(element: AssetData) {
    const dialogRef = this.dialog.open(AssetDetailsDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      data: { 
        asset: element,
        typeName: 'Asset',
        processUnitName: element.coeName ? `COE: ${element.coeName}` : 'N/A'
      },
      panelClass: 'asset-details-dialog-panel',
      disableClose: false,
      autoFocus: false,
      restoreFocus: true
    });

    // No need to handle the result as this is view-only
    dialogRef.afterClosed().subscribe();
  }

  onEdit(element: AssetData) {
    const dialogRef = this.dialog.open(AssetEditDialogComponent, {
      width: '600px',
      maxHeight: '90vh',
      data: { asset: element },
      panelClass: 'asset-edit-dialog-panel',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.loading = true;
        
        this.assetService.update(element.assetId!, result.data)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (updatedAsset: AssetData) => {
              // Update the local data
              const index = this.allAssets.findIndex(item => item.assetId === updatedAsset.assetId);
              if (index !== -1) {
                this.allAssets[index] = updatedAsset;
                this.applyFilters(); // Refresh the filtered data
              }
              
              this.snackBar.open(`Tag "${updatedAsset.assetName}" updated successfully`, 'Close', {
                duration: 3000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['success-snackbar']
              });
              this.loading = false;
            },
            error: (error: any) => {
              console.error('Error updating asset:', error);
              this.snackBar.open(`Failed to update asset. Please try again.`, 'Close', {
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

  onDelete(element: AssetData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Asset',
        message: `Are you sure you want to delete the tag "${element.assetName}"? This action cannot be undone.`,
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

  private performDelete(element: AssetData) {
    this.loading = true;
    this.assetService.delete(element.assetId!).subscribe({
      next: () => {
        this.snackBar.open(`Tag "${element.assetName}" deleted successfully`, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        
        // Remove the item from local data
        const index = this.allAssets.findIndex(item => item.assetId === element.assetId!);
        if (index !== -1) {
          this.allAssets.splice(index, 1);
          this.applyFilters(); // Refresh the filtered data
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error deleting asset:', error);
        this.snackBar.open(`Failed to delete asset. Please try again.`, 'Close', {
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
