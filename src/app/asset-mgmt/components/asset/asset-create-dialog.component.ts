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
import { AssetService, AssetCreateDTO } from '../../services/asset.service';
import { CircuitOrEquipmentService, CircuitOrEquipmentDTO } from '../../services/circuit-or-equipment.service';

export type AssetCreateData = AssetCreateDTO;

@Component({
  selector: 'app-asset-create-dialog',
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
  template: `
    <div class="asset-create-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Create New Asset</h2>
        <button 
          mat-icon-button 
          (click)="onCancel()"
          class="close-button"
          [disabled]="isSubmitting"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="create-info-display">
          <mat-icon class="info-icon">category</mat-icon>
          <span class="info-text">Fill in the details to create a new asset</span>
        </div>
        
        <form [formGroup]="assetForm" class="asset-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Asset Tag *</mat-label>
              <input 
                matInput 
                formControlName="assetTag"
                placeholder="Enter asset tag"
                maxlength="50"
                required>
              <mat-hint align="end">{{ assetForm.get('assetTag')?.value?.length || 0 }}/50</mat-hint>
              <mat-error *ngIf="assetForm.get('assetTag')?.hasError('required')">
                Asset tag is required
              </mat-error>
              <mat-error *ngIf="assetForm.get('assetTag')?.hasError('maxlength')">
                Asset tag cannot exceed 50 characters
              </mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Asset Name *</mat-label>
              <input 
                matInput 
                formControlName="assetName"
                placeholder="Enter asset name"
                maxlength="100"
                required>
              <mat-hint align="end">{{ assetForm.get('assetName')?.value?.length || 0 }}/100</mat-hint>
              <mat-error *ngIf="assetForm.get('assetName')?.hasError('required')">
                Asset name is required
              </mat-error>
              <mat-error *ngIf="assetForm.get('assetName')?.hasError('maxlength')">
                Asset name cannot exceed 100 characters
              </mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Circuit or Equipment</mat-label>
              <mat-select formControlName="coeId">
                <mat-option value="">Select Circuit or Equipment (Optional)</mat-option>
                <mat-option 
                  *ngFor="let coe of circuitOrEquipments" 
                  [value]="coe.coeId">
                  {{ coe.coeName }}
                </mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea 
                matInput 
                formControlName="description"
                placeholder="Enter asset description"
                rows="3"
                maxlength="500"></textarea>
              <mat-hint align="end">{{ assetForm.get('description')?.value?.length || 0 }}/500</mat-hint>
              <mat-error *ngIf="assetForm.get('description')?.hasError('maxlength')">
                Description cannot exceed 500 characters
              </mat-error>
            </mat-form-field>
          </div>
        </form>
      </div>

      <div mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          [disabled]="isSubmitting"
          class="cancel-button">
          Cancel
        </button>
        <button 
          mat-raised-button 
          color="primary" 
          (click)="onSubmit()"
          [disabled]="assetForm.invalid || isSubmitting"
          class="submit-button">
          <mat-icon *ngIf="isSubmitting" class="spinner">
            <mat-spinner diameter="16"></mat-spinner>
          </mat-icon>
          <mat-icon *ngIf="!isSubmitting">add</mat-icon>
          {{ isSubmitting ? 'Creating...' : 'Create Asset' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .asset-create-dialog {
      width: 100%;
      max-width: 600px;
      
      .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 12px;
        border-bottom: 1px solid #e0e0e0;
        
        h2 {
          margin: 0;
          color: #1976d2;
          font-weight: 500;
        }
        
        .close-button {
          color: #666;
          
          &:hover {
            color: #1976d2;
          }
        }
      }
      
      .dialog-content {
        padding: 0;
        
        .create-info-display {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background-color: #f5f5f5;
          border-radius: 8px;
          margin-bottom: 24px;
          
          .info-icon {
            color: #1976d2;
            font-size: 24px;
            width: 24px;
            height: 24px;
          }
          
          .info-text {
            color: #666;
            font-size: 14px;
          }
        }
        
        .asset-form {
          .form-row {
            margin-bottom: 16px;
            
            &:last-child {
              margin-bottom: 0;
            }
          }
          
          .full-width {
            width: 100%;
          }
          
          .half-width {
            width: calc(50% - 8px);
          }
          
          .two-column {
            display: flex;
            gap: 16px;
            
            .half-width {
              flex: 1;
            }
          }
        }
      }
      
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 24px;
        padding-top: 16px;
        border-top: 1px solid #e0e0e0;
        
        .cancel-button {
          color: #666;
          
          &:hover {
            background-color: #f5f5f5;
          }
        }
        
        .submit-button {
          min-width: 140px;
          
          .spinner {
            margin-right: 8px;
            
            mat-spinner {
              display: inline-block;
            }
          }
          
          mat-icon:not(.spinner) {
            margin-right: 8px;
          }
        }
      }
    }
  `]
})
export class AssetCreateDialogComponent implements OnInit {
  assetForm: FormGroup;
  isSubmitting = false;
  circuitOrEquipments: CircuitOrEquipmentDTO[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AssetCreateDialogComponent>,
    private assetService: AssetService,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.assetForm = this.fb.group({
      assetTag: ['', [Validators.required, Validators.maxLength(50)]],
      assetName: ['', [Validators.required, Validators.maxLength(100)]],
      coeId: [''],
      description: ['', [Validators.maxLength(500)]]
    });
  }

  ngOnInit() {
    this.loadCircuitOrEquipments();
  }

  private loadCircuitOrEquipments() {
    this.circuitOrEquipmentService.getAll().subscribe({
      next: (coes: CircuitOrEquipmentDTO[]) => {
        this.circuitOrEquipments = coes;
      },
      error: (error: any) => {
        console.error('Error loading circuit or equipments:', error);
        this.snackBar.open('Error loading circuit or equipments', 'Close', {
          duration: 3000
        });
      }
    });
  }

  onSubmit() {
    if (this.assetForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const formData = this.assetForm.value;
      const assetData: AssetCreateData = {
        assetTag: formData.assetTag,
        assetName: formData.assetName,
        coeId: formData.coeId || undefined,
        description: formData.description
      };

      this.assetService.create(assetData).subscribe({
        next: (response) => {
          this.snackBar.open(`Asset "${assetData.assetName}" created successfully`, 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          
          this.dialogRef.close({ action: 'submit', data: response });
        },
        error: (error) => {
          console.error('Error creating asset:', error);
          this.snackBar.open('Failed to create asset. Please try again.', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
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
