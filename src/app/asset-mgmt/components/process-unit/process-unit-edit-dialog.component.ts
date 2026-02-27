import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProcessUnitData, ProcessUnitService } from '../../services/process-unit.service';
import { FacilityService, FacilityDisplayData } from '../../services/facility.service';
import { ViewSettingService } from '../../../system-mgmt/services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-process-unit-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './process-unit-edit-dialog.component.html',
  styleUrls: ['./process-unit-edit-dialog.component.scss']
})
export class ProcessUnitEditDialogComponent implements OnInit {
  processUnit!: ProcessUnitData;
  processUnitForm!: FormGroup;
  loading = false;
  facilities$!: Observable<FacilityDisplayData[]>;
  displayNames: Map<string, string> = new Map();

  constructor(
    private fb: FormBuilder,
    private processUnitService: ProcessUnitService,
    private facilityService: FacilityService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    public dialogRef: MatDialogRef<ProcessUnitEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { processUnit: ProcessUnitData }
  ) {
    this.processUnit = data.processUnit;
  }

  ngOnInit(): void {
    this.loadViewConfiguration();
    this.initializeForm();
    this.loadFacilities();
  }

  private loadViewConfiguration(): void {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('processunit', userId)
      .subscribe({
        next: (viewConfig) => {
          // Create a mapping of field keys to display names
          viewConfig.columns.forEach(col => {
            this.displayNames.set(col.key, col.displayName);
          });
        },
        error: (error) => {
          console.error('Error loading view configuration:', error);
          // Continue with default names
        }
      });
  }

  getDisplayName(fieldKey: string, defaultName: string): string {
    return this.displayNames.get(fieldKey) || defaultName;
  }

  private initializeForm(): void {
    this.processUnitForm = this.fb.group({
      unitName: [this.processUnit.unitName || '', [Validators.required]],
      description: [this.processUnit.description || ''],
      areaName: [this.processUnit.areaName || ''],
      facilityId: [this.processUnit.facilityId || null, [Validators.required]],
      operatingConditionPressure: [this.processUnit.operatingConditionPressure || ''],
      operatingConditionTemperature: [this.processUnit.operatingConditionTemperature || '']
    });
  }

  private loadFacilities(): void {
    this.facilities$ = this.facilityService.getAllFacilities();
  }

  onSubmit(): void {
    if (this.processUnitForm.valid && !this.loading) {
      this.loading = true;
      const formData = this.processUnitForm.value;
      
      // Close with the updated data
      this.dialogRef.close({
        action: 'submit',
        data: {
          unitId: this.processUnit.unitId,
          ...formData
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close({ action: 'cancel' });
  }
}
