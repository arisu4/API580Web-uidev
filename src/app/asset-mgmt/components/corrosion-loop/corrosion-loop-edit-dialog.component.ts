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
import { CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';
import { ProcessUnitService, ProcessUnitDTO } from '../../services/process-unit.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-corrosion-loop-edit-dialog',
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
  template: `
    <div class="corrosion-loop-edit-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Edit Corrosion Loop</h2>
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
        <div class="corrosion-loop-id-display">
          <span class="id-label">Corrosion Loop ID:</span>
          <span class="id-value">{{ corrosionLoop.coeId }}</span>
        </div>
        
        <form [formGroup]="corrosionLoopForm" class="corrosion-loop-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Loop Name *</mat-label>
              <input 
                matInput 
                formControlName="coeName"
                placeholder="Enter loop name"
                [disabled]="loading">
              <mat-error *ngIf="corrosionLoopForm.get('coeName')?.hasError('required')">
                Loop name is required
              </mat-error>
              <mat-error *ngIf="corrosionLoopForm.get('coeName')?.hasError('minlength')">
                Loop name must be at least 2 characters
              </mat-error>
            </mat-form-field>
          </div>
          
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea 
                matInput 
                formControlName="description"
                placeholder="Enter description"
                rows="3"
                [disabled]="loading">
              </textarea>
            </mat-form-field>
          </div>
          
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Process Units *</mat-label>
              <mat-select formControlName="processUnitIds" [disabled]="loading" multiple>
                <mat-option *ngFor="let unit of processUnits$ | async" [value]="unit.unitId">
                  {{ unit.unitName }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="corrosionLoopForm.get('processUnitIds')?.hasError('required')">
                At least one process unit must be selected
              </mat-error>
            </mat-form-field>
          </div>
          
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Type</mat-label>
              <input 
                matInput 
                value="Corrosion Loop (CL)"
                readonly
                [disabled]="true">
              <mat-hint>Type is automatically set to Corrosion Loop and cannot be changed</mat-hint>
            </mat-form-field>
          </div>
        </form>
      </div>
      
      <div class="dialog-actions">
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
          [disabled]="!corrosionLoopForm.valid || loading">
          <mat-spinner diameter="20" *ngIf="loading" class="button-spinner"></mat-spinner>
          {{ loading ? 'Updating...' : 'Update Corrosion Loop' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .corrosion-loop-edit-dialog {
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
    
    .corrosion-loop-id-display {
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
    
    .corrosion-loop-form {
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
      
      @media (max-width: 480px) {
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
      // Prevent any scrollbars on the dialog overlay and container
      .cdk-overlay-pane {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-container {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-surface {
        overflow: hidden !important;
      }
      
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
        
        // Ensure text inputs don't overflow
        .mat-mdc-input-element {
          max-width: 100%;
          box-sizing: border-box;
        }
        
        .mat-mdc-text-field-wrapper {
          width: 100%;
        }
        
        // Select field styling
        .mat-mdc-select {
          width: 100%;
        }
        
        .mat-mdc-select-trigger {
          width: 100%;
          min-width: 0;
        }
        
        // Error message spacing
        .mat-mdc-form-field-subscript-wrapper {
          margin-top: 4px;
        }
        
        // Fix textarea resizing
        textarea.mat-mdc-input-element {
          resize: vertical;
          min-height: 60px;
          max-height: 120px;
        }
      }
      
      // Loading spinner alignment
      .mat-mdc-progress-spinner {
        margin-right: 8px;
        
        svg {
          width: 20px;
          height: 20px;
        }
      }
    }
  `]
})
export class CorrosionLoopEditDialogComponent implements OnInit {
  corrosionLoop!: CircuitOrEquipmentDTO;
  corrosionLoopForm!: FormGroup;
  loading = false;
  processUnits$!: Observable<ProcessUnitDTO[]>;

  constructor(
    private fb: FormBuilder,
    private processUnitService: ProcessUnitService,
    public dialogRef: MatDialogRef<CorrosionLoopEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { corrosionLoop: CircuitOrEquipmentDTO }
  ) {
    this.corrosionLoop = data.corrosionLoop;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadProcessUnits();
  }

  private initializeForm(): void {
    this.corrosionLoopForm = this.fb.group({
      coeName: [this.corrosionLoop.coeName || '', [Validators.required, Validators.minLength(2)]],
      description: [this.corrosionLoop.description || ''],
      processUnitIds: [this.corrosionLoop.processUnitIds || [], [Validators.required, Validators.minLength(1)]]
    });
  }

  private loadProcessUnits(): void {
    this.processUnits$ = this.processUnitService.getAllProcessUnits();
  }

  onSubmit(): void {
    if (this.corrosionLoopForm.valid && !this.loading) {
      this.loading = true;
      const formData = this.corrosionLoopForm.value;
      
      // Close with the updated data
      this.dialogRef.close({
        action: 'submit',
        data: {
          coeId: this.corrosionLoop.coeId,
          coeType: this.corrosionLoop.coeType, // Keep the existing type (should be 1 for CL)
          ...formData
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close({ action: 'cancel' });
  }
}
