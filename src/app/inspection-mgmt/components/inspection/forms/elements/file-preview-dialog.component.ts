// src/app/file-preview-dialog/file-preview-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Required for *ngIf, *ngFor
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';

import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import {InspectionService} from '../../../../services/inspection.service';
import {UploadedFile} from '../../../../../core/model/inspection';

@Component({
  selector: 'file-preview-dialog',
  templateUrl: './file-preview-dialog.component.html',
  styleUrls: ['./file-preview-dialog.component.css'],
  imports: [
      CommonModule, 
      MatDialogModule,
      MatButtonModule,
      MatIconModule,
      MatProgressSpinnerModule
    ]
})
export class FilePreviewDialogComponent implements OnInit {
  
  isLoading = true;
  fileUrl: SafeUrl | null = null;
  errorMessage: string | null = null;
  
  // Use to check file type for display logic
  isImage = false;
  isPdf = false;
  isExcel = false;

  constructor(
    public dialogRef: MatDialogRef<FilePreviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UploadedFile,
    private sanitizer: DomSanitizer,
    private inspectionService: InspectionService // Service to call backend API
  ) {}

  ngOnInit(): void {
    this.loadFileContent();
  }

  loadFileContent(): void {
    this.isLoading = true;
    this.isImage = this.data.contentType.startsWith('image/');
    this.isPdf = this.data.contentType === 'application/pdf';
	this.isExcel = this.data.contentType.includes('excel') || 
					this.data.contentType.includes('spreadsheet');

    // 1. Call the backend API to fetch the binary file content
    this.inspectionService.getFileContent(this.data.fileId)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (blob: Blob) => {
          // 2. Create a URL for the Blob object
          const url = URL.createObjectURL(blob);
          
          // 3. Sanitize the URL to make it safe for Angular (critical for iframes)
          this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        },
        error: (err) => {
          console.error('Failed to load file content:', err);
          this.errorMessage = 'Failed to load file content. The file might be corrupted or the size limit exceeded.';
        }
      });
  }

  // Close the dialog when the user clicks outside or the button
  onClose(): void {
    this.dialogRef.close();
  }
}