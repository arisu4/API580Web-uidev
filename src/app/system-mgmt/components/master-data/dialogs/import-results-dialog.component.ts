import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface ImportResultsData {
  totalProcessed: number;
  created: number;
  updated: number;
  errors: string[];
  tableResults?: TableImportResult[];
}

export interface TableImportResult {
  tableName: string;
  processed: number;
  created: number;
  updated: number;
  errors: string[];
}

@Component({
  selector: 'app-import-results-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatExpansionModule,
    MatTableModule,
    MatTooltipModule
  ],
  template: `
    <div class="import-results-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title class="dialog-title">
          <mat-icon [class]="getStatusIconClass()">{{ getStatusIcon() }}</mat-icon>
          <span>Import Results</span>
        </h2>
        <button 
          mat-icon-button 
          (click)="onClose()"
          class="close-button"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="dialog-content">
        <!-- Overall Statistics -->
        <div class="overall-stats">
          <div class="stat-item">
            <mat-icon>description</mat-icon>
            <span class="stat-label">Total Processed:</span>
            <span class="stat-value">{{ data.totalProcessed }}</span>
          </div>
          <div class="stat-item">
            <mat-icon>add_circle</mat-icon>
            <span class="stat-label">Created:</span>
            <span class="stat-value success-count">{{ data.created }}</span>
          </div>
          <div class="stat-item">
            <mat-icon>edit</mat-icon>
            <span class="stat-label">Updated:</span>
            <span class="stat-value success-count">{{ data.updated }}</span>
          </div>
          <div class="stat-item">
            <mat-icon>error</mat-icon>
            <span class="stat-label">Errors:</span>
            <span class="stat-value error-count">{{ data.errors.length }}</span>
          </div>
        </div>

        <!-- Table Results (if available) -->
        <mat-expansion-panel *ngIf="data.tableResults && data.tableResults.length > 0" class="table-results-panel" [expanded]="false">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>table_chart</mat-icon>
              <span>Results by Table ({{ data.tableResults.length }})</span>
            </mat-panel-title>
          </mat-expansion-panel-header>
          <div class="table-results">
            <table mat-table [dataSource]="data.tableResults" class="results-table">
              <!-- Table Name Column -->
              <ng-container matColumnDef="tableName">
                <th mat-header-cell *matHeaderCellDef>Table</th>
                <td mat-cell *matCellDef="let result">
                  <div class="table-cell">
                    <mat-icon>table_chart</mat-icon>
                    <span>{{ result.tableName }}</span>
                  </div>
                </td>
              </ng-container>

              <!-- Processed Column -->
              <ng-container matColumnDef="processed">
                <th mat-header-cell *matHeaderCellDef>Processed</th>
                <td mat-cell *matCellDef="let result">{{ result.processed }}</td>
              </ng-container>

              <!-- Created Column -->
              <ng-container matColumnDef="created">
                <th mat-header-cell *matHeaderCellDef>Created</th>
                <td mat-cell *matCellDef="let result">
                  <span class="success-count" *ngIf="result.created > 0">{{ result.created }}</span>
                  <span class="no-change" *ngIf="result.created === 0">0</span>
                </td>
              </ng-container>

              <!-- Updated Column -->
              <ng-container matColumnDef="updated">
                <th mat-header-cell *matHeaderCellDef>Updated</th>
                <td mat-cell *matCellDef="let result">
                  <span class="success-count" *ngIf="result.updated > 0">{{ result.updated }}</span>
                  <span class="no-change" *ngIf="result.updated === 0">0</span>
                </td>
              </ng-container>

              <!-- Errors Column -->
              <ng-container matColumnDef="errors">
                <th mat-header-cell *matHeaderCellDef>Errors</th>
                <td mat-cell *matCellDef="let result">
                  <span class="error-count" *ngIf="result.errors.length > 0">{{ result.errors.length }}</span>
                  <span class="no-change" *ngIf="result.errors.length === 0">0</span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>
        </mat-expansion-panel>

        <!-- Error Details -->
        <mat-expansion-panel *ngIf="data.errors && data.errors.length > 0" class="error-panel">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>error_outline</mat-icon>
              <span>Error Details ({{ data.errors.length }})</span>
            </mat-panel-title>
          </mat-expansion-panel-header>
          <div class="error-list">
            <div *ngFor="let error of data.errors; let i = index" class="error-item">
              <mat-icon class="error-icon">warning</mat-icon>
              <span>{{ error }}</span>
            </div>
          </div>
        </mat-expansion-panel>
      </mat-dialog-content>

      <mat-dialog-actions class="dialog-actions" *ngIf="isSuccess()">
        <button mat-raised-button color="primary" (click)="onClose()">
          Continue
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .import-results-dialog {
      min-width: 500px;
      max-width: 800px;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 0 24px;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 0;
    }

    .dialog-title {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
      color: #333;
      flex: 1;
    }

    .close-button {
      color: #666;
      width: 40px;
      height: 40px;
    }

    .close-button:hover {
      background-color: #f5f5f5;
    }

    .dialog-title mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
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

    .dialog-content {
      padding: 20px 24px;
      overflow: visible;
    }

    .overall-stats {
      margin-bottom: 24px;
      padding: 16px;
      background-color: #f5f5f5;
      border-radius: 8px;
      display: block;
      position: relative;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .stat-item:last-child {
      margin-bottom: 0;
    }

    .stat-item mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #666;
    }

    .stat-label {
      font-weight: 500;
      min-width: 100px;
    }

    .stat-value {
      font-weight: 600;
    }

    .success-count {
      color: #4caf50;
      font-weight: 600;
    }

    .error-count {
      color: #f44336;
      font-weight: 600;
    }

    .no-change {
      color: #666;
    }

    .table-results-panel {
      margin-bottom: 20px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
    }

    .table-results-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .table-results {
      margin: 0;
      flex-shrink: 0;
    }

    .results-table {
      width: 100%;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      display: table;
    }

    .results-table th {
      background-color: #f5f5f5;
      font-weight: 600;
      color: #333;
      padding: 12px 16px;
      text-align: center;
    }

    .results-table td {
      padding: 12px 16px;
      text-align: center;
      border-bottom: 1px solid #e0e0e0;
    }

    .results-table tr:last-child td {
      border-bottom: none;
    }

    .table-cell {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: flex-start;
    }

    .table-cell mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #666;
    }

    .error-panel {
      margin-top: 20px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
    }

    .error-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-list {
      max-height: 250px;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 8px 0;
      margin: 0;
    }

    .error-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 0;
      border-bottom: 1px solid #eee;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .error-item:last-child {
      border-bottom: none;
    }

    .error-icon {
      color: #ff9800;
      font-size: 18px;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .error-item span {
      flex: 1;
      font-size: 14px;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .dialog-actions {
      padding: 16px 24px;
      justify-content: flex-end;
      gap: 12px;
      flex-shrink: 0;
      border-top: 1px solid #e0e0e0;
      margin-top: 16px;
    }

    .close-btn {
      color: #666;
    }

    /* Remove external dialog scrollbar and handle scrolling internally */
    ::ng-deep .mat-dialog-container {
      max-height: 90vh !important;
      overflow: hidden !important;
    }

    ::ng-deep .mat-dialog-content {
      max-height: calc(90vh - 120px) !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    /* Ensure expansion panel content is visible */
    ::ng-deep .mat-expansion-panel-content {
      overflow: visible !important;
    }

    ::ng-deep .mat-expansion-panel-body {
      padding: 0 24px 16px !important;
    }

    /* Custom scrollbar styling for main dialog scroll */
    ::ng-deep .mat-dialog-content::-webkit-scrollbar,
    .error-list::-webkit-scrollbar {
      width: 6px;
    }

    ::ng-deep .mat-dialog-content::-webkit-scrollbar-track,
    .error-list::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }

    ::ng-deep .mat-dialog-content::-webkit-scrollbar-thumb,
    .error-list::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;
    }

    ::ng-deep .mat-dialog-content::-webkit-scrollbar-thumb:hover,
    .error-list::-webkit-scrollbar-thumb:hover {
      background: #a8a8a8;
    }

    @media (max-width: 600px) {
      .import-results-dialog {
        min-width: 300px;
        max-width: 95vw;
        max-height: 85vh;
      }

      .dialog-header {
        padding: 16px;
      }

      .dialog-content {
        padding: 16px;
      }

      .dialog-actions {
        padding: 12px 16px;
      }

      .overall-stats {
        padding: 12px;
      }

      .close-button {
        width: 36px;
        height: 36px;
      }

      .results-table th,
      .results-table td {
        padding: 8px;
        font-size: 12px;
      }

      .table-cell {
        font-size: 12px;
      }

      .table-cell mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }

      .error-list {
        max-height: 200px;
      }
    }
  `]
})
export class ImportResultsDialogComponent {
  displayedColumns: string[] = ['tableName', 'processed', 'created', 'updated', 'errors'];

  constructor(
    public dialogRef: MatDialogRef<ImportResultsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImportResultsData
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  getStatusIcon(): string {
    if (this.data.errors.length === 0) {
      return 'check_circle';
    } else if (this.data.created > 0 || this.data.updated > 0) {
      return 'warning';
    } else {
      return 'error';
    }
  }

  getStatusIconClass(): string {
    if (this.data.errors.length === 0) {
      return 'success';
    } else if (this.data.created > 0 || this.data.updated > 0) {
      return 'warning';
    } else {
      return 'error';
    }
  }

  isSuccess(): boolean {
    return this.data.errors.length === 0;
  }
}