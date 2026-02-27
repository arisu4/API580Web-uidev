/**
 * Part list
 * 
 * Change History
 * ==============
 * 29 Nov, 2025: Restructured to match asset component pattern
 * 12 Sep, 2025: Removed id
 * 
*/
import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PartService, PartDisplayData } from '../../services/part.service';
import { FacilityService, FacilityDisplayData } from '../../services/facility.service';
import { ProcessUnitService, ProcessUnitDTO, ProcessUnitData } from '../../services/process-unit.service';
import { HierarchySelectionService } from '../../services/hierarchy-selection.service';
import { EquipmentData } from '../equipment/equipment.component';
import { CorrosionLoopData } from '../corrosion-loop/corrosion-loop.component';
import { CircuitOrEquipmentService, CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';
import { AssetService } from '../../services/asset.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { PartMeasurementCo2CorrosionService } from '../../services/part-measurement-co2-corrosion.service';
import { PartMeasurementExternalCorrosionService } from '../../services/part-measurement-external-corrosion.service';
import { PartMeasurementExternalSccService } from '../../services/part-measurement-external-scc.service';
import { PartMeasurementSandErosionService } from '../../services/part-measurement-sand-erosion.service';
import { PartMeasurementWaterCorrosionService } from '../../services/part-measurement-water-corrosion.service';
import { PartMeasurementMicService } from '../../services/part-measurement-mic.service';
import { PartMeasurementOtherDegradationService } from '../../services/part-measurement-other-degradation.service';
import { PartGeneralService } from '../../services/part-general.service';
import { PartDesignService } from '../../services/part-design.service';
import { ConfirmationDialogComponent } from '../facility/confirmation-dialog.component';
import { PartCreateDialogComponent } from './part-create-dialog.component';
import { PartViewDialogComponent } from './part-view-dialog.component';
import { PartEditDialogComponent } from './part-edit-dialog.component';
import { AssetDTO } from '../../services/asset.service';
import { forkJoin, Observable } from 'rxjs';

export interface ColumnDefinition {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'actions';
}

@Component({
  selector: 'app-part',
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
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
    MatDialogModule,
    MatChipsModule,
    MatSelectModule,
    FormsModule
  ],
  templateUrl: './part.component.html',
  styleUrls: ['./part.component.scss']
})
export class PartComponent implements OnInit, OnDestroy, AfterViewInit {
  searchTerm = '';
  loading = false;
  
  // Dynamic columns based on API specification
  columnDefinitions: ColumnDefinition[] = [
    { key: 'partId', label: 'Part ID', type: 'string' },
    { key: 'partName', label: 'Part Name', type: 'string' },
    { key: 'partDescription', label: 'Description', type: 'string' },
    { key: 'assetName', label: 'Tag', type: 'string' },
    { key: 'partTypeName', label: 'Part Type', type: 'string' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];
  
  displayedColumns: string[] = this.columnDefinitions.map(col => col.key);
  
  dataSource = new MatTableDataSource<PartDisplayData>([]);
  allParts: PartDisplayData[] = [];
  selectedPart: PartDisplayData | null = null;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  // Reference data for dropdowns
  facilities: FacilityDisplayData[] = [];
  processUnits: ProcessUnitDTO[] = [];
  circuitOrEquipments: CircuitOrEquipmentDTO[] = [];
  assets: AssetDTO[] = [];
  
  // Filter state
  selectedFacility: FacilityDisplayData | null = null;
  selectedProcessUnit: ProcessUnitData | null = null;
  selectedCorrosionLoop: CorrosionLoopData | null = null;
  selectedEquipment: EquipmentData | null = null;
  selectedAsset: AssetDTO | null = null;
  
  // Dropdown selected values
  selectedFacilityId: number | null = null;
  selectedProcessUnitId: number | null = null;
  selectedCircuitOrEquipmentId: number | null = null;
  selectedAssetId: number | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private partService: PartService,
    private facilityService: FacilityService,
    private processUnitService: ProcessUnitService,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private assetService: AssetService,
    private hierarchySelection: HierarchySelectionService,
    private router: Router,
    private partGeneralService: PartGeneralService,
    private partDesignService: PartDesignService,
    private partMeasurementCo2Service: PartMeasurementCo2CorrosionService,
    private partMeasurementExternalCorrosionService: PartMeasurementExternalCorrosionService,
    private partMeasurementExternalSccService: PartMeasurementExternalSccService,
    private partMeasurementSandErosionService: PartMeasurementSandErosionService,
    private partMeasurementWaterCorrosionService: PartMeasurementWaterCorrosionService,
    private partMeasurementMicService: PartMeasurementMicService,
    private partMeasurementOtherDegradationService: PartMeasurementOtherDegradationService,
    private permissionService: PermissionService
  ) {}

