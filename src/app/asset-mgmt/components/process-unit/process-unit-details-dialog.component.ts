import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ProcessUnitDTO, ProcessUnitData } from '../../services/process-unit.service';
import { ViewSettingService } from '../../../system-mgmt/services/view-setting.service';
import { AuthService } from '../../../auth/services/auth.service';

interface PropertyData {
  name: string;
  value: string | number;
  displayValue: string;
}

@Component({
  selector: 'app-process-unit-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSortModule
  ],
  templateUrl: './process-unit-details-dialog.component.html',
  styleUrls: ['./process-unit-details-dialog.component.scss']
})
export class ProcessUnitDetailsDialogComponent implements OnInit {
  processUnit!: ProcessUnitData;
  sortedProperties: PropertyData[] = [];
  displayedColumns: string[] = ['name', 'value'];
  private columnDisplayNames: Map<string, string> = new Map();

  constructor(
    public dialogRef: MatDialogRef<ProcessUnitDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { processUnit: ProcessUnitData },
    private viewSettingService: ViewSettingService,
    private authService: AuthService
  ) {
    this.processUnit = data.processUnit;
  }

  ngOnInit(): void {
    this.loadViewConfiguration();
  }

  private loadViewConfiguration(): void {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || null;
    
    this.viewSettingService.getEffectiveViewConfig('processunit', userId)
      .subscribe({
        next: (viewConfig) => {
          // Create a mapping of field keys to display names
          viewConfig.columns.forEach(col => {
            this.columnDisplayNames.set(col.key, col.displayName);
          });
          this.preparePropertiesData();
        },
        error: (error) => {
          console.error('Error loading view configuration:', error);
          this.preparePropertiesData(); // Use default names
        }
      });
  }

  private getDisplayName(fieldKey: string, defaultName: string): string {
    return this.columnDisplayNames.get(fieldKey) || defaultName;
  }

  private preparePropertiesData(): void {
    if (!this.processUnit) {
      this.sortedProperties = [];
      return;
    }

    // Align with am_process_unit database table structure
    const properties: PropertyData[] = [
      // Core database fields from am_process_unit table
      {
        name: this.getDisplayName('unitId', 'Unit ID'),
        value: this.processUnit.unitId || '',
        displayValue: this.processUnit.unitId?.toString() || 'N/A'
      },
      {
        name: this.getDisplayName('unitName', 'Unit Name'),
        value: this.processUnit.unitName || '',
        displayValue: this.processUnit.unitName || 'N/A'
      },
      {
        name: this.getDisplayName('description', 'Description'),
        value: this.processUnit.description || '',
        displayValue: this.processUnit.description || 'N/A'
      },
      {
        name: this.getDisplayName('areaName', 'Area Name'),
        value: this.processUnit.areaName || '',
        displayValue: this.processUnit.areaName || 'N/A'
      },
      {
        name: this.getDisplayName('facilityId', 'Facility ID'),
        value: this.processUnit.facilityId || '',
        displayValue: this.processUnit.facilityId?.toString() || 'N/A'
      },
      {
        name: this.getDisplayName('facilityName', 'Facility Name'),
        value: this.processUnit.facilityName || '',
        displayValue: this.processUnit.facilityName || 'N/A'
      },
      {
        name: this.getDisplayName('operatingConditionPressure', 'Operating Condition Pressure'),
        value: this.processUnit.operatingConditionPressure || '',
        displayValue: this.processUnit.operatingConditionPressure || 'N/A'
      },
      {
        name: this.getDisplayName('operatingConditionTemperature', 'Operating Condition Temperature'),
        value: this.processUnit.operatingConditionTemperature || '',
        displayValue: this.processUnit.operatingConditionTemperature || 'N/A'
      }
    ];

    // Filter out empty values and sort alphabetically by property name
    this.sortedProperties = properties
      .filter(prop => prop.value !== '' && prop.value !== null && prop.value !== undefined)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
