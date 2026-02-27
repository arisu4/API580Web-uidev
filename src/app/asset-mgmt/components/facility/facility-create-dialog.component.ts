import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FacilityDTO, FacilityService, IndustrySectorDTO, InstallationTypeDTO, FacilityTypeDTO } from '../../services/facility.service';
import { ViewSettingService, ColumnConfig, ViewConfig } from '../../../system-mgmt/services/view-setting.service';
import { AuthService, UserInfo } from '../../../auth/services/auth.service';
import { Observable, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-facility-create-dialog',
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
  templateUrl: './facility-create-dialog.component.html',
  styleUrls: ['./facility-create-dialog.component.scss']
})
export class FacilityCreateDialogComponent implements OnInit {
  facilityForm!: FormGroup;
  loading = false;
  viewConfig: ViewConfig | null = null;
  currentUser: UserInfo | null = null;
  
  // API observables for dropdowns
  industrySectors$: Observable<IndustrySectorDTO[]>;
  installationTypes$: Observable<InstallationTypeDTO[]>;
  facilityTypes$: Observable<FacilityTypeDTO[]>;
  


  constructor(
    public dialogRef: MatDialogRef<FacilityCreateDialogComponent>,
    private formBuilder: FormBuilder,
    private facilityService: FacilityService,
    private viewSettingService: ViewSettingService,
    private authService: AuthService
  ) {
    // Initialize API data
    this.industrySectors$ = this.facilityService.getAllIndustrySectors();
    this.installationTypes$ = this.facilityService.getAllInstallationTypes();
    this.facilityTypes$ = this.facilityService.getAllFacilityTypes();
    
    // Initialize form immediately to prevent template errors
    this.initializeForm();
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadViewConfiguration();
    // Preload dropdown data to ensure cache is warmed up
    this.preloadDropdownData();
  }

  private loadViewConfiguration(): void {
    const userID = this.currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('facility', userID).subscribe({
      next: (config) => {
        if (config) {
          this.viewConfig = config;
          console.log('Using effective view configuration for create dialog');
        } else {
          console.warn('No effective view configuration found, using hardcoded defaults for create dialog');
          this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        }
        // View config loaded, form is already initialized
      },
      error: (error) => {
        console.error('Error loading effective view configuration for create dialog:', error);
        // Error loading config, use hardcoded
        this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        // Form is already initialized
      }
    });   
  }

  getDisplayNameForKey(key: string): string {
    if (!this.viewConfig || !this.viewConfig.columns) {
      // Fallback to a readable format of the key
      return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
    }
    
    const column = this.viewConfig.columns.find(col => col.key === key);
    if (column) {
      return column.displayName;
    }
    
    // Fallback for keys not found in configuration
    return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
  }

  private initializeForm(): void {
    this.facilityForm = this.formBuilder.group({
      facilityName: ['', [Validators.required, Validators.minLength(2)]],
      location: ['', [Validators.required, Validators.minLength(2)]],
      industrySector: ['', [Validators.required]],
      facilityType: ['', [Validators.required]],
      installationType: ['', [Validators.required]],
      operatingPhilosophy: ['', [Validators.required]],
      designLife: ['', [Validators.required, Validators.min(1)]],
      installationDate: ['', [Validators.required]],
      manpowerCapacity: ['', [Validators.required, Validators.min(1)]],
      ambientConditions: ['', [Validators.required]],
      regulatoryRequirements: ['', [Validators.required]],
      rbiProgramVersion: ['', [Validators.required]],
      lastRbiUpdateDate: ['', [Validators.required]]
    });
    
    // Debug form validation
    this.facilityForm.statusChanges.subscribe(status => {
      console.log('Form status changed:', status);
      console.log('Form valid:', this.facilityForm.valid);
      console.log('Form errors:', this.getFormValidationErrors());
    });
  }
  
  private getFormValidationErrors() {
    const formErrors: any = {};
    Object.keys(this.facilityForm.controls).forEach(key => {
      const control = this.facilityForm.get(key);
      if (control && !control.valid && control.errors) {
        formErrors[key] = control.errors;
      }
    });
    return formErrors;
  }

  private preloadDropdownData(): void {
    // Preload dropdown data to warm up the cache for faster subsequent loads
    // This is now very fast due to service-level caching
    Promise.all([
      firstValueFrom(this.industrySectors$),
      firstValueFrom(this.installationTypes$), 
      firstValueFrom(this.facilityTypes$)
    ]).then(() => {
      console.log('Dropdown data preloaded and cached for create dialog');
    }).catch(error => {
      console.error('Error preloading dropdown data in create dialog:', error);
    });
  }

  onSubmit(): void {
    if (this.facilityForm.valid && !this.loading) {
      this.loading = true;
      
      const formValue = this.facilityForm.value;
      const newFacility: Omit<FacilityDTO, 'facilityId'> = {
        facilityName: formValue.facilityName,
        location: formValue.location,
        industrySector: formValue.industrySector,
        facilityType: formValue.facilityType,
        installationType: formValue.installationType,
        operatingPhilosophy: formValue.operatingPhilosophy,
        designLife: formValue.designLife,
        installationDate: this.formatDateForApi(formValue.installationDate),
        manpowerCapacity: formValue.manpowerCapacity,
        ambientConditions: formValue.ambientConditions,
        regulatoryRequirements: formValue.regulatoryRequirements,
        rbiProgramVersion: formValue.rbiProgramVersion,
        lastRbiUpdateDate: this.formatDateForApi(formValue.lastRbiUpdateDate)
      };

      this.dialogRef.close({ action: 'submit', data: newFacility });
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
