import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { InspectionService } from '../../../../services/inspection.service';
import { BaseInspectionReport } from '../../../../../core/model/inspection';

@Component({
  selector: 'upload-report',
  templateUrl: './report-upload.component.html',
  styleUrls: ['./report-upload.component.scss'],
  imports: [
    CommonModule, DecimalPipe, 
    MatListModule, MatIconModule, MatButtonModule, MatSnackBarModule,
	MatProgressSpinnerModule
  ]
})
export class ReportUploadComponent {
  private inspectionService = inject(InspectionService);
  private snackBar = inject(MatSnackBar);

  loading = false;
  uploadFile: File | null = null;

  @Input() isViewMode: boolean = false;
  
  // Emits the parsed report back to the parent component
  @Output() onReportParsed = new EventEmitter<any>(); 

  onNewFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.uploadFile = file;
    }
  }

  onFileRemove(): void {
    this.uploadFile = null;
  }

  triggerDataParsing(): void {
    if (!this.uploadFile) return;

    this.loading = true;
    this.inspectionService.uploadAndParseData(this.uploadFile).subscribe({
      next: (baseReport: BaseInspectionReport) => {
          // Notify parent component with the parsed data
          this.onReportParsed.emit(baseReport);
          this.snackBar.open('File parsed successfully', 'Close', { duration: 3000 });
      }, 
      error: (err) => {
          this.loading = false;
          this.snackBar.open(`Parsing failed: ${err.message}`, 'Dismiss', { duration: 5000 });
      }, 
      complete: () => this.loading = false
    });
  }
}