  ngOnInit() {
    // Clear selections beyond part level
    this.hierarchySelection.clearFromLevel('part');
    
    this.loadFacilities();
    this.loadProcessUnits();
    this.loadCircuitOrEquipments();
    this.loadAssets();
    this.loadParts();

    this.subscribeToSelections();
    
    // Subscribe to part selection changes
    this.hierarchySelection.part$
      .pipe(takeUntil(this.destroy$))
      .subscribe((part: PartDisplayData | null) => {
        this.selectedPart = part;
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

    // Subscribe to asset selection changes
    this.hierarchySelection.asset$
      .pipe(takeUntil(this.destroy$))
      .subscribe(asset => {
        this.selectedAsset = asset;
        this.selectedAssetId = asset && asset.assetId !== undefined ? asset.assetId : null;
        this.applyFilters();
      });
  }


  private loadFacilities() {
    this.facilityService.getAllFacilities()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (facilities: FacilityDisplayData[]) => {
          // console.log('Part component - Facilities loaded:', facilities);
          // console.log('Facility count:', facilities.length);
          // if (facilities.length > 0) {
          //   console.log('First facility:', facilities[0]);
          // }
          this.facilities = facilities;
          // console.log('this.facilities assigned:', this.facilities);
        },
        error: (error: any) => {
          // console.error('Error loading facilities:', error);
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
          // console.error('Error loading process systems:', error);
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
          // console.error('Error loading circuit/equipments:', error);
          this.snackBar.open('Error loading circuit/equipments. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  private loadAssets() {
    this.assetService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (assets: AssetDTO[]) => {
          this.assets = assets;
          // Re-apply filters now that reference data is loaded
          this.applyFilters();
        },
        error: (error: any) => {
          // console.error('Error loading assets:', error);
          this.snackBar.open('Error loading assets. Please try again.', 'Close', {
            duration: 5000
          });
        }
      });
  }

  loadParts() {
    this.loading = true;
    this.partService.getAllParts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (parts: PartDisplayData[]) => {
          this.allParts = parts;
          this.dataSource.data = parts;
          // Reconnect paginator to ensure it works
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          this.applyFilters();
          this.loading = false;
        },
        error: (error: any) => {
          // console.error('Error loading parts:', error);
          this.snackBar.open('Error loading part data', 'Close', {
            duration: 3000
          });
          this.loading = false;
        }
      });
  }
 

