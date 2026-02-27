import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FacilityDisplayData, FacilityDTO, FacilityService, IndustrySectorDTO, InstallationTypeDTO, FacilityTypeDTO } from '../../services/facility.service';
import { ViewSettingService, ColumnConfig, ViewConfig } from '../../../system-mgmt/services/view-setting.service';
import { AuthService, UserInfo } from '../../../auth/services/auth.service';
import { Observable, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-facility-edit-dialog',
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './facility-edit-dialog.component.html',
  styleUrls: ['./facility-edit-dialog.component.scss']
})
export class FacilityEditDialogComponent implements OnInit {
  facility: FacilityDisplayData;
  facilityForm!: FormGroup;
  loading = false;
  viewConfig: ViewConfig | null = null;
  currentUser: UserInfo | null = null;
  
  // Dropdown data arrays (loaded synchronously)
  industrySectors: IndustrySectorDTO[] = [];
  installationTypes: InstallationTypeDTO[] = [];
  facilityTypes: FacilityTypeDTO[] = [];
  


  constructor(
    public dialogRef: MatDialogRef<FacilityEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { facility: FacilityDisplayData },
    private formBuilder: FormBuilder,
    private facilityService: FacilityService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService
  ) {
    this.facility = data.facility;
    console.log('Facility data received:', this.facility);
    this.initializeForm();
  }

  private initializeForm(): void {
    // Create form with basic structure first, dropdown values will be set after data loads
    this.facilityForm = this.formBuilder.group({
      facilityName: [this.facility.facilityName, [Validators.required, Validators.minLength(2)]],
      location: [this.facility.location, [Validators.required, Validators.minLength(2)]],
      industrySector: [null, [Validators.required]],
      facilityType: [null, [Validators.required]],
      operatingPhilosophy: [this.facility.operatingPhilosophy, [Validators.required]],
      installationType: [null, [Validators.required]],
      designLife: [this.facility.designLife, [Validators.required, Validators.min(1)]],
      installationDate: [this.facility.installationDate ? new Date(this.facility.installationDate) : null, [Validators.required]],
      manpowerCapacity: [this.facility.manpowerCapacity, [Validators.required, Validators.min(1)]],
      ambientConditions: [this.facility.ambientConditions, [Validators.required]],
      regulatoryRequirements: [this.facility.regulatoryRequirements, [Validators.required]],
      rbiProgramVersion: [this.facility.rbiProgramVersion, [Validators.required]],
      lastRbiUpdateDate: [this.facility.lastRbiUpdateDate ? new Date(this.facility.lastRbiUpdateDate) : null, [Validators.required]]
    });
  }

  async ngOnInit(): Promise<void> {
    this.currentUser = this.authService.getCurrentUser();
    this.loadViewConfiguration();
    
    // Load dropdown data synchronously
    try {
      const [industrySectors, installationTypes, facilityTypes] = await Promise.all([
        firstValueFrom(this.facilityService.getAllIndustrySectors()),
        firstValueFrom(this.facilityService.getAllInstallationTypes()),
        firstValueFrom(this.facilityService.getAllFacilityTypes())
      ]);
      
      this.industrySectors = industrySectors;
      this.installationTypes = installationTypes;
      this.facilityTypes = facilityTypes;
      
      // Validate and ensure dropdown selections are properly set
      this.validateAndRepatchDropdowns();
      
    } catch (error) {
      console.error('Error loading dropdown data:', error);
    }
  }

  private validateAndRepatchDropdowns(): void {
    console.log('Setting dropdown values...');
    console.log('Facility IDs:', {
      industrySectorId: this.facility.industrySectorId,
      facilityTypeId: this.facility.facilityTypeId,
      installationTypeId: this.facility.installationTypeId
    });
    
    console.log('Available dropdown options:');
    console.log('Industry Sectors:', this.industrySectors);
    console.log('Facility Types:', this.facilityTypes);
    console.log('Installation Types:', this.installationTypes);
    
    // Convert facility IDs to numbers for comparison
    const industrySectorId = Number(this.facility.industrySectorId);
    const facilityTypeId = Number(this.facility.facilityTypeId); 
    const installationTypeId = Number(this.facility.installationTypeId);
    
    console.log('Converted IDs to numbers:', {
      industrySectorId,
      facilityTypeId,
      installationTypeId
    });
    
    // Check if IDs exist in dropdown options
    const industrySectorExists = this.industrySectors.find(s => s.id === industrySectorId);
    const facilityTypeExists = this.facilityTypes.find(f => f.id === facilityTypeId);
    const installationTypeExists = this.installationTypes.find(t => t.id === installationTypeId);
    
    console.log('Found matches:', {
      industrySectorExists: industrySectorExists?.name,
      facilityTypeExists: facilityTypeExists?.name,
      installationTypeExists: installationTypeExists?.name
    });
    
    // Set the dropdown values
    this.facilityForm.patchValue({
      industrySector: industrySectorExists ? industrySectorId : null,
      facilityType: facilityTypeExists ? facilityTypeId : null,
      installationType: installationTypeExists ? installationTypeId : null
    });
    
    console.log('Form values after patching:', this.facilityForm.value);
    
    // Force change detection
    setTimeout(() => {
      console.log('Final form values:', {
        industrySector: this.facilityForm.get('industrySector')?.value,
        facilityType: this.facilityForm.get('facilityType')?.value,
        installationType: this.facilityForm.get('installationType')?.value
      });
    }, 100);
  }

  private loadViewConfiguration(): void {
    const userID = this.currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('facility', userID).subscribe({
      next: (config) => {
        if (config) {
          this.viewConfig = config;
        } else {
          this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        }
        // View config loaded, form is already initialized with existing values
      },
      error: (error) => {
        console.error('Error loading view configuration:', error);
        this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
      }
    });   
  }

  getDisplayNameForKey(key: string): string {
    if (!this.viewConfig || !this.viewConfig.columns) {
      // Fallback to a readable format of the key
      return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
    }
    
    // Special case for facilityId which might not be in the view configuration
    if (key === 'facilityId') {
      return 'Facility ID';
    }
    
    const column = this.viewConfig.columns.find(col => col.key === key);
    if (column) {
      return column.displayName;
    }
    
    // Fallback for keys not found in configuration
    return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
  }



  onSubmit(): void {
    if (this.facilityForm.valid && !this.loading) {
      this.loading = true;
      
      const formValue = this.facilityForm.value;
      const updatedFacility: Partial<FacilityDTO> = {
        facilityName: formValue.facilityName,
        location: formValue.location,
        industrySector: formValue.industrySector,
        facilityType: formValue.facilityType,
        operatingPhilosophy: formValue.operatingPhilosophy,
        installationType: formValue.installationType,
        designLife: formValue.designLife,
        installationDate: this.formatDateForApi(formValue.installationDate),
        manpowerCapacity: formValue.manpowerCapacity,
        ambientConditions: formValue.ambientConditions,
        regulatoryRequirements: formValue.regulatoryRequirements,
        rbiProgramVersion: formValue.rbiProgramVersion,
        lastRbiUpdateDate: this.formatDateForApi(formValue.lastRbiUpdateDate)
      };

      this.dialogRef.close({ action: 'submit', data: updatedFacility });
    }
  }

  private formatDateForApi(date: Date): string {
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  }

  onCancel(): void {
    if (!this.loading) {
      this.dialogRef.close({ action: 'cancel' });
    }
  }
}
