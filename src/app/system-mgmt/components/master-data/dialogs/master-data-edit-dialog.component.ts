import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MasterDataRecord, MasterTableConfig, TableColumn } from '../../../services/master-data.service';

export interface EditDialogData {
  record: MasterDataRecord | null;
  tableConfig: MasterTableConfig;
  isCreate: boolean;
}

export interface EditDialogData {
  record: MasterDataRecord | null;
  tableConfig: MasterTableConfig;
  isCreate: boolean;
}

@Component({
  selector: 'app-master-data-edit-dialog',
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
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="master-data-edit-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>{{ data.isCreate ? 'Create' : 'Edit' }} {{ data.tableConfig.displayName }}</h2>
        <button 
          mat-icon-button 
          (click)="onCancel()"
          class="close-button"
          [disabled]="loading"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="record-id-display" *ngIf="!data.isCreate && data.record">
          <span class="id-label">{{ data.tableConfig.primaryKey }}:</span>
          <span class="id-value">{{ data.record[data.tableConfig.primaryKey] }}</span>
        </div>
        
        <form [formGroup]="editForm" class="master-data-form">
          <ng-container *ngFor="let column of getEditableColumns()">
            
            <div class="form-row">
              <!-- String/Text Fields -->
              <mat-form-field 
                appearance="outline" 
                *ngIf="column.type === 'string' && !isTextAreaField(column.key)"
                class="full-width">
                <mat-label>{{ column.label }}</mat-label>
                <input 
                  matInput 
                  [formControlName]="column.key"
                  [placeholder]="'Enter ' + column.label.toLowerCase()"
                  [disabled]="loading"
                  autocomplete="off">
                <mat-error *ngIf="editForm.get(column.key)?.hasError('required')">
                  {{ column.label }} is required
                </mat-error>
                <mat-error *ngIf="editForm.get(column.key)?.hasError('maxlength')">
                  {{ column.label }} must be less than {{ getMaxLength(column.key) }} characters
                </mat-error>
              </mat-form-field>

              <!-- Textarea for Description Fields -->
              <mat-form-field 
                appearance="outline" 
                *ngIf="column.type === 'string' && isTextAreaField(column.key)"
                class="full-width">
                <mat-label>{{ column.label }}</mat-label>
                <textarea 
                  matInput 
                  rows="3"
                  [formControlName]="column.key"
                  [placeholder]="'Enter ' + column.label.toLowerCase()"
                  [disabled]="loading"
                  autocomplete="off">
                </textarea>
                <mat-error *ngIf="editForm.get(column.key)?.hasError('required')">
                  {{ column.label }} is required
                </mat-error>
              </mat-form-field>

              <!-- Number Fields -->
              <mat-form-field 
                appearance="outline" 
                *ngIf="column.type === 'number'"
                class="half-width">
                <mat-label>{{ column.label }}</mat-label>
                <input 
                  matInput 
                  type="number"
                  [formControlName]="column.key"
                  [placeholder]="'Enter ' + column.label.toLowerCase()"
                  [disabled]="loading">
                <mat-error *ngIf="editForm.get(column.key)?.hasError('required')">
                  {{ column.label }} is required
                </mat-error>
              </mat-form-field>

              <!-- Boolean/Checkbox Fields -->
              <div class="checkbox-row" *ngIf="column.type === 'boolean'">
                <mat-checkbox [formControlName]="column.key" [disabled]="loading">
                  {{ column.label }}
                </mat-checkbox>
              </div>
            </div>

          </ng-container>
        </form>
      </div>
      
      <div mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button"
          [disabled]="loading">
          Cancel
        </button>
        <button 
          mat-raised-button 
          color="primary"
          (click)="onSubmit()"
          class="submit-button"
          [disabled]="!editForm.valid || loading">
          <mat-spinner diameter="20" *ngIf="loading" class="button-spinner"></mat-spinner>
          {{ loading ? (data.isCreate ? 'Creating...' : 'Updating...') : (data.isCreate ? 'Create' : 'Update') }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .master-data-edit-dialog {
      min-width: 400px;
      max-width: 90vw;
      width: 100%;
      display: flex;
      flex-direction: column;
      height: auto;
      overflow: hidden;
      max-height: 90vh;
      
      @media (max-width: 768px) {
        min-width: 280px;
        max-width: 100vw;
        max-height: 100vh;
      }
      
      @media (min-width: 769px) and (max-width: 1024px) {
        min-width: 500px;
        max-width: 700px;
      }
      
      @media (min-width: 1025px) {
        min-width: 600px;
        max-width: 800px;
      }
    }
    
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: -16px -16px 0 -16px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: #333;
        flex: 1;
        min-width: 0;
        
        @media (max-width: 768px) {
          font-size: 18px;
        }
      }
      
      .close-button {
        color: #666;
        transition: color 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;
        
        &:hover:not(:disabled) {
          color: #333;
          background-color: rgba(0, 0, 0, 0.04);
        }
        
        &:disabled {
          color: rgba(0, 0, 0, 0.26);
        }
      }
    }
    
    .dialog-content {
      padding: 0;
      overflow: hidden !important;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      height: 100%;
    }
    
    .record-id-display {
      background-color: #f8f9fa;
      padding: 12px 16px;
      border-radius: 4px;
      margin: 24px 24px 16px 24px;
      border-left: 4px solid #1976d2;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        margin: 16px 16px 12px 16px;
        padding: 10px 12px;
      }
      
      .id-label {
        font-weight: 500;
        color: #424242;
        margin-right: 8px;
        font-size: 14px;
        
        @media (max-width: 768px) {
          font-size: 13px;
        }
      }
      
      .id-value {
        font-weight: 600;
        color: #1976d2;
        font-size: 16px;
        
        @media (max-width: 768px) {
          font-size: 15px;
        }
      }
    }
    
    .master-data-form {
      padding: 0 24px 24px 24px;
      overflow-y: auto;
      overflow-x: hidden;
      flex: 1;
      min-height: 0;
      max-height: calc(90vh - 250px);
      
      @media (max-width: 768px) {
        padding: 0 16px 16px 16px;
        max-height: calc(100vh - 220px);
      }
      
      .form-row {
        margin-bottom: 12px;
        width: 100%;
        display: flex;
        gap: 16px;
        
        @media (max-width: 768px) {
          margin-bottom: 8px;
          flex-direction: column;
          gap: 12px;
        }
        
        .full-width {
          width: 100%;
          box-sizing: border-box;
        }
        
        .half-width {
          flex: 1;
          width: calc(50% - 8px);
          
          @media (max-width: 768px) {
            width: 100%;
          }
        }
        
        .checkbox-row {
          display: flex;
          align-items: center;
          margin: 12px 0;
          width: 100%;
        }
      }
    }
    
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      margin: 16px -24px -24px -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: 12px -16px -16px -16px;
        flex-direction: column-reverse;
        gap: 8px;
      }
      
      .cancel-button {
        color: #666;
        min-width: 100px;
        
        &:hover:not(:disabled) {
          background-color: #f5f5f5;
        }
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
      }
      
      .submit-button {
        min-width: 140px;
        position: relative;
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
        
        .button-spinner {
          margin-right: 8px;
        }
      }
    }
    
    // Form field styling
    :host ::ng-deep {
      .mat-mdc-form-field {
        width: 100%;
        
        .mat-mdc-form-field-wrapper {
          padding-bottom: 0;
          width: 100%;
        }
        
        .mat-mdc-form-field-flex {
          width: 100%;
        }
        
        .mat-mdc-form-field-infix {
          width: 100%;
          min-width: 0;
          padding: 12px 0 8px;
        }
        
        .mat-mdc-input-element {
          width: 100%;
          box-sizing: border-box;
        }
        
        .mat-mdc-input-element[rows] {
          resize: none;
          min-height: 40px;
          max-height: 60px;
        }
      }
      
      .mat-mdc-checkbox {
        margin: 8px 0;
      }
      
      .mat-mdc-form-field-error {
        font-size: 12px;
        line-height: 1.2;
        
        @media (max-width: 768px) {
          font-size: 11px;
        }
      }
    }
  `]
})
export class MasterDataEditDialogComponent implements OnInit {
  editForm: FormGroup;
  loading = false;

  constructor(
    public dialogRef: MatDialogRef<MasterDataEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditDialogData,
    private formBuilder: FormBuilder
  ) {
    this.editForm = this.formBuilder.group({});
  }

  ngOnInit() {
    this.buildForm();
    if (!this.data.isCreate && this.data.record) {
      this.populateForm();
    }
  }

  private buildForm() {
    const formControls: { [key: string]: any } = {};

    this.getEditableColumns().forEach(column => {
      const validators = [];
      
      if (this.isRequiredField(column.key)) {
        validators.push(Validators.required);
      }
      
      if (column.type === 'string') {
        const maxLength = this.getMaxLength(column.key);
        if (maxLength > 0) {
          validators.push(Validators.maxLength(maxLength));
        }
      }

      let defaultValue = this.getDefaultValue(column);
      formControls[column.key] = [defaultValue, validators];
    });

    this.editForm = this.formBuilder.group(formControls);
  }

  private populateForm() {
    if (this.data.record) {
      this.getEditableColumns().forEach(column => {
        const value = this.data.record![column.key];
        if (value !== undefined && value !== null) {
          this.editForm.patchValue({ [column.key]: value });
        }
      });
    }
  }

  getEditableColumns(): TableColumn[] {
    return this.data.tableConfig.columns.filter(column => {
      // For edit mode, exclude the primary key (not editable)
      // For create mode, include the primary key (needs to be entered)
      if (!this.data.isCreate && column.key === this.data.tableConfig.primaryKey) {
        return false;
      }
      
      return !this.isReadOnlyDate(column.key);
    });
  }

  isTextAreaField(key: string): boolean {
    return key.includes('description') || key.includes('note') || key.includes('comment');
  }

  isRequiredField(key: string): boolean {
    return key.includes('code') || key.includes('name') || key === 'isActive';
  }

  isReadOnlyDate(key: string): boolean {
    return false; // No date fields in master data tables anymore
  }

  getMaxLength(key: string): number {
    if (key.includes('code')) return 20;
    if (key.includes('name')) return 100;
    if (key.includes('description')) return 500;
    return 255;
  }

  getDefaultValue(column: TableColumn): any {
    switch (column.type) {
      case 'boolean':
        return column.key === 'isActive' ? true : false;
      case 'number':
        return null;
      default:
        return '';
    }
  }

  onSubmit(): void {
    if (this.editForm.valid && !this.loading) {
      this.loading = true;
      const formValue = this.editForm.value;
      
      this.dialogRef.close({
        action: 'submit',
        data: formValue,
        isCreate: this.data.isCreate
      });
    }
  }

  onCancel(): void {
    if (!this.loading) {
      this.dialogRef.close({ action: 'cancel' });
    }
  }
}
