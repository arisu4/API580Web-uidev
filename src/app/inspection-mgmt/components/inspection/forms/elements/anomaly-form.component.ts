// anomaly-entry-dialog.component.ts

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, 
	MatDialogActions } from '@angular/material/dialog';
	
// Angular Material Imports
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';

// Interface definitions (These should ideally be shared from your parent component)
interface FlawSizingData {
  measurementType: string;
  measurementValue: number | null;
}
interface AnomalyData {
  anomalyId: number;
  description: string;
  anomalyType: string;
  defectLocationDescription: string;
  severity: string;
  damageMechanism: string;
  recommendedAction: string;
  status: string;
  foundDate?: string;
  flawSizing: FlawSizingData[];
}
interface DialogData {
    anomaly: AnomalyData;
    isViewMode: boolean;
    severityOptions: string[];
    anomalyTypeOptions: string[];
}


@Component({
  selector: 'app-anomaly-entry-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
	MatDialogTitle,
	MatDialogContent,
	MatDialogActions,
	MatSnackBarModule
  ],
  styleUrl: './anomaly-form.component.scss',
  templateUrl: './anomaly-form.component.html',
})
export class AnomalyFormComponent implements OnInit {
  
  // Use inject for dependency injection
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AnomalyFormComponent>);
  public data: DialogData = inject(MAT_DIALOG_DATA);

  public anomalyForm!: FormGroup;
  public isViewMode: boolean = false;
  
  public severityOptions!: string[];
  public anomalyTypeOptions!: string[];

  ngOnInit(): void {
      this.isViewMode = this.data.isViewMode;
      this.severityOptions = this.data.severityOptions;
      this.anomalyTypeOptions = this.data.anomalyTypeOptions;
      
      this.initForm(this.data.anomaly);
    }

  /**
   * Initializes the form using the data passed to the dialog.
   */
  private initForm(anomaly: AnomalyData): void {
	const today = new Date().toISOString().split('T')[0];
	
      this.anomalyForm = this.fb.group({
          anomalyId: [anomaly.anomalyId, Validators.required],
          description: [anomaly.description, Validators.required],
          anomalyType: [anomaly.anomalyType, Validators.required],
          defectLocationDescription: [anomaly.defectLocationDescription],
          severity: [anomaly.severity, Validators.required],
          damageMechanism: [anomaly.damageMechanism],
          recommendedAction: [anomaly.recommendedAction],
          status: [anomaly.status || 'Open'],
		  foundDate: [anomaly.foundDate || today, Validators.required],
          flawSizing: this.fb.array<FormGroup>([])
      });

      // Populate Flaw Sizing FormArray
      if (anomaly.flawSizing && anomaly.flawSizing.length > 0) {
          anomaly.flawSizing.forEach(sizing => this.addFlawSizing(sizing));
      } else if (!this.isViewMode) {
          // Add a default empty sizing group if in creation mode
          this.addFlawSizing();
      }
      
      // Disable form controls in view mode
      if (this.isViewMode) {
          this.anomalyForm.disable();
      }
  }

  // --- FormArray Getters ---
  get flawSizing(): FormArray {
    return this.anomalyForm.get('flawSizing') as FormArray;
  }
  
  // --- Form Array Methods ---
  
  private createFlawSizingGroup(data?: FlawSizingData): FormGroup {
    return this.fb.group({
      measurementType: [data?.measurementType || 'Flaw Length', Validators.required],
      measurementValue: [data?.measurementValue || null, [Validators.min(0)]],
    });
  }

  addFlawSizing(data?: FlawSizingData): void {
    this.flawSizing.push(this.createFlawSizingGroup(data));
  }

  removeFlawSizing(index: number): void {
    if (!this.isViewMode) {
        this.flawSizing.removeAt(index);
    }
  }

  /**
   * Closes the dialog, passing the anomaly data back to the parent.
   */
  onSave() {
    if (this.anomalyForm.invalid) {
      this.anomalyForm.markAllAsTouched();
      return;
    }
    
    // Pass the full form value back.
    this.dialogRef.close({ anomalyData: this.anomalyForm.getRawValue() });
  }
  
  /**
   * Closes the dialog without saving.
   */
  onCancel(): void {
    this.dialogRef.close();
  }
}