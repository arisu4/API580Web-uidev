import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-equipment-details-dialog',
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
    <div class="equipment-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Equipment Details</h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="equipment-name">
          <h3>{{ equipment?.coeName || 'Unknown Equipment' }}</h3>
          <span class="equipment-id">ID: {{ equipment?.coeId || 'N/A' }}</span>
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
            <p>No equipment data available to display.</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .equipment-details-dialog {
      min-width: 400px;
      max-width: 90vw;
      width: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      max-height: 90vh;
      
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
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
      color: white;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: -16px -16px 0 -16px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: white;
        flex: 1;
        min-width: 0;
        
        @media (max-width: 768px) {
          font-size: 18px;
        }
      }
      
      .close-button {
        color: rgba(255, 255, 255, 0.8);
        transition: color 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;
        
        &:hover {
          color: white;
          background-color: rgba(255, 255, 255, 0.1);
        }
      }
    }
    
    .dialog-content {
      padding: 0;
      overflow: hidden !important;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      height: 100%;
    }
    
    .equipment-name {
      background: linear-gradient(135deg, #e8f5e8 0%, #f1f8e9 100%);
      padding: 20px 24px;
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 16px;
      }
      
      h3 {
        margin: 0 0 8px 0;
        font-size: 24px;
        font-weight: 600;
        color: #2e7d32;
        line-height: 1.2;
        
        @media (max-width: 768px) {
          font-size: 20px;
        }
      }
      
      .equipment-id {
        display: inline-block;
        background-color: #4caf50;
        color: white;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        
        @media (max-width: 768px) {
          font-size: 11px;
          padding: 3px 10px;
        }
      }
    }
    
    .properties-table-container {
      flex: 1;
      overflow: auto;
      padding: 0;
      
      .properties-table {
        width: 100%;
        background: transparent;
        
        .mat-mdc-header-cell {
          background-color: #f8f9fa;
          font-weight: 600;
          color: #424242;
          border-bottom: 2px solid #e0e0e0;
          padding: 16px 24px;
          
          @media (max-width: 768px) {
            padding: 12px 16px;
            font-size: 14px;
          }
        }
        
        .mat-mdc-cell {
          padding: 16px 24px;
          border-bottom: 1px solid #f0f0f0;
          
          @media (max-width: 768px) {
            padding: 12px 16px;
            font-size: 14px;
          }
          
          &.property-name {
            font-weight: 500;
            color: #424242;
            background-color: #fafafa;
            border-right: 1px solid #f0f0f0;
            width: 40%;
            
            @media (max-width: 768px) {
              width: 35%;
            }
          }
          
          &.property-value {
            color: #333;
            word-break: break-word;
            width: 60%;
            
            @media (max-width: 768px) {
              width: 65%;
            }
          }
        }
        
        .mat-mdc-row {
          transition: background-color 0.2s ease;
          
          &:hover {
            background-color: #f9f9f9;
          }
          
          &:nth-child(even) {
            background-color: #fdfdfd;
          }
        }
      }
    }
    
    .no-data-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      color: #666;
      flex: 1;
      
      @media (max-width: 768px) {
        padding: 32px 16px;
      }
      
      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
        color: #4caf50;
        
        @media (max-width: 768px) {
          font-size: 40px;
          width: 40px;
          height: 40px;
          margin-bottom: 12px;
        }
      }
      
      p {
        margin: 0;
        font-size: 16px;
        text-align: center;
        line-height: 1.5;
        
        @media (max-width: 768px) {
          font-size: 14px;
        }
      }
    }
    
    // Global scrollbar styling
    :host ::ng-deep {
      .properties-table-container::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      
      .properties-table-container::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
      }
      
      .properties-table-container::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
        
        &:hover {
          background: #a8a8a8;
        }
      }
      
      // Ensure dialog doesn't overflow
      .mat-mdc-dialog-container {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-surface {
        overflow: hidden !important;
      }
    }
  `]
})
export class EquipmentDetailsDialogComponent implements OnInit {
  equipment?: CircuitOrEquipmentDTO;
  typeName: string = '';
  processUnitName: string = '';
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];

  constructor(
    public dialogRef: MatDialogRef<EquipmentDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { 
      corrosionLoop: CircuitOrEquipmentDTO; 
      typeName: string; 
      processUnitName: string; 
    }
  ) {
    // Note: corrosionLoop is actually the equipment data (reusing interface)
    this.equipment = data.corrosionLoop;
    this.typeName = data.typeName;
    this.processUnitName = data.processUnitName;
  }

  ngOnInit(): void {
    this.buildPropertiesTable();
  }

  private buildPropertiesTable(): void {
    if (!this.equipment) {
      this.sortedProperties = [];
      return;
    }

    const properties: PropertyData[] = [
      {
        name: 'Equipment ID',
        value: this.equipment.coeId,
        displayValue: this.equipment.coeId.toString()
      },
      {
        name: 'Equipment Name',
        value: this.equipment.coeName,
        displayValue: this.equipment.coeName || 'N/A'
      },
      {
        name: 'Type',
        value: this.typeName,
        displayValue: this.typeName || 'Equipment'
      },
      {
        name: 'Process Unit',
        value: this.processUnitName,
        displayValue: this.processUnitName || 'N/A'
      },
      {
        name: 'Description',
        value: this.equipment.description || '',
        displayValue: this.equipment.description || 'No description provided'
      }
    ];

    // Sort properties alphabetically by name for consistent display
    this.sortedProperties = properties.sort((a, b) => {
      // Always show ID first, then Name, then others alphabetically
      const order = ['Equipment ID', 'Equipment Name', 'Type', 'Process Unit', 'Description'];
      const aIndex = order.indexOf(a.name);
      const bIndex = order.indexOf(b.name);
      
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex;
      } else if (aIndex !== -1) {
        return -1;
      } else if (bIndex !== -1) {
        return 1;
      } else {
        return a.name.localeCompare(b.name);
      }
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
