/**
 * Inspection Attachments
 * 
 * Change History
 * =============
 * 02 Jan, 2026: Added Drag and Drop support
 * 26 Dec, 2025: Moved file preview here
 */

import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';

import { FilePreviewDialogComponent } from './file-preview-dialog.component';
import { UploadedFile } from '../../../../../core/model/inspection';
import { DragDropDirective } from '../drag-drop.directive';

@Component({
  selector: 'inspection-attachments',
  standalone: true,
  templateUrl: './inspection-attachments.component.html',
  styleUrls: ['./inspection-attachments.component.scss'],
  imports: [
    CommonModule, DecimalPipe, 
    MatListModule, MatIconModule, MatButtonModule,
    DragDropDirective
  ]
})
export class InspectionAttachmentsComponent {
  
  private dialog = inject(MatDialog);

  @Input() isViewMode: boolean = false;
  @Input() uploadedFiles: UploadedFile[] = [];
  @Input() filesToUpload: File[] = [];

  @Output() fileSelected = new EventEmitter<Event>();
  @Output() filesDropped = new EventEmitter<FileList>(); // New output for dropped files
  @Output() fileRemoved = new EventEmitter<number>();
  
  onPreviewClick(file: UploadedFile): void {
    this.dialog.open(FilePreviewDialogComponent, {
      width: '80%',
      height: '80%',
      data: {
        fileId: file.fileId,
        fileName: file.fileName,
        contentType: file.contentType
      }
    });
  }

  onNewFileSelected(event: Event): void {
    this.fileSelected.emit(event);
  }

  onFileDropped(files: FileList): void {
    this.filesDropped.emit(files);
  }
  
  onFileRemove(index: number): void {
    this.fileRemoved.emit(index);
  }
}