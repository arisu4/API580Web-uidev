import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { JobHistoryService, JobHistoryDTO } from '../../services/job-history.service';
import { JobDetailsDialogComponent } from './job-details-dialog.component';

@Component({
  selector: 'app-job-tracking',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ],
  templateUrl: './job-tracking.component.html',
  styleUrls: ['./job-tracking.component.scss']
})
export class JobTrackingComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  searchTerm = '';
  loading = false;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50];
  
  displayedColumns: string[] = ['name', 'type', 'description', 'submittedBy', 'submittedOn', 'status', 'progress', 'lastUpdatedOn', 'actions'];
  
  dataSource = new MatTableDataSource<JobHistoryDTO>([]);
  selectedJob: JobHistoryDTO | null = null;

  constructor(
    private jobHistoryService: JobHistoryService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadJobs();
  }
  
  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.filterPredicate = (data: JobHistoryDTO, filter: string): boolean => {
      const searchStr = filter.toLowerCase();
      return data.name.toLowerCase().includes(searchStr) ||
             (data.type?.toLowerCase().includes(searchStr) || false) ||
             data.status.toLowerCase().includes(searchStr) ||
             (data.description?.toLowerCase().includes(searchStr) || false) ||
             (data.statusDetail?.toLowerCase().includes(searchStr) || false);
    };
  }

  loadJobs(): void {
    this.loading = true;
    this.jobHistoryService.getAllJobs().subscribe({
      next: (jobs) => {
        this.dataSource.data = jobs;
        this.loading = false;
        // Ensure paginator is connected after view updates
        setTimeout(() => {
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
        });
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.dataSource.filter = term;
    
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  onSelect(job: JobHistoryDTO): void {
    if (this.isSelected(job)) {
      this.selectedJob = null;
    } else {
      this.selectedJob = job;
    }
  }

  isSelected(job: JobHistoryDTO): boolean {
    return this.selectedJob?.id === job.id;
  }

  onView(job: JobHistoryDTO): void {
    this.dialog.open(JobDetailsDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      maxHeight: '90vh',
      data: job,
      panelClass: 'job-details-dialog-container'
    });
  }

  onRefresh(job: JobHistoryDTO): void {
    this.loadJobs();
  }

  getColumnValue(element: any, key: string): string {
    return element[key];
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'COMPLETED': return 'status-completed';
      case 'FAILED': return 'status-failed';
      case 'PROCESSING': return 'status-processing';
      case 'SUBMITTED': return 'status-submitted';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  getNoDataIcon(): string {
    return this.searchTerm ? 'search_off' : 'inbox';
  }

  getNoDataMessage(): string {
    if (this.searchTerm) {
      return `No jobs found matching "${this.searchTerm}"`;
    }
    return 'No job history available';
  }
}
