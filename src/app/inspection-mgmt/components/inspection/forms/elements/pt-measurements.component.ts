import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
	
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import { InspectionData } from '../../../../../core/model/inspection';

@Component({
  selector: 'pt-measurements-table',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule
  ],
  styleUrl: '../inspection-form.scss',
  templateUrl: './pt-measurements.component.html',
})
export class PTMeasurementsComponent implements OnInit {
  @Input({ required: true }) inspectionForm!: FormGroup;
  @Input() isViewMode: boolean = false;

  /**
   * Setter to handle data arriving after the DB call finishes.
   * PT data often maps to 'inspectionDataList' in the base report.
   */
  @Input() set initialData(data: InspectionData[] | undefined) {
    if (data && data.length > 0) {
      this.populateExistingData(data);
    }
  }
  
  private fb = inject(FormBuilder);

  ngOnInit(): void {
    // 1. Dynamically add the control to the parent if missing
    if (!this.inspectionForm.contains('ptIndications')) {
      this.inspectionForm.addControl('ptIndications', this.fb.array([]));
    }

    // 2. Initialize with one empty row if creating a new report
    if (!this.isViewMode && this.ptIndications.length === 0) {
      this.addIndication();
    }

    if (this.isViewMode) {
      this.ptIndications.disable();
    }
  }
  
  get ptIndications(): FormArray {
    return this.inspectionForm.get('ptIndications') as FormArray;
  }

  private populateExistingData(data: InspectionData[]): void {
    if (!this.inspectionForm.contains('ptIndications')) {
      this.inspectionForm.addControl('ptIndications', this.fb.array([]));
    }
    
    this.ptIndications.clear();
    data.forEach(item => {
      this.ptIndications.push(this.createIndicationGroup(item));
    });

    if (this.isViewMode) {
      this.ptIndications.disable();
    }
  }
  
  /**
   * Creates a PT row. Unlike UT, PT uses specific fields like 
   * 'indicationType' and 'evaluation' inside the readings blob.
   */
  private createIndicationGroup(data?: InspectionData): FormGroup {
      return this.fb.group({
          inspectionDataId: [data?.inspectionDataId || null],
          cmlTag: [data?.cmlTag || '', Validators.required], // Used as "Location/Part ID"
          indicationType: [data?.measurementReadings?.['type'] || 'Linear'],
          length: [data?.measurementReadings?.['length'] || null, [Validators.min(0)]],
          width: [data?.measurementReadings?.['width'] || null, [Validators.min(0)]],
          evaluation: [data?.measurementReadings?.['evaluation'] || 'Accept'],
          anomalies: this.fb.array(data?.anomalies || [])
      });
  }

  addIndication(data?: InspectionData) {
    this.ptIndications.push(this.createIndicationGroup(data));
  }

  removeIndication(index: number): void {
    if (!this.isViewMode && this.ptIndications.length > 0) {
      this.ptIndications.removeAt(index);
    }
  }

  /**
   * Excel Paste Support for PT:
   * Col 0: Location, Col 1: Type, Col 2: Length, Col 3: Width, Col 4: Evaluation
   */
  onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text');
    if (!pastedText || this.isViewMode) return;

    const rows = pastedText.split(/\r?\n/);
    rows.forEach((row, rowIndex) => {
      if (!row.trim()) return;
      const columns = row.split('\t'); 
      const targetIndex = index + rowIndex;

      if (targetIndex >= this.ptIndications.length) {
        this.addIndication();
      }
      
      const rowGroup = this.ptIndications.at(targetIndex) as FormGroup;
      if (columns[0]) rowGroup.get('cmlTag')?.setValue(columns[0].trim());
      if (columns[1]) rowGroup.get('indicationType')?.setValue(columns[1].trim());
      if (columns[2]) rowGroup.get('length')?.setValue(columns[2].trim());
      if (columns[3]) rowGroup.get('width')?.setValue(columns[3].trim());
      if (columns[4]) rowGroup.get('evaluation')?.setValue(columns[4].trim());
    });
  }
}