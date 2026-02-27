import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTableModule } from '@angular/material/table';
import { JobHistoryDTO } from '../../services/job-history.service';

interface EntityUploadStatus {
  entityName: string;
  totalRows: number;
  successCount: number;
  updateCount: number;
  errorCount: number;
  errors: string[];
}

interface UploadResponseDTO {
  message: string;
  entityStatuses: EntityUploadStatus[];
}

@Component({
  selector: 'app-job-details-dialog',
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
    <div class="job-details-dialog">
      <!-- Header with close button -->
      <div class="dialog-header">
        <h2 mat-dialog-title class="dialog-title">
          <mat-icon [class]="getStatusIconClass()">{{ getStatusIcon() }}</mat-icon>
          <span>Job Details: {{ data.name }}</span>
        </h2>
        <button mat-icon-button (click)="onClose()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="dialog-content">
        <!-- Status Details Section -->
        <div class="status-details-section" *ngIf="statusDetail">
          <!-- Top level message -->
          <div class="top-message" [class]="getMessageClass()">
            <mat-icon>{{ getMessageIcon() }}</mat-icon>
            <span>{{ statusDetail.message }}</span>
          </div>

          <!-- Entity Status Table -->
          <div class="stats-table-container" *ngIf="statusDetail.entityStatuses && statusDetail.entityStatuses.length > 0">
            <h3 class="section-title">Processing Summary</h3>
            <table mat-table [dataSource]="statusDetail.entityStatuses" class="stats-table">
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
              *ngFor="let status of statusDetail.entityStatuses" 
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
        </div>

        <!-- No Status Detail Available -->
        <div class="no-details" *ngIf="!statusDetail">
          <mat-icon>info</mat-icon>
          <p>No detailed status information available yet.</p>
          <p class="hint">Details will be available once the job completes processing.</p>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onClose()">Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .job-details-dialog {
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
      font-size: 24px;
      width: 24px;
      height: 24px;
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

    .dialog-title mat-icon.info {
      color: #2196f3;
    }

    .close-button {
      color: #666;
      flex-shrink: 0;
    }

    .close-button:hover {
      color: #333;
    }

    .dialog-content {
      padding: 16px;
      overflow-x: hidden;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }

    .section-title {
      margin: 16px 0 12px 0;
      color: #333;
      font-size: 16px;
      font-weight: 600;
    }

    .status-details-section {
      padding: 0;
    }

    .top-message {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 16px;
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
      background-color: #e8f5e9;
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

    .stats-table-container {
      margin-bottom: 16px;
      overflow-x: auto;
      overflow-y: hidden;
    }

    .stats-table {
      width: 100%;
      min-width: 400px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      table-layout: fixed;
    }

    .stats-table th {
      background-color: #f5f5f5;
      font-weight: 600;
      color: #333;
      padding: 12px 8px;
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
      padding: 12px 8px;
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
      gap: 8px;
      justify-content: flex-start;
      min-width: 0;
      overflow: hidden;
    }

    .entity-cell mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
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
      margin-bottom: 8px;
      overflow: hidden;
    }

    .error-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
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
      padding-right: 8px;
      margin-right: -8px;
    }

    .error-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 0;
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
      font-size: 20px;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .error-item span {
      flex: 1;
      font-size: 13px;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
      hyphens: auto;
      min-width: 0;
    }

    .no-details {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      color: #666;
      text-align: center;
    }

    .no-details mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
      opacity: 0.5;
      color: #2196f3;
    }

    .no-details p {
      margin: 8px 0;
      font-size: 14px;
    }

    .no-details .hint {
      font-size: 12px;
      color: #999;
    }

    @media (max-width: 768px) {
      .job-details-dialog {
        min-width: 320px;
        max-width: 95vw;
        max-height: 95vh;
      }

      .info-grid {
        grid-template-columns: 1fr;
      }

      .stats-table {
        min-width: 320px;
      }

      .stats-table th,
      .stats-table td {
        padding: 8px 4px;
        font-size: 12px;
      }
    }
  `]
})
export class JobDetailsDialogComponent {
  displayedColumns: string[] = ['entityName', 'totalRows', 'created', 'updated', 'errors'];
  statusDetail: UploadResponseDTO | null = null;

  constructor(
    public dialogRef: MatDialogRef<JobDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: JobHistoryDTO
  ) {
    // Parse statusDetail if it's a JSON string
    if (data.statusDetail) {
      try {
        this.statusDetail = typeof data.statusDetail === 'string' 
          ? JSON.parse(data.statusDetail) 
          : data.statusDetail;
      } catch (e) {
        console.error('Failed to parse status detail:', e);
      }
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'COMPLETED': return 'status-completed';
      case 'FAILED': return 'status-failed';
      case 'PROCESSING': return 'status-processing';
      case 'SUBMITTED': return 'status-submitted';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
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
    if (!this.statusDetail) {
      return this.getJobStatusIcon();
    }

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

  getJobStatusIcon(): string {
    switch(this.data.status) {
      case 'COMPLETED': return 'check_circle';
      case 'FAILED': return 'error';
      case 'PROCESSING': return 'hourglass_empty';
      case 'SUBMITTED': return 'schedule';
      case 'CANCELLED': return 'cancel';
      default: return 'info';
    }
  }

  getStatusIconClass(): string {
    if (!this.statusDetail) {
      return this.getJobStatusIconClass();
    }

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

  getJobStatusIconClass(): string {
    switch(this.data.status) {
      case 'COMPLETED': return 'success';
      case 'FAILED': return 'error';
      case 'PROCESSING': return 'warning';
      case 'SUBMITTED': return 'info';
      default: return 'info';
    }
  }

  getMessageIcon(): string {
    return this.getStatusIcon();
  }

  getMessageClass(): string {
    return this.getStatusIconClass();
  }

  hasErrors(): boolean {
    return this.statusDetail?.entityStatuses?.some(status => status.errors && status.errors.length > 0) || false;
  }

  private getTotalErrors(): number {
    if (!this.statusDetail?.entityStatuses) return 0;
    return this.statusDetail.entityStatuses.reduce((total, status) => total + status.errorCount, 0);
  }

  private getTotalSuccess(): number {
    if (!this.statusDetail?.entityStatuses) return 0;
    return this.statusDetail.entityStatuses.reduce((total, status) => total + status.successCount + status.updateCount, 0);
  }
}
