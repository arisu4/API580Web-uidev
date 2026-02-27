/**
 * List all facilities
 * 
 * Change History
 * ===============
 * 12 Sep, 2025: Removed id from the page
 */
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

import { lastValueFrom } from 'rxjs';

import { FacilityService, FacilityDisplayData, UploadResponseDTO } from '../../services/facility.service';
import { ViewSettingService, ViewConfig, ColumnConfig } from '../../../system-mgmt/services/view-setting.service';
import { ExcelImportService } from '../../services/excel-import.service';
import { ExcelExportService } from '../../services/excel-export.service';
import { HierarchySelectionService } from '../../services/hierarchy-selection.service';
import { ConfirmationDialogComponent } from './confirmation-dialog.component';
import { FacilityDetailsDialogComponent } from './facility-details-dialog.component';
import { FacilityEditDialogComponent } from './facility-edit-dialog.component';
import { FacilityCreateDialogComponent } from './facility-create-dialog.component';
import { UploadResultsDialogComponent } from './upload-results-dialog.component';

import { AuthService, UserInfo } from '../../../auth/services/auth.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-facility',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
    MatDialogModule,
    FormsModule
  ],
  templateUrl: './facility.component.html',
  styleUrls: ['./facility.component.scss']
})
export class FacilityComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  searchTerm = '';
  loading = false;
  uploading = false;
  displayedColumns: string[] = [];
  columnConfig: ColumnConfig[] = [];
  viewConfig: ViewConfig | null = null;
  currentUser: UserInfo | null = null;
  selectedFacility: FacilityDisplayData | null = null;
  
  dataSource: FacilityDisplayData[] = [];
  filteredData: FacilityDisplayData[] = [];

  constructor(
    private facilityService: FacilityService,
    private excelImportService: ExcelImportService,
    private excelExportService: ExcelExportService,
    private hierarchySelection: HierarchySelectionService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    private permissionService: PermissionService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadViewConfiguration();
    
    // Preload dropdown data to warm up cache for dialogs
    this.preloadDropdownData();
    
    // Preload view configurations for common views
    this.preloadViewConfigurations();
    
    // Subscribe to facility selection changes using unified service
    this.hierarchySelection.facility$.subscribe(
      selectedFacility => {
        this.selectedFacility = selectedFacility;
      }
    );
  }

  //Load facilities list  
  async loadFacilities() {
    this.loading = true;

    try {
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      this.dataSource = facilities;
      this.filteredData = [...this.dataSource];
    } catch (error) {
      console.error('Error loading facilities:', error);
      this.notificationService.showError('Error loading facilities.');
    } finally {
      this.loading = false;
    }
  }//end load facilities

  // Load view configuration for the current user (optimized with caching)
  loadViewConfiguration() {
    const userID = this.currentUser?.id || null;

    // Use the optimized cached method instead of manual cascading
    this.viewSettingService.getEffectiveViewConfig('facility', userID).subscribe({
      next: (config) => {
        this.viewConfig = config;
        console.log('Using cached effective view configuration');
        this.applyViewConfiguration();
        this.loadFacilities();
      },
      error: (error) => {
        console.error('Error loading effective view configuration:', error);
        // Fallback to hardcoded configuration
        this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        this.applyViewConfiguration();
        this.loadFacilities();
      }
    });
  }
  



  // Apply the view configuration to the component
  applyViewConfiguration() {
    if (!this.viewConfig) return;

    this.columnConfig = [...this.viewConfig.columns];
    
    // Update displayed columns based on visibility and order
    this.displayedColumns = this.columnConfig
      .filter(column => column.visible)
      .sort((a, b) => a.order - b.order)
      .map(column => column.key);
  }

  // Get column display name by key
  getColumnDisplayName(columnKey: string): string {
    const column = this.columnConfig.find(col => col.key === columnKey);
    return column ? column.displayName : columnKey;
  }

  // Get column width by key
  getColumnWidth(columnKey: string): string | undefined {
    const column = this.columnConfig.find(col => col.key === columnKey);
    return column?.width;
  }

  // Get column value from data object by key
  getColumnValue(element: any, columnKey: string): any {
    return element[columnKey];
  }

  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredData = [...this.dataSource];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase();
    this.filteredData = this.dataSource.filter(item =>
      item.facilityId.toString().includes(searchLower) ||
      item.facilityName.toLowerCase().includes(searchLower) ||
      item.location.toLowerCase().includes(searchLower) ||
      item.industrySector.toLowerCase().includes(searchLower) ||
      item.facilityType.toLowerCase().includes(searchLower) ||
      item.installationType.toLowerCase().includes(searchLower) ||
      item.operatingPhilosophy.toLowerCase().includes(searchLower) ||
      item.regulatoryRequirements.toLowerCase().includes(searchLower) ||
      item.ambientConditions?.toLowerCase().includes(searchLower)
    );
  }

  onEnterKey() {
    this.onSearch();
  }

  onEdit(element: FacilityDisplayData) {
    const facilityDTO = this.facilityService.displayDataToDTO(element);
    const dialogRef = this.dialog.open(FacilityEditDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      data: { facility: facilityDTO },
      panelClass: 'facility-edit-dialog-panel',
      disableClose: true, // Prevent closing while editing
      autoFocus: false,
      restoreFocus: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        this.performUpdate(element.facilityId, result.data);
      }
    });
  }

  private performUpdate(facilityId: number, updatedData: any) {
    this.loading = true;
    // Convert display data back to DTO format if needed
    const updatePayload = {
      ...updatedData,
      industrySector: updatedData.industrySectorId || updatedData.industrySector,
      facilityType: updatedData.facilityTypeId || updatedData.facilityType,
      installationType: updatedData.installationTypeId || updatedData.installationType
    };
    
    this.facilityService.updateFacility(facilityId, updatePayload).subscribe({
      next: (updatedFacility) => {
        this.notificationService.showSuccess(`Facility "${updatedFacility.facilityName}" updated successfully`);
        this.loadFacilities(); // Reload the list to show updated data
      },
      error: (error) => {
        console.error('Error updating facility:', error);
        this.notificationService.showError('Failed to update facility. Please try again.');
        this.loading = false;
      }
    });
  }

  onDelete(element: FacilityDisplayData) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Facility',
        message: `Are you sure you want to delete the facility "${element.facilityName}"? This action cannot be undone.`,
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

  private performDelete(element: FacilityDisplayData) {
    this.loading = true;
    this.facilityService.deleteFacility(element.facilityId).subscribe({
      next: () => {
        this.snackBar.open(`Facility "${element.facilityName}" deleted successfully`, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        this.loadFacilities(); // Reload the list
      },
      error: (error) => {
        console.error('Error deleting facility:', error);
        this.snackBar.open(`Failed to delete facility "${element.facilityName}". Please try again.`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  onView(element: FacilityDisplayData) {
    const dialogRef = this.dialog.open(FacilityDetailsDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '85vh',
      height: 'auto',
      data: { facility: element },
      panelClass: 'facility-details-dialog-panel',
      autoFocus: false,
      restoreFocus: true
    });

    // Optional: Handle dialog result if needed
    dialogRef.afterClosed().subscribe(result => {
      // Dialog closed - no action needed for view operation
      console.log('Facility details dialog closed');
    });
  }

  onRefresh() {
    // Clear all caches to ensure fresh data
    this.facilityService.clearDropdownCache();
    this.viewSettingService.clearAllViewConfigCache();
    
    // Show user feedback
    this.notificationService.showInfo('Refreshing all data...');
    
    // Reload facilities and preload fresh data
    this.loadFacilities();
    this.preloadDropdownData();
    this.preloadViewConfigurations();
  }

  // Check if user can create facilities (has CREATE or WRITE permission)
  canCreate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'FACILITY', 'C') ||
           this.permissionService.hasActionPermission('AM', 'FACILITY', 'W');
  }

  canInitiatePreInspection(): boolean {
    return this.permissionService.hasActionPermission('RA', 'PREINSPECTION', 'C') ||
           this.permissionService.hasActionPermission('RA', 'PREINSPECTION', 'W');
  }


  // Check if user can update facilities (has UPDATE or WRITE permission)
  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('AM', 'FACILITY', 'U') ||
           this.permissionService.hasActionPermission('AM', 'FACILITY', 'W');
  }

  // Check if user can delete facilities (has DELETE or WRITE permission)
  canDelete(): boolean {
    return this.permissionService.hasActionPermission('AM', 'FACILITY', 'D') ||
           this.permissionService.hasActionPermission('AM', 'FACILITY', 'W');
  }

  onAdd() {
    const dialogRef = this.dialog.open(FacilityCreateDialogComponent, {
      width: 'auto',
      maxWidth: '90vw',
      minWidth: '400px',
      maxHeight: '90vh',
      height: 'auto',
      panelClass: 'facility-create-dialog-panel',
      autoFocus: false,
      restoreFocus: true,
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'submit') {
        // User submitted the form
        this.performCreate(result.data);
      }
    });
  }

  onInitiatePreInspection(element: FacilityDisplayData) {
    // Pass selected facility name as query parameter if available
    if (element) {
      this.router.navigate(['/risk/pre-inspection'], { 
        queryParams: { facilityName: `${element.facilityName}` } 
      });
    } else {
      this.router.navigate(['/risk/pre-inspection']);
    }
  }

  onInitiatePreInspection2() {
    // Pass selected facility name as query parameter if available
    if (this.selectedFacility) {
      this.router.navigate(['/risk/pre-inspection'], { 
        queryParams: { facilityName: `${this.selectedFacility.facilityName}` } 
      });
    } else {
      this.router.navigate(['/risk/pre-inspection']);
    }
  }

  private performCreate(facilityData: any) {
    this.loading = true;
    this.facilityService.createFacility(facilityData).subscribe({
      next: (newFacility) => {
        this.notificationService.showSuccess(`Facility "${newFacility.facilityName}" created successfully`);
        this.loadFacilities(); // Reload the list to include the new facility
      },
      error: (error) => {
        console.error('Error creating facility:', error);
        this.snackBar.open(`Failed to create facility "${facilityData?.facilityName || 'Unknown'}". Please try again.`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  onSelect(element: FacilityDisplayData) {
    console.log('Selected facility:', element);
    
    // Check if this facility is already selected
    if (this.isSelected(element)) {
      // Deselect the facility using unified service
      this.hierarchySelection.clearFacility();
      
      this.snackBar.open(`Facility "${element.facilityName}" deselected`, 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
    } else {
      // Select the facility using unified service (automatically clears dependent selections)
      this.hierarchySelection.selectFacility(element);
      
      this.notificationService.showSuccess(`Facility "${element.facilityName}" selected successfully`);
    }
  }

  isSelected(facility: FacilityDisplayData): boolean {
    return this.selectedFacility?.facilityId === facility.facilityId;
  }

  onProcessUnits(element: FacilityDisplayData) {
    console.log('Navigating to process systems for facility:', element);
    
    // First select the facility to provide context using unified service
    this.hierarchySelection.selectFacility(element);
    
    // Navigate to process systems page - same behavior as clicking left menu
    // This will trigger menu highlighting and breadcrumb updates automatically
    this.router.navigate(['/asset-home/process-unit']);
    
    // Show a snackbar message
    this.snackBar.open(`Viewing process systems for facility "${element.facilityName}"`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
  }

  onUpload() {
    // Trigger the hidden file input
    this.fileInput.nativeElement.click();
  }

  async onDownloadTemplate() {
    try {
      // Show loading message
      this.snackBar.open('Generating Excel template...', 'Close', {
        duration: 2000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
      const blob = await this.excelExportService.exportAll();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facility-template-${new Date().toISOString().split('T')[0]}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      // Show success message
      this.snackBar.open('Excel template downloaded successfully', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });

    } catch (error) {
      console.error('Error generating Excel template:', error);
      this.snackBar.open('Error generating Excel template. Please try again.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!this.isValidExcelFile(file)) {
        this.snackBar.open('Please select a valid Excel file (.xlsx or .xls)', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        // Reset the input
        input.value = '';
        return;
      }

      // Validate file size (e.g., max 10MB)
      const maxSizeInMB = 10;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        this.snackBar.open(`File size must be less than ${maxSizeInMB}MB`, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        // Reset the input
        input.value = '';
        return;
      }

      // Proceed with upload
      this.performUpload(file);
    }
  }

  private isValidExcelFile(file: File): boolean {
    const validExtensions = ['.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    return validExtensions.some(ext => fileName.endsWith(ext));
  }

  private async performUpload(file: File) {
    this.uploading = true;
    
    this.snackBar.open(`Importing ${file.name}...`, 'Close', {
      duration: 2000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });

    try {
      //Upload using excel import service
      //const result = await this.excelImportService.importFacilitiesFromExcel(file);
      
      //upload using facility service based on REST API
      const result = await lastValueFrom(this.facilityService.uploadFacilities(file));
      
      this.uploading = false;
      
      // Reset the file input
      this.fileInput.nativeElement.value = '';
      
      // Check if response is JobHistoryDTO (async) or UploadResponseDTO (sync)
      if (result && result.id && result.status) {
        // Async response - job has been queued
        this.snackBar.open(
          `Upload job submitted successfully. Job ID: ${result.id}. Check Activity Tracking for progress.`,
          'Close',
          { duration: 8000, panelClass: ['success-snackbar'] }
        );
      } else {
        // Sync response (legacy) - show results dialog
        this.showImportResults(result);
      }
      
      // Clear caches in case upload contained new reference data or view settings
      this.facilityService.clearDropdownCache();
      this.viewSettingService.clearAllViewConfigCache();
      
      // Refresh the facilities list and reload caches
      await this.loadFacilities();
      this.preloadDropdownData();
      this.preloadViewConfigurations();
      
    } catch (error) {
      this.uploading = false;
      console.error('Import error:', error);
      
      // Reset the file input
      this.fileInput.nativeElement.value = '';
      
      this.snackBar.open(
        `Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 
        'Close', 
        {
          duration: 10000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        }
      );
    }
  }

 

  // Import functionality methods
  onImportClick() {
    this.fileInput.nativeElement.click();
  }

  private showImportResults(result: UploadResponseDTO) {
    const dialogRef = this.dialog.open(UploadResultsDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      disableClose: false,
      data: result
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('Import results dialog closed');
    });
  }

  private preloadDropdownData(): void {
    // Preload dropdown data to warm up cache for create/edit dialogs
    // This ensures the first dialog open is fast
    this.facilityService.getAllIndustrySectors().subscribe();
    this.facilityService.getAllInstallationTypes().subscribe();
    this.facilityService.getAllFacilityTypes().subscribe();
  }

  private preloadViewConfigurations(): void {
    // Preload view configurations for common views to improve performance
    const commonViews = ['facility', 'processunit', 'equipment', 'corrosionloop', 'part'];
    const userId = this.currentUser?.id || null;
    this.viewSettingService.preloadViewConfigs(commonViews, userId);
  }
  
}
