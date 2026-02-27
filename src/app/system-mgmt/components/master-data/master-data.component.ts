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
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { MasterDataService, MasterDataRecord, TableColumn, MasterTableConfig } from '../../services/master-data.service';
import { PermissionService } from '../../../auth/services/permission.service';
import { MasterDataViewDialogComponent } from './dialogs/master-data-view-dialog.component';
import { MasterDataEditDialogComponent } from './dialogs/master-data-edit-dialog.component';
import { ImportResultsDialogComponent, ImportResultsData, TableImportResult } from './dialogs/import-results-dialog.component';

interface MasterDataType {
  id: string;
  name: string;
  description: string;
}

@Component({
  selector: 'app-master-data',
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
    MatSelectModule,
    FormsModule,
    HttpClientModule
  ],
  templateUrl: './master-data.component.html',
  styleUrls: ['./master-data.component.scss']
})
export class MasterDataComponent implements OnInit, OnDestroy {
  searchTerm = '';
  loading = false;
  importing = false;
  selectedDataType = 'md_circuit_or_equipment_type'; // Default to first option alphabetically
  
  // Available master data types - populated from service
  masterDataTypes: MasterDataType[] = [];
  
  // Current table configuration
  currentTableConfig: MasterTableConfig | null = null;
  
  // Dynamic columns based on selected table
  displayedColumns: string[] = [];
  
  // Data from API
  dataSource: MasterDataRecord[] = [];
  filteredData: MasterDataRecord[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
    private masterDataService: MasterDataService,
    private permissionService: PermissionService
  ) {}

  canCreate(): boolean {
    return this.permissionService.hasActionPermission('SM', 'MASTER_DATA', 'CREATE');
  }

  canUpdate(): boolean {
    return this.permissionService.hasActionPermission('SM', 'MASTER_DATA', 'UPDATE');
  }

  canDelete(): boolean {
    return this.permissionService.hasActionPermission('SM', 'MASTER_DATA', 'DELETE');
  }

  ngOnInit() {
    this.initializeMasterDataTypes();
    this.loadMasterData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeMasterDataTypes() {
    const tableConfigs = this.masterDataService.getAllTableConfigs();
    this.masterDataTypes = Object.keys(tableConfigs)
      .map(key => ({
        id: key,
        name: tableConfigs[key].displayName,
        description: tableConfigs[key].displayName
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    
    // Set default to first sorted option
    if (this.masterDataTypes.length > 0) {
      this.selectedDataType = this.masterDataTypes[0].id;
    }
  }

  loadMasterData() {
    if (!this.selectedDataType) return;
    
    this.loading = true;
    this.currentTableConfig = this.masterDataService.getTableConfig(this.selectedDataType);
    
    if (!this.currentTableConfig) {
      this.loading = false;
      this.showErrorMessage('Table configuration not found');
      return;
    }

    // Set up columns for the selected table
    this.displayedColumns = [
      ...this.currentTableConfig.columns.map(col => col.key),
      'actions'
    ];

    // Load all data without search parameter (client-side filtering)
    this.masterDataService.getTableData(this.selectedDataType)
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          console.error('Error loading master data:', error);
          this.showErrorMessage('Failed to load master data');
          return of([]);
        })
      )
      .subscribe(data => {
        this.dataSource = data;
        this.applyFilters(); // Apply client-side filtering
        this.loading = false;
      });
  }

  onSearch() {
    this.applyFilters();
  }

  onDataTypeChange() {
    // Clear search when changing data type
    this.searchTerm = '';
    this.loadMasterData();
  }

  applyFilters() {
    let filteredData = [...this.dataSource];
    
    // Apply search filter if search term exists
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filteredData = filteredData.filter(item => {
        // Check if any filterable column contains the search term
        if (this.currentTableConfig) {
          return this.currentTableConfig.columns
            .filter(col => col.filterable !== false) // Only search filterable columns
            .some(col => {
              const value = item[col.key];
              if (value === null || value === undefined) return false;
              return String(value).toLowerCase().includes(searchLower);
            });
        }
        return false;
      });
    }
    
    this.filteredData = filteredData;
  }

