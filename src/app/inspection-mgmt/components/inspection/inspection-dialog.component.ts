import { Component, ChangeDetectionStrategy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';

import { InspectionConstants } from './inspection-def';

@Component({
  selector: 'inspection-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatTooltipModule
  ],
  template: `
    <h2 mat-dialog-title class="text-xl font-semibold">Edit Inspection Details</h2>
    <mat-dialog-content class="dialog-content">
      <form class="flex flex-col gap-4 mt-4">
        <mat-form-field appearance="outline">
          <mat-label>Inspection Type</mat-label>
          <mat-select [(ngModel)]="data.inspectionType" name="inspectionType">
            @for (type of inspectionTypes; track type) {
              <mat-option [value]="type">{{ type }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Scheduled Date</mat-label>
          <input matInput [matDatepicker]="picker" [(ngModel)]="data.scheduledDate" name="scheduledDate">
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>
		
		<!-- Inspector Name and Priority not required for ABO
        <mat-form-field appearance="outline">
          <mat-label>Inspector</mat-label>
          <mat-select [(ngModel)]="data.inspector" name="inspector">
            @for (inspector of inspectors; track inspector) {
              <mat-option [value]="inspector">{{ inspector }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Priority</mat-label>
          <mat-select [(ngModel)]="data.priority" name="priority">
            @for (priority of priorities; track priority) {
              <mat-option [value]="priority">{{ priority }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
		-->
		
      </form>
    </mat-dialog-content>
    <mat-dialog-actions class="dialog-actions">
      <button mat-button [mat-dialog-close]="false">Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="data">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InspectionDialogComponent {
  constructor(public dialogRef: MatDialogRef<InspectionDialogComponent>,
	 @Inject(MAT_DIALOG_DATA) public data: any) {}

  inspectionTypes = InspectionConstants.getInspectionTypes();
  
  // These two are not used for ABO
  inspectors = ['John Doe', 'Jane Smith', 'Mike Ross'];
  priorities = ['Low', 'Medium', 'High'];
}
