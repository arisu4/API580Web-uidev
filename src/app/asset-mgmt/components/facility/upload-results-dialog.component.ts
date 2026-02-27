import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTableModule } from '@angular/material/table';
import { UploadResponseDTO, EntityUploadStatus } from '../../services/facility.service';

interface ComponentStats {
  entityName: string;
  totalRows: number;
  created: number;
  updated: number;
  errors: number;
}

@Component({
  selector: 'app-upload-results-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatListModule,
    MatExpansionModule,
    MatTableModule
  ],
  template: `
    <div class="upload-results-dialog">
      <!-- Header with close button -->
      <div class="dialog-header">
        <h2 mat-dialog-title class="dialog-title">
          <mat-icon [class]="getStatusIconClass()">{{ getStatusIcon() }}</mat-icon>
          <span>Upload Results</span>
        </h2>
        <button mat-icon-button (click)="onClose()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="dialog-content">
        <!-- Top level message -->
        <div class="top-message" [class]="getMessageClass()">
          <mat-icon>{{ getMessageIcon() }}</mat-icon>
          <span>{{ data.message }}</span>
        </div>

        <!-- Entity Status Table -->
        <div class="stats-table-container" *ngIf="data.entityStatuses && data.entityStatuses.length > 0">
          <h3 class="section-title">Upload Summary</h3>
          <table mat-table [dataSource]="data.entityStatuses" class="stats-table">
            <!-- Entity Name Column -->
            <ng-container matColumnDef="entityName">
              <th mat-header-cell *matHeaderCellDef>Entity</th>
              <td mat-cell *matCellDef="let element">
                <div class="entity-cell">
                  <mat-icon>{{ getEntityIcon(element.entityName) }}</mat-icon>
                  <span>{{ element.entityName }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Total Rows Column -->
            <ng-container matColumnDef="totalRows">
              <th mat-header-cell *matHeaderCellDef>Total</th>
              <td mat-cell *matCellDef="let element">{{ element.totalRows }}</td>
            </ng-container>

            <!-- Created Column -->
            <ng-container matColumnDef="created">
              <th mat-header-cell *matHeaderCellDef>Created</th>
              <td mat-cell *matCellDef="let element">
                <span class="success-count">{{ element.successCount }}</span>
              </td>
            </ng-container>

            <!-- Updated Column -->
            <ng-container matColumnDef="updated">
              <th mat-header-cell *matHeaderCellDef>Updated</th>
              <td mat-cell *matCellDef="let element">
                <span class="update-count">{{ element.updateCount }}</span>
              </td>
            </ng-container>

            <!-- Errors Column -->
            <ng-container matColumnDef="errors">
              <th mat-header-cell *matHeaderCellDef>Errors</th>
              <td mat-cell *matCellDef="let element">
                <span class="error-count" *ngIf="element.errorCount > 0">{{ element.errorCount }}</span>
                <span class="no-error" *ngIf="element.errorCount === 0">0</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>

        <!-- Error Details - Collapsible for each entity -->
        <div class="error-section" *ngIf="hasErrors()">
          <h3 class="section-title">Error Details</h3>
          <mat-expansion-panel 
            *ngFor="let status of data.entityStatuses" 
            class="error-panel"
            [disabled]="!status.errors || status.errors.length === 0">
            <mat-expansion-panel-header *ngIf="status.errors && status.errors.length > 0">
              <mat-panel-title>
                <mat-icon>error_outline</mat-icon>
                <span>{{ status.entityName }} Errors ({{ status.errors.length }})</span>
              </mat-panel-title>
            </mat-expansion-panel-header>
            <div class="error-list" *ngIf="status.errors && status.errors.length > 0">
              <div *ngFor="let error of status.errors" class="error-item">
                <mat-icon class="error-icon">warning</mat-icon>
                <span>{{ error }}</span>
              </div>
            </div>
          </mat-expansion-panel>
        </div>
      </mat-dialog-content>

    </div>
  `,
  styles: [`
    .upload-results-dialog {
      min-width: 500px;
      max-width: min(800px, 90vw);
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0 6px 0;
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }

    .dialog-title {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      color: #333;
      min-width: 0;
      flex: 1;
    }

    .dialog-title span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .dialog-title mat-icon {
      font-size: 12px;
      width: 12px;
      height: 12px;
      flex-shrink: 0;
    }

    .dialog-title mat-icon.success {
      color: #4caf50;
    }

    .dialog-title mat-icon.warning {
      color: #ff9800;
    }

    .dialog-title mat-icon.error {
      color: #f44336;
    }

    .close-button {
      color: #666;
      flex-shrink: 0;
    }

    .close-button:hover {
      color: #333;
    }

    .dialog-content {
      padding: 4px 0;
      overflow-x: hidden;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }

    .top-message {
      display: flex;
      align-items: flex-start;
      gap: 1px;
      padding: 1px;
      border-radius: 1px;
      margin-bottom: 1px;
      font-weight: 500;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .top-message mat-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }

    .top-message span {
      flex: 1;
      word-break: break-word;
      hyphens: auto;
    }

    .top-message.success {
      background-color: #e8f5e8;
      color: #2e7d32;
      border: 1px solid #4caf50;
    }

    .top-message.warning {
      background-color: #fff3e0;
      color: #ef6c00;
      border: 1px solid #ff9800;
    }

    .top-message.error {
      background-color: #ffebee;
      color: #c62828;
      border: 1px solid #f44336;
    }

    .section-title {
      margin: 12px 0 8px 0;
      color: #333;
      font-size: 12px;
      font-weight: 600;
    }

    .stats-table-container {
      margin-bottom: 8px;
      margin-left: 16px;
      margin-right: 8px;
      overflow-x: auto;
      overflow-y: hidden;
    }

    .stats-table {
      width: 100%;
      min-width: 400px;
      border: 1px solid #e0e0e0;
      border-radius: 1px;
      overflow: hidden;
      table-layout: fixed;
    }

    .stats-table th {
      background-color: #f5f5f5;
      font-weight: 600;
      color: #333;
      padding: 2 2px;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .stats-table th:first-child {
      width: 40%;
      text-align: left;
    }

    .stats-table th:not(:first-child) {
      width: 15%;
    }

    .stats-table td {
      padding: 1px 1px;
      text-align: center;
      border-bottom: 1px solid #e0e0e0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .stats-table td:first-child {
      text-align: left;
      white-space: normal;
    }

    .stats-table tr:last-child td {
      border-bottom: none;
    }

    .entity-cell {
      display: flex;
      align-items: center;
      gap: 4px;
      justify-content: flex-start;
      min-width: 0;
      overflow: hidden;
    }

    .entity-cell mat-icon {
      font-size: 10px;
      width: 10px;
      height: 10px;
      color: #666;
      flex-shrink: 0;
    }

    .entity-cell span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }

    .success-count {
      color: #4caf50;
      font-weight: 600;
    }

    .update-count {
      color: #2196f3;
      font-weight: 600;
    }

    .error-count {
      color: #f44336;
      font-weight: 600;
    }

    .no-error {
      color: #666;
    }

    .error-section {
      margin-top: 16px;
    }

    .error-panel {
      margin-bottom: 4px;
      overflow: hidden;
    }

    .error-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      overflow: hidden;
    }

    .error-panel mat-panel-title span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .error-list {
      max-height: 250px;
      overflow-y: auto;
      overflow-x: hidden;
      padding-right: 4px;
      margin-right: -4px;
    }

    .error-item {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      padding: 4px 0;
      border-bottom: 1px solid #eee;
      word-wrap: break-word;
      overflow-wrap: break-word;
      overflow: hidden;
    }

    .error-item:last-child {
      border-bottom: none;
    }

    .error-icon {
      color: #ff9800;
      font-size: 10px;
      width: 10px;
      height: 10px;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .error-item span {
      flex: 1;
      font-size: 10px;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
      hyphens: auto;
      min-width: 0;
    }

    @media (max-width: 768px) {
      .upload-results-dialog {
        min-width: 320px;
        max-width: 95vw;
        max-height: 95vh;
      }

      .dialog-header {
        padding: 0 0 8px 0;
      }

      .dialog-content {
        padding: 8px 0;
      }

      .stats-table {
        min-width: 320px;
      }

      .stats-table th,
      .stats-table td {
        padding: 1px 1px;
        font-size: 10px;
      }

      .stats-table th:first-child {
        width: 35%;
      }

      .stats-table th:not(:first-child) {
        width: 16.25%;
      }

      .entity-cell {
        font-size: 12px;
        gap: 4px;
      }

      .entity-cell mat-icon {
        font-size: 10px;
        width: 10px;
        height: 10px;
      }

      .section-title {
        font-size: 10px;
        margin: 16px 0 12px 0;
      }

      .top-message {
        padding: 12px;
        font-size: 14px;
        margin-bottom: 16px;
      }

      .error-list {
        max-height: 200px;
      }

      .error-item span {
        font-size: 13px;
      }
    }

    @media (max-width: 480px) {
      .upload-results-dialog {
        min-width: 280px;
        max-width: 98vw;
      }

      .stats-table {
        min-width: 280px;
      }

      .entity-cell span {
        font-size: 11px;
      }
    }
  `]
})
export class UploadResultsDialogComponent {
  displayedColumns: string[] = ['entityName', 'totalRows', 'created', 'updated', 'errors'];

