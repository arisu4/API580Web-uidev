import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

// Define the data structure passed *into* the dialog
export interface DialogData {
  currentUserId: string;
}

export interface RejectionData {
  rejectionReason: string;
  notes?: string;
}

@Component({
  selector: 'app-rejection-dialog',
  templateUrl: './rejection-dialog.component.html',
  styleUrls: ['./rejection-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ]
})
export class RejectionDialogComponent {
  
  // Data model for the input fields
  dataModel: RejectionData = {
    rejectionReason: '',
    notes: ''
  };

  constructor(
    public dialogRef: MatDialogRef<RejectionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {
  }

  onCancel(): void {
    // Close the dialog and return 'undefined' or null to the caller
    this.dialogRef.close();
  }

  onReject(): void {
    // Close the dialog and return the filled data model
    if (!this.dataModel.rejectionReason.trim()) {
      // Basic client-side validation
      alert("Rejection Reason is required.");
      return;
    }
    this.dialogRef.close(this.dataModel);
  }
}