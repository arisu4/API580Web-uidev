import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { AssetData } from './asset.component';

export interface AssetDetailsDialogData {
  asset: AssetData;
  typeName: string;
  processUnitName: string;
}

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-asset-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule
  ],
  template: `
    <div class="asset-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Asset Details</h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="asset-name">
          <h3>{{ data.asset.assetName }}</h3>
          <div class="asset-id">Asset ID: {{ data.asset.assetId }}</div>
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
            <p>No asset data available to display.</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .asset-details-dialog {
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
    
    .asset-name {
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
      
      .asset-id {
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
export class AssetDetailsDialogComponent implements OnInit {
  asset: AssetData;
  properties: PropertyData[] = [];
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];

  constructor(
    private dialogRef: MatDialogRef<AssetDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AssetDetailsDialogData
  ) {
    // Handle case where asset data might be missing or malformed
    this.asset = data?.asset || {} as AssetData;
    
    // Ensure asset has at least the basic required properties
    if (!this.asset.assetId) {
      console.warn('Asset data is incomplete or missing assetId');
    }
  }

  ngOnInit(): void {
    try {
      this.initializeProperties();
      this.sortedProperties = [...this.properties];
    } catch (error) {
      console.error('Error initializing asset details:', error);
      // Fallback to empty properties array
      this.properties = [];
      this.sortedProperties = [];
    }
  }

  private initializeProperties(): void {
    // Handle case where asset is completely missing
    if (!this.asset) {
      this.properties = [
        {
          name: 'Error',
          value: 'No asset data',
          displayValue: 'No asset data available'
        }
      ];
      return;
    }

    this.properties = [
      {
        name: 'Asset ID',
        value: this.asset.assetId || '',
        displayValue: this.asset.assetId?.toString() || 'N/A'
      },
      {
        name: 'Asset Name',
        value: this.asset.assetName || '',
        displayValue: this.asset.assetName || 'N/A'
      },
      {
        name: 'Asset Tag',
        value: this.asset.assetTag || '',
        displayValue: this.asset.assetTag || 'N/A'
      },
      {
        name: 'Circuit or Equipment ID',
        value: this.asset.coeId || '',
        displayValue: this.asset.coeId?.toString() || 'N/A'
      },
      {
        name: 'Type Name',
        value: this.data.typeName || '',
        displayValue: this.data.typeName || 'N/A'
      },
      {
        name: 'Process Unit',
        value: this.data.processUnitName || '',
        displayValue: this.data.processUnitName || 'N/A'
      },
      {
        name: 'Description',
        value: this.asset.description || '',
        displayValue: this.asset.description || 'No description provided'
      }
    ];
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

  onClose() {
    this.dialogRef.close();
  }
}
