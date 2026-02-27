/**
 * Risk Table 2 - Paginated with Hierarchical Filters
 * 
 * Change History
 * ==============
 * 02 Jan, 2026: Created
 */
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';

import { RiskTableElement, RiskMgmtService } from '../../services/riskmgmt.service';

@Component({
  selector: 'risk-table2',
  templateUrl: './risk-table.component.html',
  styleUrls: ['./risk-table.component.scss'],
  imports: [
    CommonModule, 
    MatTableModule, 
    MatButtonModule, 
    MatIconModule, 
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatMenuModule,
    MatCheckboxModule,
    MatDividerModule,
    FormsModule
  ]
})
export class RiskTableComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // All available columns
  allColumns = [
    { key: 'facilityName', label: 'Facility', visible: true },
    { key: 'systemProcessUnit', label: 'Process Unit', visible: true },
    { key: 'corrosionCircuit', label: 'Circuit/Equipment', visible: true },
    { key: 'assetTagId', label: 'Asset Tag', visible: true },
    { key: 'partName', label: 'Part Name', visible: true },
    { key: 'currentPof', label: 'Current PoF', visible: true },
    { key: 'currentPofCategory', label: 'PoF Category', visible: true },
    { key: 'currentRiskCategoryEconomic', label: 'Risk (Economic)', visible: true },
    { key: 'currentRiskCategorySafety', label: 'Risk (Safety)', visible: true },
    { key: 'cofEconomic', label: 'CoF Economic', visible: false },
    { key: 'cofSafety', label: 'CoF Safety', visible: false },
    { key: 'cofEnvironment', label: 'CoF Environment', visible: false },
    { key: 'inspectionPlanRecommended', label: 'Inspection Plan', visible: false },
    { key: 'otherMitigationRecommended', label: 'Other Mitigation', visible: false },
    { key: 'primaryDamageMechanism', label: 'Primary Damage', visible: false },
    { key: 'maxCurrentPofGroup', label: 'Max Current PoF', visible: false },
    { key: 'avgRateMean', label: 'Avg Rate Mean', visible: false },
    { key: 'assessmentDate', label: 'Assessment Date', visible: false },
    { key: 'nextReassessmentDate', label: 'Next Assessment', visible: false },
    { key: 'assessmentStatus', label: 'Status', visible: false }
  ];

  displayedColumns: string[] = [];

  dataSource = new MatTableDataSource<RiskTableElement>([]);
  loading = false;

  // Dropdown options extracted from data
  facilityOptions: string[] = [];
  processUnitOptions: string[] = [];
  circuitOrEquipmentOptions: string[] = [];
  assetOptions: string[] = [];

  // Selected filter values
  selectedFacility: string = '';
  selectedProcessUnit: string = '';
  selectedCircuitOrEquipment: string = '';
  selectedAsset: string = '';
  searchText: string = '';

  // Row selection for details view
  selectedRow: RiskTableElement | null = null;
  showDetails: boolean = false;

  // Store original data
  private allData: RiskTableElement[] = [];

  constructor(
    private riskMgmtService: RiskMgmtService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.updateDisplayedColumns();
    this.fetchData();
  }

  ngAfterViewInit() {
    // Set paginator after view init
    setTimeout(() => {
      this.dataSource.paginator = this.paginator;
    });
  }

  fetchData(): void {
    this.loading = true;

    this.riskMgmtService.getRiskData().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.allData = data;
          this.extractDropdownOptions();
          this.loading = false;
          
          // Set data after a short delay to ensure paginator is ready
          setTimeout(() => {
            this.dataSource.data = data;
            if (this.paginator) {
              this.dataSource.paginator = this.paginator;
            }
          });
        }
      },
      error: (err) => {
        console.error('Failed to fetch risk data:', err);
        this.loading = false;
        this.snackBar.open('Error loading risk table data.', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
      }
    });
  }

  extractDropdownOptions(): void {
    // Extract unique values from data for each dropdown
    this.facilityOptions = [...new Set(this.allData.map(item => item['facilityName']).filter(Boolean))].sort();
    this.processUnitOptions = [...new Set(this.allData.map(item => item.systemProcessUnit).filter(Boolean))].sort();
    this.circuitOrEquipmentOptions = [...new Set(this.allData.map(item => item.corrosionCircuit).filter(Boolean))].sort();
    this.assetOptions = [...new Set(this.allData.map(item => item.assetTagId).filter(Boolean))].sort();
  }

  // Cascading filter methods
  onFacilityChange(): void {
    // Reset dependent filters
    this.selectedProcessUnit = '';
    this.selectedCircuitOrEquipment = '';
    this.selectedAsset = '';
    
    // Update available options for dependent dropdowns
    this.updateCascadingOptions();
    this.applyFilters();
  }

  onProcessUnitChange(): void {
    // Reset dependent filters
    this.selectedCircuitOrEquipment = '';
    this.selectedAsset = '';
    
    // Update available options for dependent dropdowns
    this.updateCascadingOptions();
    this.applyFilters();
  }

  onCircuitOrEquipmentChange(): void {
    // Reset dependent filter
    this.selectedAsset = '';
    
    // Update available options for dependent dropdown
    this.updateCascadingOptions();
    this.applyFilters();
  }

  onAssetChange(): void {
    this.applyFilters();
  }

  updateCascadingOptions(): void {
    let filteredData = this.allData;

    // Filter data based on selected facility
    if (this.selectedFacility) {
      filteredData = filteredData.filter(item => item['facilityName'] === this.selectedFacility);
    }

    // Update process unit options based on filtered data
    this.processUnitOptions = [...new Set(filteredData.map(item => item.systemProcessUnit).filter(Boolean))].sort();

    // Filter further by process unit
    if (this.selectedProcessUnit) {
      filteredData = filteredData.filter(item => item.systemProcessUnit === this.selectedProcessUnit);
    }

    // Update circuit/equipment options based on filtered data
    this.circuitOrEquipmentOptions = [...new Set(filteredData.map(item => item.corrosionCircuit).filter(Boolean))].sort();

    // Filter further by circuit/equipment
    if (this.selectedCircuitOrEquipment) {
      filteredData = filteredData.filter(item => item.corrosionCircuit === this.selectedCircuitOrEquipment);
    }

    // Update asset options based on filtered data
    this.assetOptions = [...new Set(filteredData.map(item => item.assetTagId).filter(Boolean))].sort();
  }

  getFilteredProcessUnits(): string[] {
    if (!this.selectedFacility) {
      return [];
    }
    return this.processUnitOptions;
  }

  getFilteredCircuitOrEquipments(): string[] {
    if (!this.selectedProcessUnit) {
      return [];
    }
    return this.circuitOrEquipmentOptions;
  }

  getFilteredAssets(): string[] {
    if (!this.selectedCircuitOrEquipment) {
      return [];
    }
    return this.assetOptions;
  }

  applyFilters(): void {
    let filteredData = this.allData;

    if (this.selectedFacility) {
      filteredData = filteredData.filter(item => item['facilityName'] === this.selectedFacility);
    }

    if (this.selectedProcessUnit) {
      filteredData = filteredData.filter(item => item.systemProcessUnit === this.selectedProcessUnit);
    }

    if (this.selectedCircuitOrEquipment) {
      filteredData = filteredData.filter(item => item.corrosionCircuit === this.selectedCircuitOrEquipment);
    }

    if (this.selectedAsset) {
      filteredData = filteredData.filter(item => item.assetTagId === this.selectedAsset);
    }

    // Apply search text filter
    if (this.searchText) {
      const searchLower = this.searchText.toLowerCase();
      filteredData = filteredData.filter(item => 
        (item['facilityName'] && item['facilityName'].toLowerCase().includes(searchLower)) ||
        (item.systemProcessUnit && item.systemProcessUnit.toLowerCase().includes(searchLower)) ||
        (item.corrosionCircuit && item.corrosionCircuit.toLowerCase().includes(searchLower)) ||
        (item.assetTagId && item.assetTagId.toLowerCase().includes(searchLower)) ||
        (item['partName'] && item['partName'].toLowerCase().includes(searchLower))
      );
    }

    this.dataSource.data = filteredData;
    
    // Reset paginator to first page after filtering
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.selectedFacility = '';
    this.selectedProcessUnit = '';
    this.selectedCircuitOrEquipment = '';
    this.selectedAsset = '';
    this.searchText = '';
    
    // Reset all options to original
    this.extractDropdownOptions();
    this.dataSource.data = this.allData;
    
    // Reset paginator to first page
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  getColumnTitle(colName: string): string {
    const titleMap: { [key: string]: string } = {
      'facilityName': 'Facility',
      'systemProcessUnit': 'Process Unit',
      'corrosionCircuit': 'Circuit/Equipment',
      'assetTagId': 'Asset Tag',
      'partName': 'Part Name',
      'currentPof': 'Current PoF',
      'currentPofCategory': 'PoF Category',
      'currentRiskCategoryEconomic': 'Economic Risk',
      'currentRiskCategorySafety': 'Safety Risk'
    };
    return titleMap[colName] || colName.replace(/([A-Z])/g, ' $1').trim();
  }

  exportToExcel(): void {
    const filteredData = this.dataSource.data;
    
    if (filteredData.length === 0) {
      this.snackBar.open('No data to export', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      return;
    }

    // Create CSV content with all columns
    const headers = Object.keys(filteredData[0]).join(',');
    const rows = filteredData.map(row => {
      return Object.values(row).map(value => {
        // Handle values that might contain commas or quotes
        const stringValue = value !== null && value !== undefined ? String(value) : '';
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(',');
    });
    
    const csv = [headers, ...rows].join('\n');
    
    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().slice(0, 10);
    link.setAttribute('href', url);
    link.setAttribute('download', `risk_table_export_${timestamp}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    this.snackBar.open(`Exported ${filteredData.length} records`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });
  }

  onRowClick(row: RiskTableElement, event: Event): void {
    event.stopPropagation();
    this.selectedRow = row;
    this.showDetails = true;
  }

  onDetailsClick(event: Event): void {
    // Prevent closing when clicking inside the details panel
    event.stopPropagation();
  }

  closeDetails(): void {
    this.showDetails = false;
    this.selectedRow = null;
  }

  getDetailFields(): { key: string, label: string, value: any }[] {
    if (!this.selectedRow) return [];
    
    // Use allColumns configuration to show all fields
    return this.allColumns.map(col => ({
      key: col.key,
      label: col.label,
      value: this.selectedRow![col.key] !== null && this.selectedRow![col.key] !== undefined 
        ? this.selectedRow![col.key] 
        : '-'
    }));
  }

  updateDisplayedColumns(): void {
    this.displayedColumns = this.allColumns
      .filter(col => col.visible)
      .map(col => col.key);
  }

  toggleColumn(column: any): void {
    // checkbox already toggled by ngModel, just update displayed columns
    this.updateDisplayedColumns();
  }

  selectAllColumns(): void {
    this.allColumns.forEach(col => col.visible = true);
    this.updateDisplayedColumns();
  }

  deselectAllColumns(): void {
    this.allColumns.forEach(col => col.visible = false);
    this.updateDisplayedColumns();
  }
}