  openCreateDialog() {
    if (!this.currentTableConfig) {
      this.showErrorMessage('Please select a master table first');
      return;
    }

    console.log('Opening create dialog for table:', this.selectedDataType);

    const dialogRef = this.dialog.open(MasterDataEditDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      disableClose: false,
      data: {
        record: null,
        tableConfig: this.currentTableConfig,
        isCreate: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Create dialog closed with result:', result);
      if (result && (result.action === 'save' || result.action === 'submit')) {
        console.log('Creating new record with data:', result.data);
        this.saveRecord(result.data, true);
      }
    });
  }

  private saveRecord(data: any, isCreate: boolean, recordId?: number | string) {
    if (!this.selectedDataType) return;

    console.log('Saving record:', { data, isCreate, recordId, selectedDataType: this.selectedDataType });
    this.loading = true;

    if (isCreate) {
      this.masterDataService.createRecord(this.selectedDataType, data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('Create successful:', response);
            this.showInfoMessage('Record created successfully');
            this.loadMasterData();
            this.loading = false;
          },
          error: (error) => {
            console.error('Error creating record:', error);
            this.showErrorMessage('Failed to create record: ' + (error.error?.message || error.message));
            this.loading = false;
          }
        });
    } else if (recordId) {
      this.masterDataService.updateRecord(this.selectedDataType, recordId, data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('Update successful:', response);
            this.showInfoMessage('Record updated successfully');
            this.loadMasterData();
            this.loading = false;
          },
          error: (error) => {
            console.error('Error updating record:', error);
            this.showErrorMessage('Failed to update record: ' + (error.error?.message || error.message));
            this.loading = false;
          }
        });
    }
  }

  openImportDialog() {
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.style.display = 'none';
    
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.processImportFile(file);
      }
    };
    
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  }

  private async processImportFile(file: File) {
    this.importing = true;
    
    try {
      this.showInfoMessage('Processing import file... This may take a moment');
      
      // Import XLSX library dynamically
      const XLSX = await import('xlsx');
      
      // Read the file
      const arrayBuffer = await this.readFileAsArrayBuffer(file);
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      // Get all table configurations for matching
      const allTableConfigs = this.masterDataService.getAllTableConfigs();
      
      let totalProcessed = 0;
      let totalCreated = 0;
      let totalUpdated = 0;
      let allErrors: string[] = [];
      const tableResults: TableImportResult[] = [];
      
      // Process each sheet in the workbook
      for (const sheetName of workbook.SheetNames) {
        try {
          const worksheet = workbook.Sheets[sheetName];
          const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
          
          if (sheetData.length < 2) {
            console.warn(`Sheet '${sheetName}' has no data rows, skipping`);
            continue;
          }
          
          // Find matching table configuration
          const tableConfig = this.findTableConfigBySheetName(sheetName, allTableConfigs);
          
          if (!tableConfig) {
            const errorMsg = `No matching table found for sheet: ${sheetName}`;
            allErrors.push(errorMsg);
            tableResults.push({
              tableName: sheetName,
              processed: 0,
              created: 0,
              updated: 0,
              errors: [errorMsg]
            });
            continue;
          }
          
          // Process the sheet data
          const result = await this.processSheetData(tableConfig, sheetData);
          totalProcessed += result.processed;
          totalCreated += result.created;
          totalUpdated += result.updated;
          allErrors.push(...result.errors);
          
          // Add table result
          tableResults.push({
            tableName: tableConfig.config.displayName,
            processed: result.processed,
            created: result.created,
            updated: result.updated,
            errors: result.errors
          });
          
        } catch (error) {
          console.error(`Error processing sheet ${sheetName}:`, error);
          const errorMsg = `Failed to process sheet '${sheetName}': ${error}`;
          allErrors.push(errorMsg);
          
          tableResults.push({
            tableName: sheetName,
            processed: 0,
            created: 0,
            updated: 0,
            errors: [errorMsg]
          });
        }
      }
      
      // Show results in dialog
      this.showImportResultsDialog(totalProcessed, totalCreated, totalUpdated, allErrors, tableResults);
      
      // Refresh current data if we're viewing one of the imported tables
      if (totalCreated > 0 || totalUpdated > 0) {
        this.loadMasterData();
      }
      
    } catch (error) {
      console.error('Import failed:', error);
      this.showErrorMessage('Failed to process import file. Please check the file format.');
    } finally {
      this.importing = false;
    }
  }

  private readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as ArrayBuffer);
      reader.onerror = (e) => reject(e);
      reader.readAsArrayBuffer(file);
    });
  }

  private findTableConfigBySheetName(sheetName: string, allTableConfigs: { [key: string]: MasterTableConfig }): { tableId: string; config: MasterTableConfig } | null {
    // Try exact match first
    for (const [tableId, config] of Object.entries(allTableConfigs)) {
      if (config.displayName === sheetName) {
        return { tableId, config };
      }
    }
    
    // Try case-insensitive match
    const sheetNameLower = sheetName.toLowerCase();
    for (const [tableId, config] of Object.entries(allTableConfigs)) {
      if (config.displayName.toLowerCase() === sheetNameLower) {
        return { tableId, config };
      }
    }
    
    // Try partial match (for truncated sheet names)
    for (const [tableId, config] of Object.entries(allTableConfigs)) {
      const displayName = config.displayName.toLowerCase();
      if (displayName.startsWith(sheetNameLower) || sheetNameLower.startsWith(displayName.substring(0, 15))) {
        return { tableId, config };
      }
    }
    
    return null;
  }

  private async processSheetData(tableInfo: { tableId: string; config: MasterTableConfig }, sheetData: any[][]): Promise<{ processed: number; created: number; updated: number; errors: string[] }> {
    const headers = sheetData[0] as string[];
    const dataRows = sheetData.slice(1);
    
    let processed = 0;
    let created = 0;
    let updated = 0;
    const errors: string[] = [];
    
    // Map headers to column keys
    const columnMapping = this.mapHeadersToColumns(headers, tableInfo.config);
    
    for (let rowIndex = 0; rowIndex < dataRows.length; rowIndex++) {
      const row = dataRows[rowIndex];
      
      // Skip empty rows
      if (!row || row.every(cell => !cell && cell !== 0)) {
        continue;
      }
      
      try {
        // Convert row to record object
        const record = this.convertRowToRecord(row, columnMapping, tableInfo.config);
        
        if (Object.keys(record).length === 0) {
          continue; // Skip rows with no valid data
        }
        
        // Check if record has ID for update vs create
        const hasId = record.id && record.id !== '' && !isNaN(Number(record.id));
        
        if (hasId) {
          // Update existing record
          await this.masterDataService.updateRecord(tableInfo.tableId, Number(record.id), record).toPromise();
          updated++;
        } else {
          // Create new record (remove id field to let DB auto-generate)
          delete record.id;
          await this.masterDataService.createRecord(tableInfo.tableId, record).toPromise();
          created++;
        }
        
        processed++;
        
      } catch (error) {
        const errorMsg = `Row ${rowIndex + 2} in ${tableInfo.config.displayName}: ${error}`;
        errors.push(errorMsg);
        console.error(errorMsg, error);
      }
    }
    
    return { processed, created, updated, errors };
  }

  private mapHeadersToColumns(headers: string[], tableConfig: MasterTableConfig): { [headerIndex: number]: string } {
    const mapping: { [headerIndex: number]: string } = {};
    
    headers.forEach((header, index) => {
      if (!header) return;
      
      const headerLower = header.toString().toLowerCase().trim();
      
      // Find matching column by label (exact match)
      let matchedColumn = tableConfig.columns.find(col => 
        col.label.toLowerCase() === headerLower
      );
      
      // If no exact match, try partial match
      if (!matchedColumn) {
        matchedColumn = tableConfig.columns.find(col => {
          const labelLower = col.label.toLowerCase();
          return labelLower.includes(headerLower) || headerLower.includes(labelLower);
        });
      }
      
      // If still no match, try matching by key name
      if (!matchedColumn) {
        matchedColumn = tableConfig.columns.find(col => 
          col.key.toLowerCase() === headerLower.replace(/\s+/g, '')
        );
      }
      
      if (matchedColumn) {
        mapping[index] = matchedColumn.key;
      }
    });
    
    return mapping;
  }

  private convertRowToRecord(row: any[], columnMapping: { [headerIndex: number]: string }, tableConfig: MasterTableConfig): any {
    const record: any = {};
    
    for (const [columnIndex, columnKey] of Object.entries(columnMapping)) {
      const cellValue = row[parseInt(columnIndex)];
      
      if (cellValue === undefined || cellValue === null || cellValue === '') {
        continue;
      }
      
      const column = tableConfig.columns.find(col => col.key === columnKey);
      if (!column) continue;
      
      // Convert value based on column type
      try {
        switch (column.type) {
          case 'boolean':
            record[columnKey] = this.convertToBoolean(cellValue);
            break;
          case 'number':
            const numValue = Number(cellValue);
            if (!isNaN(numValue)) {
              record[columnKey] = numValue;
            }
            break;
          case 'date':
            const dateValue = this.convertToDate(cellValue);
            if (dateValue) {
              record[columnKey] = dateValue;
            }
            break;
          default:
            record[columnKey] = String(cellValue).trim();
            break;
        }
      } catch (error) {
        console.warn(`Failed to convert value '${cellValue}' for column '${columnKey}':`, error);
      }
    }
    
    return record;
  }

  private convertToBoolean(value: any): boolean {
    if (typeof value === 'boolean') return value;
    const stringValue = String(value).toLowerCase().trim();
    return ['true', '1', 'yes', 'y', 'active', 'enabled', 'on'].includes(stringValue);
  }

  private convertToDate(value: any): string | null {
    if (!value) return null;
    
    try {
      let date: Date;
      
      if (typeof value === 'number') {
        // Excel serial date
        date = new Date((value - 25569) * 86400 * 1000);
      } else {
        date = new Date(value);
      }
      
      if (isNaN(date.getTime())) {
        return null;
      }
      
      return date.toISOString().split('T')[0]; // Return YYYY-MM-DD format
    } catch (error) {
      return null;
    }
  }

  private showImportResultsDialog(totalProcessed: number, created: number, updated: number, errors: string[], tableResults: TableImportResult[]) {
    const dialogData: ImportResultsData = {
      totalProcessed,
      created,
      updated,
      errors,
      tableResults
    };

    this.dialog.open(ImportResultsDialogComponent, {
      width: '750px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: false,
      restoreFocus: false,
      data: dialogData
    });
  }

  async downloadImportTemplate() {
    try {
      this.showInfoMessage('Generating import template...');
      
      // Import XLSX library dynamically
      const XLSX = await import('xlsx');
      
      // Get all table configurations
      const allTableConfigs = this.masterDataService.getAllTableConfigs();
      
      // Create a new workbook
      const workbook = XLSX.utils.book_new();
      
      // Create a sheet for each table with headers and sample data
      for (const [tableId, tableConfig] of Object.entries(allTableConfigs)) {
        // Create template data with headers and sample row
        const templateData: any[][] = [];
        
        // Header row
        const headers = tableConfig.columns.map(col => col.label);
        templateData.push(headers);
        
        // Sample data row with examples
        const sampleRow = tableConfig.columns.map(col => {
          switch (col.type) {
            case 'number':
              return col.key === 'id' ? '1' : '100';
            case 'boolean':
              return 'true';
            case 'date':
              return '2025-01-01';
            default:
              return col.key === 'id' ? '1' : `Sample ${col.label}`;
          }
        });
        templateData.push(sampleRow);
        
        // Add instruction row
        const instructionRow = tableConfig.columns.map(col => {
          switch (col.type) {
            case 'number':
              return col.key === 'id' ? 'Optional: Leave blank for auto-generation' : 'Enter number';
            case 'boolean':
              return 'true/false, 1/0, yes/no, active/inactive';
            case 'date':
              return 'YYYY-MM-DD format';
            default:
              return col.key === 'id' ? 'Optional: Leave blank for auto-generation' : 'Enter text';
          }
        });
        templateData.push(instructionRow);
        
        // Create worksheet
        const worksheet = XLSX.utils.aoa_to_sheet(templateData);
        
        // Set column widths
        const colWidths = headers.map(header => ({ wch: Math.max(header.length, 20) }));
        worksheet['!cols'] = colWidths;
        
        // Clean sheet name for Excel compatibility
        let sheetName = tableConfig.displayName
          .replace(/[\\/*?:\\[\\]]/g, '')
          .substring(0, 31);
          
        // Ensure unique sheet name
        let counter = 1;
        let originalSheetName = sheetName;
        while (workbook.SheetNames.includes(sheetName)) {
          sheetName = `${originalSheetName.substring(0, 28)}_${counter}`;
          counter++;
        }
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      }
      
      // Generate filename
      const filename = `MasterData_ImportTemplate_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      // Download the file
      XLSX.writeFile(workbook, filename);
      
      this.showInfoMessage(`Import template downloaded: ${filename}`);
      
    } catch (error) {
      console.error('Template generation failed:', error);
      this.showErrorMessage('Failed to generate import template');
    }
  }

  async exportData() {
    this.loading = true;
    
    try {
      this.showInfoMessage('Preparing export... This may take a moment');
      
      // Get all table configurations
      const allTableConfigs = this.masterDataService.getAllTableConfigs();
      const tableIds = Object.keys(allTableConfigs);
      
      // Import XLSX library dynamically
      const XLSX = await import('xlsx');
      
      // Create a new workbook
      const workbook = XLSX.utils.book_new();
      
      // Counter for successful exports
      let exportedTables = 0;
      
      // Process each table
      for (const tableId of tableIds) {
        try {
          const tableConfig = allTableConfigs[tableId];
          
          // Fetch data for this table
          const tableData = await this.masterDataService.getTableData(tableId).toPromise();
          
          if (tableData && tableData.length > 0) {
            // Prepare worksheet data
            const worksheetData = this.prepareWorksheetData(tableConfig, tableData);
            
            // Create worksheet
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
            
            // Add auto-width to columns
            const colWidths = this.calculateColumnWidths(worksheetData);
            worksheet['!cols'] = colWidths;
            
            // Clean sheet name (Excel has restrictions)
            let sheetName = tableConfig.displayName
              .replace(/[\\/*?:\\[\\]]/g, '') // Remove invalid characters
              .substring(0, 31); // Excel sheet name limit
              
            // Ensure unique sheet name
            let counter = 1;
            let originalSheetName = sheetName;
            while (workbook.SheetNames.includes(sheetName)) {
              sheetName = `${originalSheetName.substring(0, 28)}_${counter}`;
              counter++;
            }
            
            // Add worksheet to workbook
            XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
            exportedTables++;
          }
        } catch (error) {
          console.warn(`Failed to export table ${tableId}:`, error);
          // Continue with other tables
        }
      }
      
      if (exportedTables === 0) {
        this.showErrorMessage('No data found to export');
        return;
      }
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `MasterData_Export_${timestamp}.xlsx`;
      
      // Write and download the file
      XLSX.writeFile(workbook, filename);
      
      this.showInfoMessage(`Successfully exported ${exportedTables} master data tables to ${filename}`);
      
    } catch (error) {
      console.error('Export failed:', error);
      this.showErrorMessage('Failed to export data. Please try again.');
    } finally {
      this.loading = false;
    }
  }

  private prepareWorksheetData(tableConfig: MasterTableConfig, data: MasterDataRecord[]): any[][] {
    // Create header row
    const headers = tableConfig.columns.map(col => col.label);
    const worksheetData: any[][] = [headers];
    
    // Add data rows
    data.forEach(record => {
      const row = tableConfig.columns.map(col => {
        const value = record[col.key];
        
        if (value === null || value === undefined) {
          return '';
        }
        
        // Format based on column type
        switch (col.type) {
          case 'boolean':
            return value ? 'Active' : 'Inactive';
          case 'date':
            return value ? new Date(value).toLocaleDateString() : '';
          case 'number':
            return typeof value === 'number' ? value : parseFloat(String(value)) || '';
          default:
            return String(value);
        }
      });
      worksheetData.push(row);
    });
    
    return worksheetData;
  }

  private calculateColumnWidths(worksheetData: any[][]): any[] {
    if (worksheetData.length === 0) return [];
    
    const colCount = worksheetData[0].length;
    const colWidths: any[] = [];
    
    for (let col = 0; col < colCount; col++) {
      let maxWidth = 10; // Minimum width
      
      for (let row = 0; row < Math.min(worksheetData.length, 100); row++) { // Check first 100 rows for performance
        const cellValue = String(worksheetData[row][col] || '');
        const cellWidth = cellValue.length;
        maxWidth = Math.max(maxWidth, Math.min(cellWidth, 50)); // Cap at 50 characters
      }
      
      colWidths.push({ wch: maxWidth });
    }
    
    return colWidths;
  }





  onView(element: MasterDataRecord) {
    if (!this.currentTableConfig) return;

    const dialogRef = this.dialog.open(MasterDataViewDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: {
        record: element,
        tableConfig: this.currentTableConfig
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'edit') {
        this.onEdit(result.record);
      }
    });
  }

  onEdit(element: MasterDataRecord) {
    if (!this.currentTableConfig) return;

    const dialogRef = this.dialog.open(MasterDataEditDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: {
        record: element,
        tableConfig: this.currentTableConfig,
        isCreate: false
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Edit dialog closed with result:', result);
      if (result && (result.action === 'save' || result.action === 'submit')) {
        // Use the configured primary key instead of hardcoded 'id'
        const recordId = element[this.currentTableConfig!.primaryKey];
        this.saveRecord(result.data, false, recordId);
      }
    });
  }

  onDelete(element: MasterDataRecord) {
    if (!this.currentTableConfig) return;
    
    if (confirm('Are you sure you want to delete this record?')) {
      // Use the configured primary key instead of hardcoded 'id'
      const recordId = element[this.currentTableConfig.primaryKey];
      this.masterDataService.deleteRecord(this.selectedDataType, recordId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.showInfoMessage('Record deleted successfully');
            this.loadMasterData();
          },
          error: (error) => {
            console.error('Error deleting record:', error);
            this.showErrorMessage('Failed to delete record');
          }
        });
    }
  }

  getColumnValue(element: any, key: string): string {
    const column = this.currentTableConfig?.columns.find(col => col.key === key);
    const value = element[key];
    
    if (!column || value === null || value === undefined) {
      return '';
    }

    switch (column.type) {
      case 'boolean':
        return value ? 'Active' : 'Inactive';
      case 'date':
        return value ? new Date(value).toLocaleDateString() : '';
      default:
        return String(value);
    }
  }

  getColumnLabel(key: string): string {
    const column = this.currentTableConfig?.columns.find(col => col.key === key);
    return column?.label || key;
  }

  getStatusClass(value: any): string {
    if (typeof value === 'boolean') {
      return value ? 'status-active' : 'status-inactive';
    }
    return '';
  }

  getNoDataIcon(): string {
    return this.searchTerm ? 'search_off' : 'dataset';
  }

  getNoDataMessage(): string {
    if (this.searchTerm) {
      return `No master data found matching "${this.searchTerm}"`;
    }
    return `No ${this.getSelectedDataTypeName()} data available`;
  }

  getSelectedDataTypeName(): string {
    const selectedType = this.masterDataTypes.find(type => type.id === this.selectedDataType);
    return selectedType?.name || this.selectedDataType;
  }

  private showInfoMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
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
}
