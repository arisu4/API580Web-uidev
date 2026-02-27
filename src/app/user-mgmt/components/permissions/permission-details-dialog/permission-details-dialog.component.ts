import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { PermissionDTO } from '../../../services/permission.service';

interface PropertyRow {
  property: string;
  value: string | null;
}

@Component({
  selector: 'app-permission-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule
  ],
  templateUrl: './permission-details-dialog.component.html',
  styleUrls: ['./permission-details-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PermissionDetailsDialogComponent {
  displayedColumns: string[] = ['property', 'value'];
  dataSource: PropertyRow[] = [];

  constructor(
    public dialogRef: MatDialogRef<PermissionDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { permission: PermissionDTO }
  ) {
    this.initializeDataSource();
  }

  private initializeDataSource(): void {
    const permission = this.data.permission;
    this.dataSource = [
      { property: 'ID', value: permission.id?.toString() || 'N/A' },
      { property: 'Name', value: permission.permissionName || 'N/A' },
      { property: 'Description', value: permission.description || 'N/A' },
      { property: 'Resource', value: permission.resource || 'N/A' },
      { property: 'Action', value: permission.action || 'N/A' },
      { property: 'System Module', value: permission.systemModule || 'N/A' },
      { property: 'Permission Level', value: permission.permissionLevel || 'N/A' },
      { property: 'Is Active', value: permission.isActive ? 'Yes' : 'No' }
    ];
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
