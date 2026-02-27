import { Component, Inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="confirmation-dialog">
      <div class="dialog-header">
        <mat-icon class="warning-icon">warning</mat-icon>
        <h2 mat-dialog-title>{{ data.title }}</h2>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <p>{{ data.message }}</p>
      </div>
      
      <div mat-dialog-actions class="dialog-actions">
        <button 
          mat-raised-button 
          #cancelButton
          (click)="onCancel()"
          class="cancel-button">
          {{ data.cancelText || 'Cancel' }}
        </button>
        <button 
          mat-raised-button 
          (click)="onConfirm()"
          class="confirm-button">
          {{ data.confirmText || 'Delete' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirmation-dialog {
      min-width: 300px;
      max-width: 500px;
    }
    
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      
      .warning-icon {
        color: #ff9800;
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: #333;
      }
    }
    
    .dialog-content {
      margin-bottom: 24px;
      
      p {
        margin: 0;
        font-size: 16px;
        line-height: 1.5;
        color: #666;
      }
    }
    
    .dialog-actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      padding: 0;
      margin: 0;
      
      .cancel-button,
      .confirm-button {
        min-width: 100px;
        background-color: #757575;
        color: white;
        
        &:hover {
          background-color: #616161;
        }
        
        &:focus {
          background-color: #616161;
          outline: 2px solid #2196f3;
          outline-offset: 2px;
        }
      }
      
      .cancel-button {
        background-color: #9e9e9e;
        
        &:hover {
          background-color: #757575;
        }
        
        &:focus {
          background-color: #757575;
        }
      }
    }
  `]
})
export class ConfirmationDialogComponent implements AfterViewInit {
  @ViewChild('cancelButton') cancelButton!: ElementRef;

  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
  ) {}

  ngAfterViewInit(): void {
    // Focus the cancel button by default
    setTimeout(() => {
      if (this.cancelButton) {
        this.cancelButton.nativeElement.focus();
      }
    }, 100);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
