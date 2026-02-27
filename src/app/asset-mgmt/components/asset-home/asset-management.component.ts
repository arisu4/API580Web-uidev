import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject, lastValueFrom } from 'rxjs';

import { FacilityService } from '../../services/facility.service';
import { ExcelExportService } from '../../services/excel-export.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-asset-management',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatCardModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './asset-management.component.html',
  styleUrls: ['./asset-management.component.scss']
})
export class AssetManagementComponent implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  showWelcomeCard = true;
  uploading = false;
  exporting = false;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private facilityService: FacilityService,
    private excelExportService: ExcelExportService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    // Listen to route changes to determine if we should show the welcome card
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      // Show welcome card only on the exact /asset-home route
      // Hide it when navigating to child routes like /asset-home/facility
      this.showWelcomeCard = event.url === '/asset-home' || event.url === '/asset-home/';
    });

    // Check current route on initialization
    this.showWelcomeCard = this.router.url === '/asset-home' || this.router.url === '/asset-home/';
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigateToFeature(feature: string) {
    switch (feature) {
      case 'facilities':
        this.router.navigate(['/asset-home/facility']);
        break;
      case 'process-units':
        this.router.navigate(['/asset-home/process-unit']);
        break;
      case 'corrosion-loops':
        this.router.navigate(['/asset-home/corrosion-loop']);
        break;
      case 'equipment':
        this.router.navigate(['/asset-home/equipment']);
        break;
      case 'assets':
        this.router.navigate(['/asset-home/asset']);
        break;
      case 'parts':
        this.router.navigate(['/asset-home/parts']);
        break;
      case 'import-data':
        // Trigger file selection dialog
        this.onImportClick();
        break;
      case 'export-data':
        // Trigger export action
        this.onExportClick();
        break;
    }
  }
  
  onImportClick() {
    this.fileInput.nativeElement.click();
  }

  async onExportClick() {
    try {
      this.notificationService.showInfo('Generating Excel template...');
      
      const blob = await this.excelExportService.exportAll();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facility-template-${new Date().toISOString().split('T')[0]}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      this.notificationService.showSuccess('Excel template downloaded successfully');
    } catch (error) {
      console.error('Error generating Excel template:', error);
      this.notificationService.showError('Error generating Excel template. Please try again.');
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!this.isValidExcelFile(file)) {
        this.notificationService.showError('Please select a valid Excel file (.xlsx or .xls)');
        input.value = '';
        return;
      }

      // Validate file size (max 10MB)
      const maxSizeInMB = 10;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        this.notificationService.showError(`File size must be less than ${maxSizeInMB}MB`);
        input.value = '';
        return;
      }

      // Proceed with upload
      this.performUpload(file);
    }
  }

  private isValidExcelFile(file: File): boolean {
    const validExtensions = ['.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    return validExtensions.some(ext => fileName.endsWith(ext));
  }

  private async performUpload(file: File) {
    this.uploading = true;
    
    this.notificationService.showInfo(`Importing ${file.name}...`);

    try {
      const result = await lastValueFrom(this.facilityService.uploadFacilities(file));
      
      this.uploading = false;
      
      // Reset the file input
      this.fileInput.nativeElement.value = '';
      
      // Backend returns JobHistoryDTO with job ID and status after queuing the async job
      if (result && result.id) {
        this.notificationService.showSuccess(
          `Upload job submitted successfully. Job ID: ${result.id}. Check Job Tracking in System Management for progress.`
        );
      } else {
        // Unexpected response format
        this.notificationService.showWarning('Upload submitted but received unexpected response format.');
      }
      
    } catch (error) {
      this.uploading = false;
      console.error('Import error:', error);
      
      // Reset the file input
      this.fileInput.nativeElement.value = '';
      
      // Extract error message if available
      let errorMessage = 'Error importing file. Please check the file format and try again.';
      if (error && typeof error === 'object') {
        const err = error as any;
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.message) {
          errorMessage = err.message;
        }
      }
      
      this.notificationService.showError(errorMessage);
    }
  }
}
