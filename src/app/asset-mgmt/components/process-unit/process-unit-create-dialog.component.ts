import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProcessUnitService, ProcessUnitDTO } from '../../services/process-unit.service';
import { FacilityService, FacilityDisplayData } from '../../services/facility.service';
import { FacilitySelectionService } from '../../services/facility-selection.service';
import { ViewSettingService } from '../../../system-mgmt/services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';

export type ProcessUnitCreateData = Omit<ProcessUnitDTO, 'unitId'>;

@Component({
  selector: 'app-process-unit-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './process-unit-create-dialog.component.html',
  styleUrls: ['./process-unit-create-dialog.component.scss']
})
export class ProcessUnitCreateDialogComponent implements OnInit {
  createForm: FormGroup;
  facilities: FacilityDisplayData[] = [];
  isSubmitting = false;
  selectedFacility: FacilityDisplayData | null = null;
  displayNames: Map<string, string> = new Map();

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ProcessUnitCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private processUnitService: ProcessUnitService,
    private facilityService: FacilityService,
    private facilitySelectionService: FacilitySelectionService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.createForm = this.fb.group({
      unitName: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      areaName: [''],
      facilityId: ['', [Validators.required]],
      operatingConditionPressure: [''],
      operatingConditionTemperature: ['']
    });
  }

  ngOnInit() {
    this.loadViewConfiguration();
    this.initializeFacilityDropdown();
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

  private initializeFacilityDropdown() {
    // Check if a facility is currently selected
    this.selectedFacility = this.facilitySelectionService.getCurrentSelection();
    
    if (this.selectedFacility) {
      // If a facility is selected, populate dropdown with just that facility and pre-select it
      this.facilities = [this.selectedFacility];
      this.createForm.patchValue({
        facilityId: this.selectedFacility.facilityId
      });
    } else {
      // If no facility is selected, load all facilities from API
      this.loadAllFacilities();
    }
  }

  private loadAllFacilities() {
    this.facilityService.getAllFacilities().subscribe({
      next: (facilities) => {
        this.facilities = facilities;
      },
      error: (error) => {
        console.error('Error loading facilities:', error);
        this.snackBar.open('Unable to load facilities. Please refresh and try again.', 'Close', {
          duration: 5000
        });
        this.facilities = [];
      }
    });
  }

  onSubmit() {
    if (this.createForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const formValue = this.createForm.value;
      const processUnitData: ProcessUnitCreateData = {
        unitName: formValue.unitName,
        description: formValue.description || undefined,
        areaName: formValue.areaName || undefined,
        facilityId: Number(formValue.facilityId),
        operatingConditionPressure: formValue.operatingConditionPressure || undefined,
        operatingConditionTemperature: formValue.operatingConditionTemperature || undefined
      };

      this.processUnitService.createProcessUnit(processUnitData).subscribe({
        next: (result) => {
          this.snackBar.open(`Process unit "${result.unitName}" created successfully!`, 'Close', {
            duration: 5000
          });
          this.dialogRef.close({ action: 'submit', data: result });
        },
        error: (error) => {
          console.error('Error creating process unit:', error);
          this.snackBar.open('Error creating process unit. Please try again.', 'Close', {
            duration: 5000
          });
          this.isSubmitting = false;
        }
      });
    }
  }

  onCancel() {
    if (!this.isSubmitting) {
      this.dialogRef.close({ action: 'cancel' });
    }
  }
}
