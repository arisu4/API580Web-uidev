import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { FacilityDisplayData, FacilityDTO } from '../../services/facility.service';
import { ViewSettingService, ColumnConfig, ViewConfig } from '../../../system-mgmt/services/view-setting.service';
import { AuthService, UserInfo } from '../../../auth/services/auth.service';

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-facility-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule
  ],
  templateUrl: './facility-details-dialog.component.html',
  styleUrls: ['./facility-details-dialog.component.scss']
})
export class FacilityDetailsDialogComponent implements OnInit {
  facility: FacilityDisplayData;
  properties: PropertyData[] = [];
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];
  viewConfig: ViewConfig | null = null;
  currentUser: UserInfo | null = null;

  constructor(
    public dialogRef: MatDialogRef<FacilityDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { facility: FacilityDisplayData },
    private viewSettingService: ViewSettingService,
    private authService: AuthService
  ) {
    // Handle case where facility data might be missing or malformed
    this.facility = data?.facility || {} as FacilityDisplayData;
    
    // Ensure facility has at least the basic required properties
    if (!this.facility.facilityId) {
      console.warn('Facility data is incomplete or missing facilityId');
    }
  }

  ngOnInit(): void {
    try {
      this.currentUser = this.authService.getCurrentUser();
      this.loadViewConfiguration();
    } catch (error) {
      console.error('Error initializing facility details:', error);
      // Fallback to empty properties array
      this.properties = [];
      this.sortedProperties = [];
    }
  }

   private loadViewConfiguration(): void {
    const userID = this.currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('facility', userID).subscribe({
      next: (config) => {
        if (config) {
          this.viewConfig = config;
          console.log('Using effective view configuration');
        } else {
          console.warn('No effective view configuration found, using hardcoded defaults');
          this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        }
        this.initializeProperties();
        this.sortedProperties = [...this.properties];
      },
      error: (error) => {
        console.error('Error loading effective view configuration:', error);
        // Error loading config, use hardcoded
        this.viewConfig = this.viewSettingService.getHardcodedFacilityViewConfig();
        this.initializeProperties();
        this.sortedProperties = [...this.properties];
      }
    });   
   }


  private getDisplayNameForKey(key: string): string {
    if (!this.viewConfig || !this.viewConfig.columns) {
      // Fallback to a readable format of the key
      return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
    }
    

    const column = this.viewConfig.columns.find(col => col.key === key);
    if (column) {
      console.log(`Display name for ${key}: ${column.displayName}`);
      return column.displayName;
    }
    console.warn(`No display name found for ${key}`);
    // Fallback for keys not found in configuration
    return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
  }

  private initializeProperties(): void {
    // Handle case where facility is completely missing
    if (!this.facility) {
      this.properties = [
        {
          name: 'Error',
          value: 'No facility data',
          displayValue: 'No facility data available'
        }
      ];
      return;
    }

    this.properties = [
      {
        name: this.getDisplayNameForKey('facilityId'),
        value: this.facility.facilityId,
        displayValue: this.facility.facilityId?.toString() || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('facilityName'),
        value: this.facility.facilityName,
        displayValue: this.facility.facilityName || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('location'),
        value: this.facility.location,
        displayValue: this.facility.location || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('industrySector'),
        value: this.facility.industrySector,
        displayValue: this.facility.industrySector || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('facilityType'),
        value: this.facility.facilityType,
        displayValue: this.facility.facilityType || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('installationType'),
        value: this.facility.installationType,
        displayValue: this.facility.installationType || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('operatingPhilosophy'),
        value: this.facility.operatingPhilosophy,
        displayValue: this.facility.operatingPhilosophy || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('designLife'),
        value: this.facility.designLife,
        displayValue: this.facility.designLife ? `${this.facility.designLife} years` : 'N/A'
      },
      {
        name: this.getDisplayNameForKey('installationDate'),
        value: this.facility.installationDate,
        displayValue: this.formatDateSafe(this.facility.installationDate)
      },
      {
        name: this.getDisplayNameForKey('manpowerCapacity'),
        value: this.facility.manpowerCapacity,
        displayValue: this.facility.manpowerCapacity?.toString() || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('ambientConditions'),
        value: this.facility.ambientConditions,
        displayValue: this.facility.ambientConditions || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('regulatoryRequirements'),
        value: this.facility.regulatoryRequirements,
        displayValue: this.facility.regulatoryRequirements || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('rbiProgramVersion'),
        value: this.facility.rbiProgramVersion,
        displayValue: this.facility.rbiProgramVersion || 'N/A'
      },
      {
        name: this.getDisplayNameForKey('lastRbiUpdateDate'),
        value: this.facility.lastRbiUpdateDate,
        displayValue: this.formatDateSafe(this.facility.lastRbiUpdateDate)
      }
    ];
  }

  private formatDateSafe(dateString: string): string {
    if (!dateString) {
      return 'N/A';
    }
    
    try {
      const date = new Date(dateString);
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.warn('Error formatting date:', dateString, error);
      return 'Invalid Date';
    }
  }

  onSort(sort: Sort): void {
    const data = [...this.properties];
    
    if (!sort.active || sort.direction === '') {
      this.sortedProperties = data;
      return;
    }

    this.sortedProperties = data.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      
      if (sort.active === 'name') {
        return this.compare(a.name, b.name, isAsc);
      }
      
      return this.compare(a.displayValue, b.displayValue, isAsc);
    });
  }

  private compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