  applyFilters() {
    let filtered = [...this.allParts];
    // console.log('Applying filters with data source:', this.allParts);
    // If no data source, show empty
    if (this.allParts.length === 0) {
      this.dataSource.data = filtered;
      if (this.paginator) {
        this.paginator.firstPage();
      }
      return;
    }

    // Apply asset filter first (most specific)
    if (this.selectedAsset && this.selectedAsset.assetId) {
      filtered = filtered.filter(item => item.assetId === this.selectedAsset!.assetId);
    } else if (this.selectedEquipment) {
      // Apply equipment filter - filter parts whose assets belong to the equipment
      if (this.assets.length > 0) {
        const equipmentAssetIds = this.assets
          .filter(asset => asset.coeId === this.selectedEquipment!.coeId)
          .map(asset => asset.assetId!)
          .filter(id => id !== undefined);
        filtered = filtered.filter(item => equipmentAssetIds.includes(item.assetId));
      } else {
        // Reference data not loaded yet, don't filter
        filtered = [];
      }
    } else if (this.selectedCorrosionLoop) {
      // Apply corrosion loop filter - filter parts whose assets belong to the corrosion loop
      if (this.assets.length > 0) {
        const corrosionLoopAssetIds = this.assets
          .filter(asset => asset.coeId === this.selectedCorrosionLoop!.coeId)
          .map(asset => asset.assetId!)
          .filter(id => id !== undefined);
        filtered = filtered.filter(item => corrosionLoopAssetIds.includes(item.assetId));
      } else {
        // Reference data not loaded yet, don't filter
        filtered = [];
      }
    } else if (this.selectedProcessUnit && this.selectedProcessUnit.unitId) {
      // Apply process unit filter (filter parts whose assets belong to circuit/equipment in the selected process unit)
      // Only apply if reference data is loaded
      if (this.circuitOrEquipments.length > 0 && this.assets.length > 0) {
        const processUnitCircuitOrEquipmentIds = this.circuitOrEquipments
          .filter(coe => coe.processUnitIds?.includes(this.selectedProcessUnit!.unitId!))
          .map(coe => coe.coeId!)
          .filter(id => id !== undefined);
        
        const processUnitAssetIds = this.assets
          .filter(asset => asset.coeId && processUnitCircuitOrEquipmentIds.includes(asset.coeId))
          .map(asset => asset.assetId!)
          .filter(id => id !== undefined);
        
        filtered = filtered.filter(item => processUnitAssetIds.includes(item.assetId));
      } else {
        // Reference data not loaded yet, don't filter
        filtered = [];
      }
    } else if (this.selectedFacility && this.selectedFacility.facilityId) {
      // Apply facility filter (filter parts whose assets belong to circuit/equipment in process units in the selected facility)
      // Only apply if reference data is loaded
      // console.log('Applying 2 facility filter for facility ID:', this.selectedFacility.facilityId);

      if (this.processUnits.length > 0 && this.circuitOrEquipments.length > 0 && this.assets.length > 0) {
        const facilityProcessUnitIds = this.processUnits
          .filter(pu => pu.facilityId === this.selectedFacility!.facilityId)
          .map(pu => pu.unitId!)
          .filter(id => id !== undefined);
        
        // console.log('Facility 3 Process Unit IDs:', facilityProcessUnitIds);
        const facilityCircuitOrEquipmentIds = this.circuitOrEquipments
          .filter(coe => coe.processUnitIds?.some(puId => facilityProcessUnitIds.includes(puId)))
          .map(coe => coe.coeId!)
          .filter(id => id !== undefined);
        // console
        const facilityAssetIds = this.assets
          .filter(asset => asset.coeId && facilityCircuitOrEquipmentIds.includes(asset.coeId))
          .map(asset => asset.assetId!)
          .filter(id => id !== undefined);
        // console.log('Facility 4 Asset IDs:', facilityAssetIds);
        // console.log('Facility 4.1 parts:', filtered);
        filtered = filtered.filter(item => facilityAssetIds.includes(item.assetId));
        // console.log('Filtered 5 part data after asset filter:', filtered);
      } else {
        // Reference data not loaded yet, don't filter
        filtered = [];
      }
      // console.log('Filtered data after applying hierarchy filters:', filtered);
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        (item.partId && item.partId.toString().includes(searchLower)) ||
        (item.partName && item.partName.toLowerCase().includes(searchLower)) ||
        (item.partDescription && item.partDescription.toLowerCase().includes(searchLower)) ||
        (item.assetName && item.assetName.toLowerCase().includes(searchLower)) ||
        (item.partTypeName && item.partTypeName.toLowerCase().includes(searchLower))
      );
    }