  constructor(
    public dialogRef: MatDialogRef<UploadResultsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UploadResponseDTO
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  getEntityIcon(entityName: string): string {
    switch (entityName.toLowerCase()) {
      case 'facility':
      case 'facilities':
        return 'business';
      case 'processing units':
      case 'process units':
      case 'system':
        return 'engineering';
      case 'circuits':
      case 'circuit':
        return 'account_tree';
      case 'equipment':
        return 'build';
      case 'assets':
      case 'asset':
        return 'inventory';
      case 'parts':
      case 'part':
        return 'settings';
      case 'general':
        return 'info';
      default:
        return 'description';
    }
  }

  getStatusIcon(): string {
    const totalErrors = this.getTotalErrors();
    const totalSuccess = this.getTotalSuccess();
    
    if (totalErrors === 0) {
      return 'check_circle';
    } else if (totalSuccess > 0) {
      return 'warning';
    } else {
      return 'error';
    }
  }

  getStatusIconClass(): string {
    const totalErrors = this.getTotalErrors();
    const totalSuccess = this.getTotalSuccess();
    
    if (totalErrors === 0) {
      return 'success';
    } else if (totalSuccess > 0) {
      return 'warning';
    } else {
      return 'error';
    }
  }

  getMessageIcon(): string {
    return this.getStatusIcon();
  }

  getMessageClass(): string {
    return this.getStatusIconClass();
  }

  hasErrors(): boolean {
    return this.data.entityStatuses?.some(status => status.errors && status.errors.length > 0) || false;
  }

  isSuccess(): boolean {
    return this.getTotalErrors() === 0;
  }

  private getTotalErrors(): number {
    if (!this.data.entityStatuses) return 0;
    return this.data.entityStatuses.reduce((total, status) => total + status.errorCount, 0);
  }

  private getTotalSuccess(): number {
    if (!this.data.entityStatuses) return 0;
    return this.data.entityStatuses.reduce((total, status) => total + status.successCount + status.updateCount, 0);
  }
}
