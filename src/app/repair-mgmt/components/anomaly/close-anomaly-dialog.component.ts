import { Component, Inject, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

/**
 * Dialog component that enforces mandatory engineer comments before closing an anomaly.
 */
@Component({
  // Note: The selector is usually not used directly when opened via MatDialog.
  selector: 'app-close-anomaly-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './close-anomaly-dialog.component.html',
  styleUrl: './close-anomaly-dialog.component.scss'

})
export class CloseAnomalyDialogComponent {
  // Inject dependencies using the inject function (Angular 14+)
  private dialogRef = inject(MatDialogRef<CloseAnomalyDialogComponent>);
  private fb = inject(FormBuilder);
  // Inject the data passed when the dialog was opened
  public data = inject<{ anomalyId: number }>(MAT_DIALOG_DATA);

  // Form group to manage the comment input and validation
  closeForm = this.fb.group({
    // The comment field is required and must meet a minimum length
    engineerComment: ['', [Validators.required, Validators.minLength(20)]]
  });

  /**
   * Called when the user clicks 'Submit & Close'.
   * Closes the dialog and returns the comment value (string).
   */
  onSubmit(): void {
    if (this.closeForm.valid) {
      // Pass the comment back to the component that opened the dialog
      this.dialogRef.close(this.closeForm.value.engineerComment);
    }
  }

  /**
   * Called when the user clicks 'Cancel'.
   * Closes the dialog, returning 'false' to indicate cancellation.
   */
  onCancel(): void {
    this.dialogRef.close(false); 
  }
}
