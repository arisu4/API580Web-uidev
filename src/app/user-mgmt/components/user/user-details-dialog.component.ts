import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { UserData } from './user.component';

interface PropertyData {
  name: string;
  value: string | number | boolean;
  displayValue: string;
}

@Component({
  selector: 'app-user-details-dialog',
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
    <div class="user-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>User Details</h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="user-name">
          <h3>{{ data.user.firstName || '' }} {{ data.user.lastName || 'Unknown User' }}</h3>
          <span class="user-id">Username: {{ data.user.userid || 'N/A' }}</span>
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
            <p>No user data available to display.</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .user-details-dialog {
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
      padding: 16px 8px 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      overflow: hidden;
      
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
    
    .user-name {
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
      
      .user-id {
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
      
      .mat-mdc-dialog-container {
        padding: 24px;
        overflow: hidden !important;
        
        @media (max-width: 768px) {
          padding: 16px;
        }
      }
      
      * {
        box-sizing: border-box;
        max-width: 100%;
      }
    }
  `]
})
export class UserDetailsDialogComponent implements OnInit {
  user!: UserData;
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];

  constructor(
    public dialogRef: MatDialogRef<UserDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: UserData }
  ) {
    this.user = data.user;
  }

  ngOnInit(): void {
    this.preparePropertiesData();
  }

  private preparePropertiesData(): void {
    if (!this.user) {
      this.sortedProperties = [];
      return;
    }

    const properties: PropertyData[] = [
      {
        name: 'Username',
        value: this.user.userid || '',
        displayValue: this.user.userid || 'N/A'
      },
      {
        name: 'First Name',
        value: this.user.firstName || '',
        displayValue: this.user.firstName || 'N/A'
      },
      {
        name: 'Last Name',
        value: this.user.lastName || '',
        displayValue: this.user.lastName || 'N/A'
      },
      {
        name: 'Email',
        value: this.user.email || '',
        displayValue: this.user.email || 'N/A'
      },
      {
        name: 'Phone Number',
        value: this.user.phoneNumber || '',
        displayValue: this.user.phoneNumber || 'N/A'
      },
      {
        name: 'Status',
        value: this.user.status || '',
        displayValue: this.user.status || 'N/A'
      },
      {
        name: 'User ID',
        value: this.user.id || 0,
        displayValue: this.user.id ? this.user.id.toString() : 'N/A'
      },
      {
        name: 'Last Login',
        value: this.user.lastLoggedIn || '',
        displayValue: this.user.lastLoggedIn ? new Date(this.user.lastLoggedIn).toLocaleString() : 'Never'
      },
      {
        name: 'Password Change Required',
        value: this.user.passwordChangeRequired || false,
        displayValue: this.user.passwordChangeRequired ? 'Yes' : 'No'
      },
      {
        name: 'Created At',
        value: this.user.createdAt || '',
        displayValue: this.user.createdAt ? new Date(this.user.createdAt).toLocaleString() : 'N/A'
      },
      {
        name: 'Updated At',
        value: this.user.updatedAt || '',
        displayValue: this.user.updatedAt ? new Date(this.user.updatedAt).toLocaleString() : 'N/A'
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
