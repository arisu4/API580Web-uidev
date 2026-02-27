/**
 * UT Measurement Table
 * 
 * Change History
 * =============
 * 03 Jan, 2026: Support multiple measurement columns
 * 27 Dec, 2025: Created
 */

import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, FormControl, ReactiveFormsModule } from '@angular/forms';
	
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import { InspectionData } from '../../../../../core/model/inspection';

@Component({
  selector: 'ut-measurements-table',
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
  styleUrl: './ut-measurements.component.scss',
  templateUrl: './ut-measurements.component.html',
})
export class UTMeasurementsComponent implements OnInit {
  @Input({ required: true }) inspectionForm!: FormGroup;
  @Input() isViewMode: boolean = false;
  @Input() set initialData(data: InspectionData[] | undefined) {
    if (data && data.length > 0) {
      this.populateExistingData(data);
    }
  }
  
  private fb = inject(FormBuilder);

  ngOnInit(): void {
    // Safety check: if form arrives empty, initialize at least one row if not in view mode
    if (!this.isViewMode && this.thicknessReadings && this.thicknessReadings.length === 0) {
      this.addReading();
    }

    if (this.isViewMode) {
      this.thicknessReadings?.disable();
    }
  }
  
  /**
   * Safe getter for the FormArray. 
   * The '?' prevents runtime crashes if the parent hasn't finished init.
   */
  get thicknessReadings(): FormArray {
      return this.inspectionForm?.get('thicknessReadings') as FormArray;
  }
  
  getMeasurements(index: number): FormArray {
      return this.thicknessReadings.at(index).get('measurementReadings') as FormArray;
  }
  
  /**
   * Generates a single row for the table with dynamic measurement columns.
   * Supports the new 'feature' field and dynamic 'measurementReadings' FormArray.
   */
  private createReadingGroup(data?: any): FormGroup {
    const measurements = this.fb.array<FormGroup>([]);

    // 1. Determine the source of readings
    let readingsSource: any[] = [];

    if (data?.measurementReadings) {
      if (Array.isArray(data.measurementReadings)) {
        // If it's already an array (unlikely from your current Java DTO)
        readingsSource = data.measurementReadings;
      } else {
        // It's a Map from the Java Backend: {"0": 0.55, "90": 0.52}
        // Convert Map entries to the UI Array format
        readingsSource = Object.entries(data.measurementReadings).map(([key, val]) => ({
          label: key.includes('°') ? key : `${key}°`, // Ensure degree symbol for UI
          value: val
        }));
      }
    }

    // 2. If no data from DB, use the 4 standard quadrants
    if (readingsSource.length === 0) {
      readingsSource = [
        { label: '0°', value: null },
        { label: '90°', value: null },
        { label: '180°', value: null },
        { label: '270°', value: null }
      ];
    }

    // 3. Populate the measurements FormArray
    readingsSource.forEach((m: any) => {
      measurements.push(
        this.fb.group({
          label: [m.label || '', Validators.required],
          value: [m.value ?? null, [Validators.min(0)]]
        })
      );
    });

    // 4. Return the main row FormGroup
    return this.fb.group({
      inspectionDataId: [data?.inspectionDataId || null],
      cmlId: [data?.cmlId || null],
      feature: [data?.feature || ''], 
      cmlTag: [data?.cmlTag || '', Validators.required],
      remarks: [data?.remarks || ''], // Don't forget to add remarks here!
      measurementType: [data?.measurementType || 'UT-Digital'],
      measurementUnit: [data?.measurementUnit || 'in'],
      scanCoveragePercent: [data?.scanCoveragePercent || null],
      measurementReadings: measurements,
      anomalies: this.fb.array(data?.anomalies || [])
    });
  }//end createReadingGroup()
  
