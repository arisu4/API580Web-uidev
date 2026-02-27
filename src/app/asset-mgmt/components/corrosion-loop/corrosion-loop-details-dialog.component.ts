import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';
import { CircuitOrEquipmentTypeDTO } from '../../services/circuit-or-equipment-type.service';
import { ProcessUnitData } from '../../services/process-unit.service';

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-corrosion-loop-details-dialog',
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
    <div class="corrosion-loop-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Corrosion Loop Details</h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="corrosion-loop-name">
          <h3>{{ corrosionLoop.coeName || 'Unknown Corrosion Loop' }}</h3>
          <span class="corrosion-loop-id">ID: {{ corrosionLoop.coeId || 'N/A' }}</span>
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
            <p>No corrosion loop data available to display.</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .corrosion-loop-details-dialog {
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
    
    .corrosion-loop-name {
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
      
      .corrosion-loop-id {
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
export class CorrosionLoopDetailsDialogComponent implements OnInit {
  corrosionLoop!: CircuitOrEquipmentDTO;
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];

  constructor(
    public dialogRef: MatDialogRef<CorrosionLoopDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { 
      corrosionLoop: CircuitOrEquipmentDTO;
      typeName?: string;
      processUnitName?: string;
    }
  ) {
    this.corrosionLoop = data.corrosionLoop;
  }

  ngOnInit(): void {
    this.preparePropertiesData();
  }

  private preparePropertiesData(): void {
    if (!this.corrosionLoop) {
      this.sortedProperties = [];
      return;
    }

    const properties: PropertyData[] = [
      {
        name: 'Loop Name',
        value: this.corrosionLoop.coeName || '',
        displayValue: this.corrosionLoop.coeName || 'N/A'
      },
      {
        name: 'Description',
        value: this.corrosionLoop.description || '',
        displayValue: this.corrosionLoop.description || 'N/A'
      },
      {
        name: 'Type',
        value: this.data.typeName || this.corrosionLoop.coeType?.toString() || '',
        displayValue: this.data.typeName || `Type ${this.corrosionLoop.coeType || 'N/A'}`
      },
      {
        name: 'Process Unit',
        value: this.data.processUnitName || this.corrosionLoop.processUnitIds?.join(', ') || '',
        displayValue: this.data.processUnitName || `Units: ${this.corrosionLoop.processUnitIds?.join(', ') || 'N/A'}`
      },
      {
        name: 'Loop ID',
        value: this.corrosionLoop.coeId || '',
        displayValue: this.corrosionLoop.coeId?.toString() || 'N/A'
      }
    ];

    // Filter out empty values and sort alphabetically by property name
    this.sortedProperties = properties
      .filter(prop => prop.value !== '' && prop.value !== null && prop.value !== undefined)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