    this.dataSource.data = filtered;
    // Ensure paginator is reconnected
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.paginator.firstPage();
    }
  }

   clearFacilityFilter() {
    this.selectedFacilityId = null;
    this.hierarchySelection.clearFacility();
  }

  clearProcessUnitFilter() {
    this.selectedProcessUnitId = null;
    this.hierarchySelection.clearProcessUnit();
  }

  clearEquipmentFilter() {
    this.selectedCircuitOrEquipmentId = null;
    this.hierarchySelection.clearEquipment();
  }

  clearCorrosionLoopFilter() {
    this.selectedCircuitOrEquipmentId = null;
    this.hierarchySelection.clearCorrosionLoop();
  }

  clearAssetFilter() {
    this.hierarchySelection.clearAsset();
  }

  onFacilityChange() {
    const selectedFacility = this.selectedFacilityId 
      ? this.facilities.find(f => f.facilityId === this.selectedFacilityId) 
      : null;
    // console.log('Selected Facility:', selectedFacility);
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
      // console.log('Selected Process Unit:', selectedProcessUnit);
    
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

  onAssetChange() {
    const selectedAsset = this.selectedAssetId 
      ? this.assets.find(a => a.assetId === this.selectedAssetId) 
      : null;
    
    if (selectedAsset) {
      this.hierarchySelection.selectAsset(selectedAsset);
    } else {
      this.hierarchySelection.clearAsset();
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

  getFilteredAssets(): AssetDTO[] {
    // Check both current and selected equipment/corrosion loop
    const equipment = this.selectedEquipment;
    const corrosionLoop = this.selectedCorrosionLoop;
    
    if (equipment && equipment.coeId) {
      return this.assets.filter(asset => asset.coeId === equipment.coeId);
    } else if (corrosionLoop && corrosionLoop.coeId) {
      return this.assets.filter(asset => asset.coeId === corrosionLoop.coeId);
    }
    return this.assets;
  }

  
  getColumnValue(element: PartDisplayData, key: string): any {
    return (element as any)[key] || 'N/A';
  }

  getNoDataIcon(): string {
    // return this.allParts.length === 0 && !this.searchTerm ? 'category' : 'search_off';
     return this.allParts.length === 0 && !this.searchTerm ? 'view_module' : 'search_off';
  }

  getNoDataMessage(): string {
    if (this.allParts.length === 0 && !this.searchTerm && !this.selectedAsset) {
      return 'No parts have been created yet. Start by creating your first part.';
    }
    
    if (this.selectedAsset && this.allParts.length > 0) {
      return `No parts found for tag "${this.selectedAsset.assetName}".`;
    }
    
    if (this.selectedEquipment && this.allParts.length > 0) {
      return `No parts found for equipment "${this.selectedEquipment.coeName}".`;
    }
    
    if (this.selectedCorrosionLoop && this.allParts.length > 0) {
      return `No parts found for corrosion loop "${this.selectedCorrosionLoop.coeName}".`;
    }
    
    return 'No parts found matching your search criteria.';
  }

  onSearch() {
    this.applyFilters();
  }

  onEnterKey() {
    this.onSearch();
  }

  onEdit(element: PartDisplayData) {
    const partDTO = this.partService.displayDataToDTO(element);
    const dialogRef = this.dialog.open(PartEditDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '600px',
      maxHeight: '90vh',
      height: 'auto',
      data: { part: partDTO },
      panelClass: 'part-edit-dialog-panel',
      disableClose: true,
      autoFocus: false,
      restoreFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        if (element.partId) {
          this.performUpdate(element.partId, result.data);
        }
      }
    });
  }

  private performUpdate(partId: number | undefined, updatedData: any) {
    if (!partId) return;
    this.loading = true;
    
    // First, always update the part data
    this.partService.updatePart(partId, updatedData.part)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedPart) => {
          // console.log('✅ Part updated successfully:', updatedPart);
          
          // Handle all measurement data updates
          const hasAdditionalData = updatedData.general || updatedData.design || updatedData.co2Corrosion || 
                                   updatedData.externalCorrosion || updatedData.externalScc || updatedData.sandErosion || 
                                   updatedData.waterCorrosion || updatedData.mic || updatedData.otherDegradation;
          
          if (hasAdditionalData) {
            // console.log('📝 Processing additional data updates...');
            let updatePromises: Promise<any>[] = [];
            
            if (updatedData.general) {
              updatePromises.push(this.handleGeneralDataUpdatePromise(partId, updatedData.general));
            }
            
            if (updatedData.design) {
              updatePromises.push(this.handleDesignDataUpdatePromise(partId, updatedData.design));
            }

            if (updatedData.co2Corrosion) {
              updatePromises.push(this.handleCo2CorrosionDataUpdatePromise(partId, updatedData.co2Corrosion));
            }

            if (updatedData.externalCorrosion) {
              updatePromises.push(this.handleExternalCorrosionDataUpdatePromise(partId, updatedData.externalCorrosion));
            }

            if (updatedData.externalScc) {
              updatePromises.push(this.handleExternalSccDataUpdatePromise(partId, updatedData.externalScc));
            }

            if (updatedData.sandErosion) {
              updatePromises.push(this.handleSandErosionDataUpdatePromise(partId, updatedData.sandErosion));
            }

            if (updatedData.waterCorrosion) {
              updatePromises.push(this.handleWaterCorrosionDataUpdatePromise(partId, updatedData.waterCorrosion));
            }

            if (updatedData.mic) {
              updatePromises.push(this.handleMicDataUpdatePromise(partId, updatedData.mic));
            }

            if (updatedData.otherDegradation) {
              updatePromises.push(this.handleOtherDegradationDataUpdatePromise(partId, updatedData.otherDegradation));
            }
            
            Promise.all(updatePromises)
              .then(() => {
                this.loading = false;
                this.showUpdateSuccess(updatedPart.partName);
                this.loadParts();
              })
              .catch((error) => {
                // console.error('❌ Error updating additional data:', error);
                this.loading = false;
                this.showUpdateError();
              });
          } else {
            // Show success message and reload
            this.loading = false;
            this.showUpdateSuccess(updatedPart.partName);
            this.loadParts();
          }
        },
        error: (error) => {
          // console.error('❌ Error updating part:', error);
          this.loading = false;
          this.showUpdateError();
        }
      });
  }
  
  private handleGeneralDataUpdate(partId: number, generalData: any, partName: string) {
    // Check if general data already exists for this part
    this.partGeneralService.getByPartId(partId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (existingGeneralData) => {
          if (existingGeneralData && existingGeneralData.length > 0) {
            // Update existing general data
            const generalId = existingGeneralData[0].generalId!;
            const generalUpdateData = { ...generalData, partId, generalId };
            // console.log('🔄 Updating existing general data:', generalUpdateData);
            
            this.partGeneralService.update(generalId, generalUpdateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ General data updated successfully:', result);
                  this.showUpdateSuccess(partName);
                  this.loadParts();
                },
                error: (error) => {
                  // console.error('❌ Error updating general data:', error);
                  this.showUpdateError();
                }
              });
          } else {
            // Create new general data
            const generalCreateData = { ...generalData, partId };
            // console.log('➕ Creating new general data:', generalCreateData);
            
            this.partGeneralService.create(generalCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ General data created successfully:', result);
                  this.showUpdateSuccess(partName);
                  this.loadParts();
                },
                error: (error) => {
                  // console.error('❌ Error creating general data:', error);
                  this.showUpdateError();
                }
              });
          }
        },
        error: (error) => {
          // console.log('ℹ️ No existing general data found, will create new:', error);
          // Create new general data
          const generalCreateData = { ...generalData, partId };
          // console.log('➕ Creating new general data (from error path):', generalCreateData);
          
          this.partGeneralService.create(generalCreateData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (result) => {
                // console.log('✅ General data created successfully:', result);
                this.showUpdateSuccess(partName);
                this.loadParts();
              },
              error: (error) => {
                // console.error('❌ Error creating general data:', error);
                this.showUpdateError();
              }
            });
        }
      });
  }
  
  private handleGeneralDataUpdatePromise(partId: number, generalData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partGeneralService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingGeneralData) => {
            if (existingGeneralData && existingGeneralData.length > 0) {
              // Update existing general data
              const generalId = existingGeneralData[0].generalId!;
              // console.log('🔄 Updating existing general data with ID:', generalId);
              
              this.partGeneralService.update(generalId, generalData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ General data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating general data:', error);
                    reject(error);
                  }
                });
            } else {
              // Create new general data
              const generalCreateData = { ...generalData, partId };
              // console.log('➕ Creating new general data:', generalCreateData);
              
              this.partGeneralService.create(generalCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ General data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating general data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing general data found, will create new:', error);
            // Create new general data
            const generalCreateData = { ...generalData, partId };
            // console.log('➕ Creating new general data (from error path):', generalCreateData);
            
            this.partGeneralService.create(generalCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ General data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating general data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }
  
  private handleDesignDataUpdatePromise(partId: number, designData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partDesignService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingDesignData) => {
            if (existingDesignData && existingDesignData.length > 0) {
              // Update existing design data
              const designId = existingDesignData[0].designId!;
              // console.log('🔄 Updating existing design data with ID:', designId);
              
              this.partDesignService.update(designId, designData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Design data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating design data:', error);
                    reject(error);
                  }
                });
            } else {
              // Create new design data
              const designCreateData = { ...designData, partId };
              // console.log('➕ Creating new design data:', designCreateData);
              
              this.partDesignService.create(designCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Design data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating design data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing design data found, will create new:', error);
            // Create new design data
            const designCreateData = { ...designData, partId };
            // console.log('➕ Creating new design data (from error path):', designCreateData);
            
            this.partDesignService.create(designCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ Design data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating design data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleCo2CorrosionDataUpdatePromise(partId: number, co2CorrosionData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementCo2Service.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingCo2Data) => {
            if (existingCo2Data && existingCo2Data.length > 0) {
              // Update existing CO2 corrosion data
              const measurementId = existingCo2Data[0].measurementId!;
              // console.log('🔄 Updating existing CO2 corrosion data with ID:', measurementId);
              
              this.partMeasurementCo2Service.update(measurementId, co2CorrosionData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ CO2 corrosion data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating CO2 corrosion data:', error);
                    reject(error);
                  }
                });
            } else {
              // Create new CO2 corrosion data
              const co2CreateData = { ...co2CorrosionData, partId };
              // console.log('➕ Creating new CO2 corrosion data:', co2CreateData);
              
              this.partMeasurementCo2Service.create(co2CreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ CO2 corrosion data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating CO2 corrosion data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing CO2 corrosion data found, will create new:', error);
            // Create new CO2 corrosion data
            const co2CreateData = { ...co2CorrosionData, partId };
            // console.log('➕ Creating new CO2 corrosion data (from error path):', co2CreateData);
            
            this.partMeasurementCo2Service.create(co2CreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ CO2 corrosion data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating CO2 corrosion data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleExternalCorrosionDataUpdatePromise(partId: number, externalCorrosionData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementExternalCorrosionService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingExternalData) => {
            if (existingExternalData && existingExternalData.length > 0) {
              // Update existing external corrosion data
              const measurementId = existingExternalData[0].measurementId!;
              // console.log('🔄 Updating existing external corrosion data with ID:', measurementId);
              
              this.partMeasurementExternalCorrosionService.update(measurementId, externalCorrosionData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ External corrosion data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating external corrosion data:', error);
                    reject(error);
                  }
                });
            } else {
              // Create new external corrosion data
              const externalCreateData = { ...externalCorrosionData, partId };
              // console.log('➕ Creating new external corrosion data:', externalCreateData);
              
              this.partMeasurementExternalCorrosionService.create(externalCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ External corrosion data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating external corrosion data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing external corrosion data found, will create new:', error);
            // Create new external corrosion data
            const externalCreateData = { ...externalCorrosionData, partId };
            // console.log('➕ Creating new external corrosion data (from error path):', externalCreateData);
            
            this.partMeasurementExternalCorrosionService.create(externalCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ External corrosion data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating external corrosion data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleExternalSccDataUpdatePromise(partId: number, externalSccData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementExternalSccService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingSccData) => {
            if (existingSccData && existingSccData.length > 0) {
              // Update existing external SCC data
              const measurementId = existingSccData[0].measurementId!;
              // console.log('🔄 Updating existing external SCC data with ID:', measurementId);
              
              this.partMeasurementExternalSccService.update(measurementId, externalSccData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ External SCC data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating external SCC data:', error);
                    reject(error);
                  }
                });
            } else {
              // Create new external SCC data
              const sccCreateData = { ...externalSccData, partId };
              // console.log('➕ Creating new external SCC data:', sccCreateData);
              
              this.partMeasurementExternalSccService.create(sccCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ External SCC data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating external SCC data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing external SCC data found, will create new:', error);
            // Create new external SCC data
            const sccCreateData = { ...externalSccData, partId };
            // console.log('➕ Creating new external SCC data (from error path):', sccCreateData);
            
            this.partMeasurementExternalSccService.create(sccCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ External SCC data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating external SCC data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleSandErosionDataUpdatePromise(partId: number, sandErosionData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementSandErosionService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingSandData) => {
            if (existingSandData && existingSandData.length > 0) {
              const measurementId = existingSandData[0].measurementId!;
              // console.log('🔄 Updating existing sand erosion data with ID:', measurementId);
              
              this.partMeasurementSandErosionService.update(measurementId, sandErosionData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Sand erosion data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating sand erosion data:', error);
                    reject(error);
                  }
                });
            } else {
              const sandCreateData = { ...sandErosionData, partId };
              // console.log('➕ Creating new sand erosion data:', sandCreateData);
              
              this.partMeasurementSandErosionService.create(sandCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Sand erosion data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating sand erosion data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing sand erosion data found, will create new:', error);
            const sandCreateData = { ...sandErosionData, partId };
            // console.log('➕ Creating new sand erosion data (from error path):', sandCreateData);
            
            this.partMeasurementSandErosionService.create(sandCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ Sand erosion data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating sand erosion data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleWaterCorrosionDataUpdatePromise(partId: number, waterCorrosionData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementWaterCorrosionService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingWaterData) => {
            if (existingWaterData && existingWaterData.length > 0) {
              const measurementId = existingWaterData[0].measurementId!;
              // console.log('🔄 Updating existing water corrosion data with ID:', measurementId);
              
              this.partMeasurementWaterCorrosionService.update(measurementId, waterCorrosionData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Water corrosion data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating water corrosion data:', error);
                    reject(error);
                  }
                });
            } else {
              const waterCreateData = { ...waterCorrosionData, partId };
              // console.log('➕ Creating new water corrosion data:', waterCreateData);
              
              this.partMeasurementWaterCorrosionService.create(waterCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Water corrosion data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating water corrosion data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing water corrosion data found, will create new:', error);
            const waterCreateData = { ...waterCorrosionData, partId };
            // console.log('➕ Creating new water corrosion data (from error path):', waterCreateData);
            
            this.partMeasurementWaterCorrosionService.create(waterCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ Water corrosion data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating water corrosion data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleMicDataUpdatePromise(partId: number, micData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementMicService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingMicData) => {
            if (existingMicData && existingMicData.length > 0) {
              const measurementId = existingMicData[0].measurementId!;
              // console.log('🔄 Updating existing MIC data with ID:', measurementId);
              
              this.partMeasurementMicService.update(measurementId, micData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ MIC data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating MIC data:', error);
                    reject(error);
                  }
                });
            } else {
              const micCreateData = { ...micData, partId };
              // console.log('➕ Creating new MIC data:', micCreateData);
              
              this.partMeasurementMicService.create(micCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ MIC data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating MIC data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing MIC data found, will create new:', error);
            const micCreateData = { ...micData, partId };
            // console.log('➕ Creating new MIC data (from error path):', micCreateData);
            
            this.partMeasurementMicService.create(micCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ MIC data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating MIC data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }

  private handleOtherDegradationDataUpdatePromise(partId: number, otherDegradationData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.partMeasurementOtherDegradationService.getByPartId(partId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (existingOtherData) => {
            if (existingOtherData && existingOtherData.length > 0) {
              const measurementId = existingOtherData[0].measurementId!;
              // console.log('🔄 Updating existing other degradation data with ID:', measurementId);
              
              this.partMeasurementOtherDegradationService.update(measurementId, otherDegradationData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Other degradation data updated successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error updating other degradation data:', error);
                    reject(error);
                  }
                });
            } else {
              const otherCreateData = { ...otherDegradationData, partId };
              // console.log('➕ Creating new other degradation data:', otherCreateData);
              
              this.partMeasurementOtherDegradationService.create(otherCreateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (result) => {
                    // console.log('✅ Other degradation data created successfully:', result);
                    resolve(result);
                  },
                  error: (error) => {
                    // console.error('❌ Error creating other degradation data:', error);
                    reject(error);
                  }
                });
            }
          },
          error: (error) => {
            // console.log('ℹ️ No existing other degradation data found, will create new:', error);
            const otherCreateData = { ...otherDegradationData, partId };
            // console.log('➕ Creating new other degradation data (from error path):', otherCreateData);
            
            this.partMeasurementOtherDegradationService.create(otherCreateData)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (result) => {
                  // console.log('✅ Other degradation data created successfully:', result);
                  resolve(result);
                },
                error: (error) => {
                  // console.error('❌ Error creating other degradation data:', error);
                  reject(error);
                }
              });
          }
        });
    });
  }
  
  private showUpdateSuccess(partName: string) {
    this.snackBar.open(`Part "${partName}" updated successfully`, 'Close', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }
  
  private showUpdateError() {
    this.snackBar.open(`Failed to update part. Please try again.`, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
    this.loading = false;
  }


  onDelete(element: PartDisplayData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Part',
        message: `Are you sure you want to delete the part "${element.partName}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.performDelete(element);
      }
    });
  }

  private performDelete(element: PartDisplayData) {
    this.loading = true;
    if (element.partId) {
      this.partService.deletePart(element.partId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open(`Part "${element.partName}" deleted successfully`, 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          this.loadParts();
        },
        error: (error) => {
          // console.error('Error deleting part:', error);
          this.snackBar.open(`Failed to delete part "${element.partName}". Please try again.`, 'Close', {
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

  onView(element: PartDisplayData) {
    const dialogRef = this.dialog.open(PartViewDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '700px',
      maxHeight: '85vh',
      height: 'auto',
      data: { part: element },
      panelClass: 'part-view-dialog-panel',
      autoFocus: false,
      restoreFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      // console.log('Part view dialog closed');
    });
  }

  onRefresh() {
    this.loadParts();
  }

  // Check if user can create parts (has CREATE or WRITE permission)
  canCreate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PART', 'C') ||
           this.permissionService.hasActionPermission('AM', 'PART', 'W');
  }

  // Check if user can update parts (has UPDATE or WRITE permission)
  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PART', 'U') ||
           this.permissionService.hasActionPermission('AM', 'PART', 'W');
  }

  // Check if user can delete parts (has DELETE or WRITE permission)
  canDelete(): boolean {
    return this.permissionService.hasActionPermission('AM', 'PART', 'D') ||
           this.permissionService.hasActionPermission('AM', 'PART', 'W');
  }

  onAdd() {
    const dialogRef = this.dialog.open(PartCreateDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '600px',
      maxHeight: '90vh',
      height: 'auto',
      panelClass: 'part-create-dialog-panel',
      autoFocus: false,
      restoreFocus: true,
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      // console.log('🔄 Dialog closed with result:', result);
      if (result && result.action === 'submit') {
        // console.log('✅ Valid submit action detected, calling performCreate...');
        this.performCreate(result.data);
      } else {
        // console.log('❌ No submit action or result is null');
      }
    });
  }

  private performCreate(data: any) {
    // console.log('🚀 performCreate called with data:', data);
    this.loading = true;
    
    // First create the part
    // console.log('📤 Making API call to create part:', data.part);
    this.partService.createPart(data.part)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (newPart) => {
          const additionalDataPromises: Observable<any>[] = [];
          const dataTypes: string[] = [];
          
          // Always create general data row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanGeneralData = data.general ? { ...data.general } : {};
            delete cleanGeneralData.generalId;
            cleanGeneralData.partId = newPart.partId;
            additionalDataPromises.push(this.partGeneralService.create(cleanGeneralData));
            dataTypes.push('general');
          }
          
          // Always create design data row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanDesignData = data.design ? { ...data.design } : {};
            delete cleanDesignData.designId;
            cleanDesignData.partId = newPart.partId;
            additionalDataPromises.push(this.partDesignService.create(cleanDesignData));
            dataTypes.push('design');
          }
          
          // Always create CO2 corrosion measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanMeasurementData = data.measurement ? { ...data.measurement } : {};
            delete cleanMeasurementData.measurementId;
            cleanMeasurementData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementCo2Service.create(cleanMeasurementData));
            dataTypes.push('CO2 corrosion');
          }
          
          // Always create external corrosion measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanExternalCorrosionData = data.externalCorrosion ? { ...data.externalCorrosion } : {};
            delete cleanExternalCorrosionData.measurementId;
            cleanExternalCorrosionData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementExternalCorrosionService.create(cleanExternalCorrosionData));
            dataTypes.push('external corrosion');
          }
          
          // Always create external SCC measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanExternalSccData = data.externalScc ? { ...data.externalScc } : {};
            delete cleanExternalSccData.measurementId;
            cleanExternalSccData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementExternalSccService.create(cleanExternalSccData));
            dataTypes.push('external SCC');
          }
          
          // Always create sand erosion measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanSandErosionData = data.sandErosion ? { ...data.sandErosion } : {};
            delete cleanSandErosionData.measurementId;
            cleanSandErosionData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementSandErosionService.create(cleanSandErosionData));
            dataTypes.push('sand erosion');
          }
          
          // Always create water corrosion measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanWaterCorrosionData = data.waterCorrosion ? { ...data.waterCorrosion } : {};
            delete cleanWaterCorrosionData.measurementId;
            cleanWaterCorrosionData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementWaterCorrosionService.create(cleanWaterCorrosionData));
            dataTypes.push('water corrosion');
          }
          
          // Always create MIC measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanMicData = data.mic ? { ...data.mic } : {};
            delete cleanMicData.measurementId;
            cleanMicData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementMicService.create(cleanMicData));
            dataTypes.push('MIC');
          }
          
          // Always create other degradation measurement row (with data if provided, or just partId if empty)
          if (newPart.partId) {
            const cleanOtherDegradationData = data.otherDegradation ? { ...data.otherDegradation } : {};
            delete cleanOtherDegradationData.measurementId;
            cleanOtherDegradationData.partId = newPart.partId;
            additionalDataPromises.push(this.partMeasurementOtherDegradationService.create(cleanOtherDegradationData));
            dataTypes.push('other degradation');
          }
          
          // If there's additional data, create it
          if (additionalDataPromises.length > 0) {
            forkJoin(additionalDataPromises)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: () => {
                  this.loading = false;
                  const dataTypesText = dataTypes.join(' and ');
                  this.snackBar.open(`Part "${newPart.partName}" and ${dataTypesText} data created successfully`, 'Close', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                    panelClass: ['success-snackbar']
                  });
                  this.loadParts();
                },
                error: (additionalError) => {
                  // console.error('Error creating additional data:', additionalError);
                  this.loading = false;
                  const dataTypesText = dataTypes.join(' and ');
                  this.snackBar.open(`Part "${newPart.partName}" created successfully, but failed to create ${dataTypesText} data`, 'Close', {
                    duration: 5000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                    panelClass: ['warning-snackbar']
                  });
                  this.loadParts();
                }
              });
          } else {
            // No additional data, just show success for part creation
            this.loading = false;
            this.snackBar.open(`Part "${newPart.partName}" created successfully`, 'Close', {
              duration: 4000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            });
            this.loadParts();
          }
        },
        error: (error) => {
          // console.error('Error creating part:', error);
          this.snackBar.open(`Failed to create part "${data.part?.partName || 'Unknown'}". Please try again.`, 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
          this.loading = false;
        }
      });
  }

  onSelect(element: PartDisplayData) {
    // console.log('Selected part:', element);
    
    if (this.isSelected(element)) {
      this.hierarchySelection.clearPart();
      
      this.snackBar.open(`Part "${element.partName}" deselected`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
    } else {
      this.hierarchySelection.selectPart(element);
      
      this.snackBar.open(`Part "${element.partName}" selected successfully`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
    }
  }

  isSelected(part: PartDisplayData): boolean {
    return this.selectedPart?.partId === part.partId;
  }


}
