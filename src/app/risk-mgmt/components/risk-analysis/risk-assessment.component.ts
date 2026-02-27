import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { lastValueFrom } from 'rxjs';

import { RiskMgmtService } from '../../services/riskmgmt.service';
import { UploadResponseDTO } from '../../../asset-mgmt/services/facility.service';
import { UploadResultsDialogComponent } from '../../../asset-mgmt/components/facility/upload-results-dialog.component';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'risk-assessment-cards',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './risk-assessment.component.html',
  styleUrl: './risk-assessment.component.scss',
})
export class RiskAssessmentComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  uploading = false;

  constructor(
    private riskMgmtService: RiskMgmtService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  onHistoricalDataUpload() {
    // Create a hidden file input dynamically
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.onchange = (event: Event) => this.onFileSelected(event);
    input.click();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!this.isValidExcelFile(file)) {
        this.notificationService.showError('Please select a valid Excel file (.xlsx or .xls)');
        return;
      }

      // Validate file size (max 10MB)
      const maxSizeInMB = 10;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        this.notificationService.showError(`File size must be less than ${maxSizeInMB}MB`);
        return;
      }

      // Proceed with upload
      this.performUpload(file);
    }
  }

  private isValidExcelFile(file: File): boolean {
    const validExtensions = ['.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    return validExtensions.some(ext => fileName.endsWith(ext));
  }

  private async performUpload(file: File) {
    this.uploading = true;
    
    this.notificationService.showInfo(`Importing ${file.name}...`);

    try {
      const result = await lastValueFrom(this.riskMgmtService.uploadHistoricalData(file));
      
      this.uploading = false;
      
      // Show results dialog
      //this.showImportResults(result);
      this.notificationService.showSuccess('Import request submitted successfully');
      
    } catch (error) {
      this.uploading = false;
      console.error('Import error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.notificationService.showError(`Import failed: ${errorMessage}`);
    }
  }

  private showImportResults(result: UploadResponseDTO) {
    this.dialog.open(UploadResultsDialogComponent, {
      width: '600px',
      data: result
    });
  }
}