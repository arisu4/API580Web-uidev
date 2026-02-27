/**
 * Common FileUploadComponent
 * 
 * Change History
 * ==============
 * 12 Dec, 2025: Created
 * 
 */
import { Component, ViewChild, ElementRef, Output, EventEmitter, Input } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon'; // Needed for <mat-icon>
import { MatButtonModule } from '@angular/material/button'; // Needed for <button mat-icon-button>
import { MatTooltipModule } from '@angular/material/tooltip'; // Needed for matTooltip
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; // Needed for <mat-spinner>
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common'; // Needed for the new @if control flow

import { UploadResultsDialogComponent } from '../../../asset-mgmt/components/facility/upload-results-dialog.component';
import { UploadResponseDTO } from '../../../asset-mgmt/services/facility.service';

import { Observable, lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-excel-uploader',
  imports: [
    CommonModule, 
    MatIconModule, 
    MatButtonModule, 
    MatTooltipModule, 
    MatProgressSpinnerModule,
	MatDialogModule
  ],
  templateUrl: './excel-uploader.component.html',
  styleUrls: ['./excel-uploader.component.scss']
})
export class ExcelUploaderComponent {

  // Existing properties and logic remain valid
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  @Input() uploadAction!: (file: File) => Observable<UploadResponseDTO>;
  
  @Output() uploadSuccess = new EventEmitter<UploadResponseDTO>();

  @Input() tooltipText: string = 'Upload Excel';
  @Input() maxSizeInMB: number = 10;
  @Input() isLoading: boolean = false;
  @Input() disabled: boolean = false;

  // The MatSnackBar service remains injectable
  constructor(private snackBar: MatSnackBar, private dialog: MatDialog) { }

  // --- Logic methods (unchanged) ---

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // 1. Validate file type
      if (!this.isValidExcelFile(file)) {
        this.showError('Please select a valid Excel file (.xlsx or .xls)');
        this.resetFileInput(input);
        return;
      }

      // 2. Validate file size
      const maxSizeInBytes = this.maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        this.showError(`File size must be less than ${this.maxSizeInMB}MB`);
        this.resetFileInput(input);
        return;
      }

	  // 2. Execute Upload Logic
	  await this.performUpload(file);    
    }
  }//end onFileSelected()

  private isValidExcelFile(file: File): boolean {
    const validExtensions = ['.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    const validMimeTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
    
    return validExtensions.some(ext => fileName.endsWith(ext)) || validMimeTypes.includes(file.type);
  }
  
  private async performUpload(file: File) {
      this.isLoading = true;
      this.showSnackBar(`Importing ${file.name}...`, 'info-snackbar', 2000);

      try {
        // Call the passed-in service method
        const result = await lastValueFrom(this.uploadAction(file));
        
        this.isLoading = false;
        this.reset();
        
        // Show results dialog
        this.showImportResults(result);
        
        // Notify parent that upload is done (e.g., to refresh lists)
        this.uploadSuccess.emit(result);

      } catch (error) {
        this.isLoading = false;
        this.reset();
        console.error('Import error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        this.showSnackBar(`Import failed: ${errorMessage}`, 'error-snackbar', 10000);
      }
    }//end performUpload()

    private showImportResults(result: UploadResponseDTO) {
      this.dialog.open(UploadResultsDialogComponent, {
        width: '600px',
        maxWidth: '90vw',
        data: result
      });
    }

  private showError(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
  
  public reset() {
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  private resetFileInput(input: HTMLInputElement) {
    input.value = '';
  }
  
  private showSnackBar(message: string, panelClass: string, duration: number = 5000) {
      this.snackBar.open(message, 'Close', {
        duration,
        panelClass: [panelClass],
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
  }
  
}