  addDegreeColumn(rowIndex: number) {
      const measurements = this.getMeasurements(rowIndex);
      if (measurements.length < 8) {
        measurements.push(this.fb.group({
          label: ['New°'],
          value: [null, [Validators.min(0)]]
        }));
      }
    }

    removeDegreeColumn(rowIndex: number, colIndex: number) {
      const measurements = this.getMeasurements(rowIndex);
      if (measurements.length > 1) {
        measurements.removeAt(colIndex);
      }
    }

  addReading(data?: InspectionData) {
    if (this.thicknessReadings) {
      this.thicknessReadings.push(this.createReadingGroup(data));
    }
  }

  removeReading(index: number): void {
    if (!this.isViewMode && this.thicknessReadings) {
      this.thicknessReadings.removeAt(index);
    }
  }

  //Support for copy/paste into measurement fields
  onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text');
    if (!pastedText || this.isViewMode) return;
	
    const rows = pastedText.split(/\r?\n/);
	    
    rows.forEach((row, rowIndex) => {
      const trimmedRow = row.trim();
      if (!trimmedRow) return;
      
      // THE FIX: Split by Tab (\t) OR 2 or more spaces ( {2,})
      // This stops the whole line from dumping into columns[0]
      const columns = trimmedRow.split(/\t| {2,}/); 
	  
      const targetIndex = index + rowIndex;

      if (targetIndex >= this.thicknessReadings.length) {
        this.addReading();
      }
      
      const rowGroup = this.thicknessReadings.at(targetIndex) as FormGroup;
      const readingsArray = rowGroup.get('measurementReadings') as FormArray;

      // 1. Column 0 -> Feature
      if (columns.length > 0) {
        rowGroup.get('feature')?.setValue(columns[0].trim());
      }

      // 2. Column 1 -> CML Tag
      if (columns.length > 1) {
        rowGroup.get('cmlTag')?.setValue(columns[1].trim());
      }

      // 3. Columns 2+ -> Measurements
      for (let i = 2; i < columns.length; i++) {
        const val = columns[i]?.trim();
        if (val === undefined || val === '') continue;

        const measurementIdx = i - 2;

        // Auto-add columns if needed
        if (measurementIdx >= readingsArray.length && readingsArray.length < 8) {
          this.addDegreeColumn(targetIndex);
        }

        const mGroup = readingsArray.at(measurementIdx) as FormGroup;
        if (mGroup) {
          // We set the value as a number if possible, else keep as string for validation
          const numVal = Number(val);
          mGroup.get('value')?.setValue(isNaN(numVal) ? val : numVal);
        }
      }
    });

    this.inspectionForm.markAsDirty();
  }//end onPaste()

  
  private populateExistingData(data: InspectionData[]) {
    // 1. Safety Check: Ensure the FormArray exists in the parent form
    if (!this.inspectionForm.contains('thicknessReadings')) {
      this.inspectionForm.addControl('thicknessReadings', this.fb.array([]));
    }

    const array = this.thicknessReadings;
    
    // 2. Clear previous rows to prevent duplicates on multi-loads
    array.clear();

    // 3. Transform DB rows into FormGroups
    data.forEach(item => {
      const rowGroup = this.createReadingGroup(item);
      array.push(rowGroup);
    });

    // 4. Match state (if the whole form is disabled, disable the new rows)
    if (this.isViewMode) {
      array.disable();
    }
  }//end populateExistingData
  
  /**
   * Calculates the absolute minimum value across all CMLs and all degrees.
   * Returns null if no readings exist.
   */
    get minReading(): number | null {
      let minVal: number | null = null;
      this.thicknessReadings.controls.forEach(group => {
        const readings = (group.get('measurementReadings') as FormArray).value;
        readings.forEach((m: any) => {
          if (m.value !== null && m.value !== '' && !isNaN(m.value)) {
            if (minVal === null || m.value < minVal) minVal = m.value;
          }
        });
      });
      return minVal;
    }//getMinReadings()
  
}//end UTMeasurementComponent