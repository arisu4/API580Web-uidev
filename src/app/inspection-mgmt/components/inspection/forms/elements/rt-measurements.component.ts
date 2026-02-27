/**
 * RT Profile Measurement Table
 * Specialized for Pipe Wall Thickness & Corrosion Monitoring
 * 
 * Change History
 * =============
 * 30 Dec, 2025: Revised for Min/Max/Nominal/OD/Wall Loss
 */

import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
	
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import { InspectionData } from '../../../../../core/model/inspection';

@Component({
  selector: 'rt-measurements-table',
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
  styleUrl: './rt-measurements.component.scss',
  templateUrl: './rt-measurements.component.html',
})
export class RTMeasurementsComponent implements OnInit {
  @Input({ required: true }) inspectionForm!: FormGroup;
  @Input() isViewMode: boolean = false;
  
  @Input() set initialData(data: InspectionData[] | undefined) {
    if (data && data.length > 0) {
      this.populateExistingData(data);
    }
  }
  
  private fb = inject(FormBuilder);

  ngOnInit(): void {
    if (!this.inspectionForm.contains('thicknessReadings')) {
      this.inspectionForm.addControl('thicknessReadings', this.fb.array([]));
    }

    if (!this.isViewMode && this.thicknessReadings.length === 0) {
      this.addReading();
    }
  }
  
  get thicknessReadings(): FormArray {
      return this.inspectionForm.get('thicknessReadings') as FormArray;
  }
  
  /**
   * KPI: Finds the highest % wall loss across all readings
   */
  get maxWallLoss(): number | null {
    const controls = this.thicknessReadings.controls;
    if (controls.length === 0) return null;
    
    const losses = controls.map(ctrl => this.calculateLoss(ctrl));
    return Math.max(...losses);
  }

  /**
   * KPI: Average remaining thickness across the inspection run
   */
  get avgRemainingWall(): number | null {
    const readings = this.thicknessReadings.getRawValue();
    const values = readings
      .map((r: any) => r.measurementReadings?.minThk)
      .filter((v: any) => v !== null && v !== '' && !isNaN(Number(v)));
    
    if (values.length === 0) return null;
    return values.reduce((a: number, b: number) => Number(a) + Number(b), 0) / values.length;
  }

  /**
   * Wall Loss Formula: ((Nominal - Min) / Nominal) * 100
   */
  calculateLoss(group: AbstractControl): number {
    const m = group.get('measurementReadings')?.value;
    const min = Number(m?.minThk);
    const nominal = Number(m?.nominalThk);

    if (!min || !nominal || nominal <= 0) return 0;
    
    const loss = ((nominal - min) / nominal) * 100;
    return loss > 0 ? Math.round(loss) : 0;
  }

  private createReadingGroup(data?: InspectionData): FormGroup {
    // Use type casting to 'any' temporarily or bracket notation 
    // to bypass the strict interface check if 'remarks' isn't defined in the Model
    const dataAny = data as any; 

    return this.fb.group({
      inspectionDataId: [data?.inspectionDataId || null],
      cmlTag: [data?.cmlTag || '', Validators.required], 
      remarks: [dataAny?.remarks || ''], // Changed to dataAny to avoid TS error
      measurementType: ['RT-Profile'],
      measurementUnit: ['mm'],
      measurementReadings: this.fb.group({
        minThk: [data?.measurementReadings?.['minThk'] ?? null, [Validators.min(0)]],
        maxThk: [data?.measurementReadings?.['maxThk'] ?? null, [Validators.min(0)]],
        nominalThk: [data?.measurementReadings?.['nominalThk'] ?? null, [Validators.min(0)]],
        pipeOd: [data?.measurementReadings?.['pipeOd'] ?? null, [Validators.min(0)]]
      })
    });
  }

  addReading(data?: InspectionData) {
    this.thicknessReadings.push(this.createReadingGroup(data));
  }

  removeReading(index: number): void {
    if (!this.isViewMode) {
      this.thicknessReadings.removeAt(index);
    }
  }

  private populateExistingData(data: InspectionData[]) {
    this.thicknessReadings.clear();
    data.forEach(item => this.addReading(item));

    if (this.isViewMode) {
      this.thicknessReadings.disable();
    }
  }

  /**
   * Excel-Friendly Paste Mapping:
   * Col 0: Tag/Location
   * Col 1: Min(mm)
   * Col 2: Max(mm)
   * Col 3: Nominal(mm)
   * Col 4: Pipe OD(mm)
   * Col 5: Remarks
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

      if (targetIndex >= this.thicknessReadings.length) {
        this.addReading();
      }
      
      const rowGroup = this.thicknessReadings.at(targetIndex) as FormGroup;
      const readings = rowGroup.get('measurementReadings') as FormGroup;
      
      if (columns[0]) rowGroup.get('cmlTag')?.setValue(columns[0].trim());
      if (columns[1]) readings.get('minThk')?.setValue(columns[1].trim());
      if (columns[2]) readings.get('maxThk')?.setValue(columns[2].trim());
      if (columns[3]) readings.get('nominalThk')?.setValue(columns[3].trim());
      if (columns[4]) readings.get('pipeOd')?.setValue(columns[4].trim());
      if (columns[5]) rowGroup.get('remarks')?.setValue(columns[5].trim());
    });
  }
}