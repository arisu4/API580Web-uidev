import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface JobHistoryDTO {
  id?: number;
  name: string;
  type: string;
  description?: string;
  params?: string;
  submittedBy: string;
  submittedByUsername?: string;
  submittedByName?: string;
  submittedOn?: string;
  status: 'SUBMITTED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress?: number;
  lastUpdatedOn?: string;
  statusDetail?: string;
  durationSeconds?: number;
}

@Injectable({
  providedIn: 'root'
})
export class JobHistoryService {
  private apiUrl = `${environment.apiBaseUrl}/api/sy/job-history`;

  constructor(private http: HttpClient) {}

  getAllJobs(): Observable<JobHistoryDTO[]> {
    return this.http.get<JobHistoryDTO[]>(this.apiUrl);
  }

  getMyJobs(): Observable<JobHistoryDTO[]> {
    return this.http.get<JobHistoryDTO[]>(`${this.apiUrl}/my-jobs`);
  }

  getJobsByUserId(userId: number): Observable<JobHistoryDTO[]> {
    return this.http.get<JobHistoryDTO[]>(`${this.apiUrl}/user/${userId}`);
  }

  getJobById(id: number): Observable<JobHistoryDTO> {
    return this.http.get<JobHistoryDTO>(`${this.apiUrl}/${id}`);
  }

  createJob(job: JobHistoryDTO): Observable<JobHistoryDTO> {
    return this.http.post<JobHistoryDTO>(this.apiUrl, job);
  }

  updateJob(id: number, job: JobHistoryDTO): Observable<JobHistoryDTO> {
    return this.http.put<JobHistoryDTO>(`${this.apiUrl}/${id}`, job);
  }

  deleteJob(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'SUBMITTED': return 'primary';
      case 'PROCESSING': return 'accent';
      case 'COMPLETED': return 'success';
      case 'FAILED': return 'warn';
      case 'CANCELLED': return 'default';
      default: return 'default';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'SUBMITTED': return 'schedule';
      case 'PROCESSING': return 'autorenew';
      case 'COMPLETED': return 'check_circle';
      case 'FAILED': return 'error';
      case 'CANCELLED': return 'cancel';
      default: return 'help';
    }
  }

  formatDuration(seconds?: number): string {
    if (!seconds) return '-';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  }
}
