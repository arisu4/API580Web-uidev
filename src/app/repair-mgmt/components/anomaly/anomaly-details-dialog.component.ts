import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe, NgIf, NgClass } from '@angular/common';

import { Anomaly } from '../../../core/model/inspection';

@Component({
    selector: 'app-anomaly-details-dialog',
    standalone: true,
    imports: [
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        NgIf,
        NgClass,
        DatePipe
    ],
    styles: [`
        /* Responsive and Aesthetic Styling for Dialog */
        
        .dialog-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 24px 8px;
            border-bottom: 1px solid #eee;
            background-color: #f8f8f8;
        }
        .dialog-title {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 600;
            color: #1e3a8a; /* Darker blue for prominence */
        }
        .dialog-content {
            padding: 24px;
        }
        .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 20px;
        }
        .detail-item {
            padding: 12px;
            border-radius: 8px;
            background-color: #ffffff; /* White background for details */
            border: 1px solid #e0e0e0;
        }
        .detail-label {
            font-weight: 700;
            color: #4a5568; /* Tailwind gray-600 */
            display: block;
            margin-bottom: 4px;
            font-size: 0.85rem;
            text-transform: uppercase;
        }
        .detail-value {
            font-size: 1rem;
            color: #1a202c; /* Tailwind gray-900 */
            word-break: break-word;
        }
        .detail-full-row {
            grid-column: 1 / -1; /* Spans all columns */
            border-left: 5px solid #3b82f6; /* Tailwind blue-500 */
            padding-left: 15px;
            background-color: #eff6ff; /* Tailwind blue-50 */
        }
        .severity-badge {
            padding: 4px 8px;
            border-radius: 9999px;
            font-size: 0.8rem;
            font-weight: 600;
            text-transform: uppercase;
            display: inline-block;
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        /* Adjusted colors for better contrast and association */
        .severity-critical { background-color: #fee2e2; color: #b91c1c; border: 1px solid #f87171;}
        .severity-high { background-color: #fef3c7; color: #b45309; border: 1px solid #fbbf24;}
        .severity-medium { background-color: #d1fae5; color: #065f46; border: 1px solid #34d399;}
        .severity-low { background-color: #eff6ff; color: #1e40af; border: 1px solid #60a5fa;}
        .severity-needsreview { background-color: #fef9c3; color: #854d0e; border: 1px solid #facc15;}
    `],
	templateUrl: './anomaly-details-dialog.component.html'

})
export class AnomalyDetailsDialogComponent {
    
    constructor(
        public dialogRef: MatDialogRef<AnomalyDetailsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: Anomaly
    ) {}

    /**
     * Closes the dialog.
     */
    onClose(): void {
        this.dialogRef.close();
    }
}