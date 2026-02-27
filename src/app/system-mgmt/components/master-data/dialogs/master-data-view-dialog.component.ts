import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MasterDataRecord, MasterTableConfig } from '../../../services/master-data.service';

export interface ViewDialogData {
  record: MasterDataRecord;
  tableConfig: MasterTableConfig;
}

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-master-data-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule,
    MatTooltipModule
  ],
  template: `
    <div class="master-data-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>{{ data.tableConfig.displayName }} Details</h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="record-name">
          <h3 *ngIf="getRecordName()">{{ getRecordName() }}</h3>
          <div class="record-id" *ngIf="data.record.id">ID: {{ data.record.id }}</div>
        </div>
        
        <div class="properties-table-container" *ngIf="sortedProperties && sortedProperties.length > 0; else noDataTemplate">
          <table mat-table [dataSource]="sortedProperties" matSort class="properties-table">
            <!-- Property Name Column -->
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Property</th>
              <td mat-cell *matCellDef="let property" class="property-name">{{ property.name }}</td>
            </ng-container>

            <!-- Property Value Column -->
            <ng-container matColumnDef="value">
              <th mat-header-cell *matHeaderCellDef>Value</th>
              <td mat-cell *matCellDef="let property" class="property-value">{{ property.displayValue }}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        
        <ng-template #noDataTemplate>
          <div class="no-data-message">
            <mat-icon>info</mat-icon>
            <p>No data available to display.</p>
          </div>
        </ng-template>
      </div>
      
      <div class="dialog-actions">
        <button mat-button (click)="onClose()">Close</button>
      </div>
    </div>
  `,
  styles: [`
    .master-data-details-dialog {
      min-width: 400px;
      max-width: 90vw;
      width: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      max-height: 90vh;
      
      // Responsive breakpoints
      @media (max-width: 768px) {
        min-width: 300px;
        max-width: 95vw;
        max-height: 100vh;
      }
      
      @media (min-width: 769px) and (max-width: 1024px) {
        min-width: 500px;
        max-width: 700px;
      }
      
      @media (min-width: 1025px) {
        min-width: 600px;
        max-width: 800px;
      }
    }
    
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 8px 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      overflow: hidden;
      
      // Mobile responsive
      @media (max-width: 768px) {
        padding: 12px 4px 12px 16px;
        margin: -24px -16px 0 -16px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: #333;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        
        @media (max-width: 768px) {
          font-size: 18px;
        }
      }
      
      .close-button {
        color: #666;
        transition: color 0.2s ease;
        flex-shrink: 0;
        margin-right: -12px;
        
        &:hover {
          color: #333;
          background-color: rgba(0, 0, 0, 0.04);
        }
        
        @media (max-width: 768px) {
          margin-right: -8px;
        }
      }
    }
    
    .dialog-content {
      padding: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }
    
    .record-name {
      margin-bottom: 16px;
      padding: 24px 24px 0 24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 16px 16px 0 16px;
        margin-bottom: 12px;
      }
      
      h3 {
        margin: 0 0 4px 0;
        font-size: 24px;
        font-weight: 500;
        color: #1976d2;
        word-wrap: break-word;
        
        @media (max-width: 768px) {
          font-size: 20px;
        }
      }
      
      .record-id {
        font-size: 14px;
        color: #666;
        font-weight: 500;
        
        @media (max-width: 768px) {
          font-size: 12px;
        }
      }
    }
    
    .properties-table-container {
      padding: 0 24px 24px 24px;
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      min-height: 0;
      max-height: calc(90vh - 200px);
      
      @media (max-width: 768px) {
        padding: 0 16px 16px 16px;
        max-height: calc(100vh - 180px);
      }
    }
    
    .properties-table {
      width: 100%;
      table-layout: fixed;
      
      .mat-mdc-header-cell {
        font-weight: 600;
        color: #424242;
        background-color: #f8f9fa;
        border-bottom: 2px solid #e0e0e0;
        padding: 16px 12px;
        font-size: 14px;
        position: sticky;
        top: 0;
        z-index: 10;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        
        @media (max-width: 768px) {
          padding: 12px 8px;
          font-size: 12px;
        }
        
        &:first-child {
          width: 40%;
          
          @media (max-width: 768px) {
            width: 35%;
          }
        }
        
        &:last-child {
          width: 60%;
          
          @media (max-width: 768px) {
            width: 65%;
          }
        }
      }
      
      .mat-mdc-cell {
        padding: 12px;
        border-bottom: 1px solid #e0e0e0;
        vertical-align: top;
        overflow: hidden;
        max-width: 0;
        
        @media (max-width: 768px) {
          padding: 10px 8px;
        }
        
        &.property-name {
          font-weight: 500;
          color: #424242;
          background-color: #fafafa;
          font-size: 14px;
          text-overflow: ellipsis;
          white-space: nowrap;
          
          @media (max-width: 768px) {
            font-size: 12px;
          }
        }
        
        &.property-value {
          color: #666;
          font-size: 14px;
          word-wrap: break-word;
          overflow-wrap: break-word;
          line-height: 1.4;
          
          @media (max-width: 768px) {
            font-size: 12px;
            line-height: 1.3;
          }
        }
      }
      
      .mat-mdc-row {
        &:hover {
          background-color: #f5f5f5;
        }
        
        &:last-child .mat-mdc-cell {
          border-bottom: none;
        }
      }
    }
    
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      margin-top: auto;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
      }

      button {
        mat-icon {
          margin-right: 8px;
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }
    }
    
    .no-data-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
      color: #666;
      
      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 16px;
        color: #999;
      }
      
      p {
        margin: 0;
        font-size: 16px;
        
        @media (max-width: 768px) {
          font-size: 14px;
        }
      }
    }
    
    // Sort header styling
    :host ::ng-deep {
      .mat-sort-header-content {
        color: #424242;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      
      .mat-sort-header-arrow {
        color: #1976d2;
      }
      
      .mat-sort-header-sorted {
        color: #1976d2;
      }
      
      // Dialog container responsive adjustments
      .mat-mdc-dialog-container {
        padding: 24px;
        overflow: hidden !important;
        
        @media (max-width: 768px) {
          padding: 16px;
        }
      }
      
      // Prevent any horizontal overflow
      * {
        box-sizing: border-box;
        max-width: 100%;
      }
    }
  `]
})
export class MasterDataViewDialogComponent implements OnInit {
  record: MasterDataRecord;
  properties: PropertyData[] = [];
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];

  constructor(
    public dialogRef: MatDialogRef<MasterDataViewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ViewDialogData
  ) {
    // Handle case where record data might be missing or malformed
    this.record = data?.record || {} as MasterDataRecord;
    
    // Ensure record has at least the basic required properties
    if (!this.record.id) {
      console.warn('Record data is incomplete or missing id');
    }
  }

  ngOnInit(): void {
    try {
      this.initializeProperties();
      this.sortedProperties = [...this.properties];
    } catch (error) {
      console.error('Error initializing record details:', error);
      // Fallback to empty properties array
      this.properties = [];
      this.sortedProperties = [];
    }
  }

  private initializeProperties(): void {
    // Handle case where record is completely missing
    if (!this.record) {
      this.properties = [
        {
          name: 'Error',
          value: 'No record data',
          displayValue: 'No record data available'
        }
      ];
      return;
    }

    this.properties = this.data.tableConfig.columns.map(column => ({
      name: column.label,
      value: this.record[column.key],
      displayValue: this.getFormattedValue(column, this.record[column.key])
    }));
  }

  getRecordName(): string {
    // Try to find a name field
    const nameFields = ['name', 'title', 'description'];
    for (const field of nameFields) {
      const nameKey = this.data.tableConfig.columns.find(col => 
        col.key.toLowerCase().includes(field.toLowerCase())
      )?.key;
      if (nameKey && this.record[nameKey]) {
        return String(this.record[nameKey]);
      }
    }
    return '';
  }

  onSort(sort: Sort): void {
    const data = [...this.properties];
    
    if (!sort.active || sort.direction === '') {
      this.sortedProperties = data;
      return;
    }

    this.sortedProperties = data.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      
      if (sort.active === 'name') {
        return this.compare(a.name, b.name, isAsc);
      }
      
      return this.compare(a.displayValue, b.displayValue, isAsc);
    });
  }

  private compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onEdit() {
    this.dialogRef.close({ action: 'edit', record: this.data.record });
  }

  private getFormattedValue(column: any, value: any): string {
    if (value === null || value === undefined) {
      return 'N/A';
    }

    switch (column.type) {
      case 'boolean':
        return value ? 'Active' : 'Inactive';
      case 'date':
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return 'Invalid Date';
          }
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
        } catch (error) {
          return 'Invalid Date';
        }
      case 'number':
        return value.toString();
      default:
        return String(value);
    }
  }
}
