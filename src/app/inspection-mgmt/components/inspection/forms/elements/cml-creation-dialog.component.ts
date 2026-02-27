import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

import { CML } from '../../../../../core/model/cml';

/**
 * Interface for data potentially passed into the dialog (e.g., component name for context)
 */
interface CmlDialogData {
  componentName: string;
}

@Component({
  selector: 'app-cml-creation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>➕ Define New CML (Corrosion Monitoring Location)</h2>
    <mat-dialog-content class="mat-typography">
      <p class="text-sm text-gray-500 mb-4">
        Creating CML for Component: <strong>{{ data.componentName }}</strong>
      </p>
      
      <form [formGroup]="cmlForm" class="grid grid-cols-1 gap-4">
        
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>CML Tag/ID</mat-label>
          <input matInput formControlName="cmlTag" placeholder="e.g., CML-WELD-A-01" required>
          <mat-error *ngIf="cmlForm.get('cmlTag')?.hasError('required')">CML Tag is required</mat-error>
        </mat-form-field>
        
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Location Description</mat-label>
          <input matInput formControlName="location" placeholder="e.g., Weld Seam A, 10cm from base" required>
          <mat-error *ngIf="cmlForm.get('location')?.hasError('required')">Location is required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Nominal Thickness (mm)</mat-label>
          <input matInput type="number" formControlName="nominalThickness" required min="0.1">
          <mat-error *ngIf="cmlForm.get('nominalThickness')?.hasError('required')">Nominal Thickness is required</mat-error>
          <mat-error *ngIf="cmlForm.get('nominalThickness')?.hasError('min')">Must be greater than 0</mat-error>
        </mat-form-field>
        
      </form>
    </mat-dialog-content>
    
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" [disabled]="cmlForm.invalid" (click)="saveCML()">Save & Select</button>
    </mat-dialog-actions>
  `,
  styleUrls: ['./cml-creation-dialog.component.scss']
})
export class CmlCreationDialogComponent {
  cmlForm: FormGroup<{ [key in keyof Partial<CML>]: FormControl<any> }>;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CmlCreationDialogComponent, CML | undefined>,
    // Data injected from the component that opened the dialog
    @Inject(MAT_DIALOG_DATA) public data: CmlDialogData) {
		this.cmlForm = this.fb.group({
		    cmlTag: this.fb.control('', [Validators.required]),
		    locationDetails: this.fb.control('', [Validators.required]),
		    nominalThickness: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.1)]),
		}) as any; // The 'as any' bypasses the strict key check
  }

  saveCML(): void {
    if (this.cmlForm.valid) {
      // Return the new CML data object to the parent component
      this.dialogRef.close(this.cmlForm.value as CML);
    }
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}