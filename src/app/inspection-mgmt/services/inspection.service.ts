/**
 * Inspection related service calls
 * 
 * Change history
 * ===============
 * 14 Nov, 2025: Approve/reject report
 * 21 Oct, 2025: Create Inspection plan for parts
 * 11 Oct, 2025: Get Inspection Report
 * 06 Oct, 2025: Save Plan
 * 11 Sep, 2025: Using environment variable to get the API url
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';

import {InspectionTask, BaseInspectionReport, UploadedFile} from '../../core/model/inspection';

import {Asset} from '../../core/model/asset';
import {PartRiskAssessmentDetail} from '../../core/model/part';


export interface ReportSubmissionPayload {
  reportData: BaseInspectionReport;
  filesToUpload: File[]; 
}

export interface InspectionTaskHistory {
  historyId: number;
  lineItemId: number;
  newStatus: string;
  previousStatus: string;
  changedBy: string;
  changeTimestamp: string; // Will be ISO string, parse to Date if needed
  rejectionReason: string | null;
  notes: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class InspectionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/inspection`;
  
  selectedAssets : Asset[] = [];

  constructor(private http: HttpClient) { }

  getInspectionPlan(user: string): Observable<InspectionTask[]> {
  	return this.http.get<InspectionTask[]>(this.apiUrl + "/plan");
  }

  getPendingTasks(user: string): Observable<InspectionTask[]> {
		return this.http.get<InspectionTask[]>(this.apiUrl + "/inspection-line-item/rows?statuses=Pending,In Progress, Rejected");
  }
  
  getCompletedTasks(user: string): Observable<InspectionTask[]> {
  	return this.http.get<InspectionTask[]>(this.apiUrl + "/inspection-line-item/status/Completed");
  }
  
  getClosedTasks(user: string): Observable<InspectionTask[]> {
  	return this.http.get<InspectionTask[]>(this.apiUrl + "/inspection-line-item/status/Approved");
  }

  getTasksByStatus(user: string, status: string): Observable<InspectionTask[]> {
  	return this.http.get<InspectionTask[]>(this.apiUrl + "/inspection-line-item/status/" + status);
  }

  getInspectionDetails(id: string): Observable<InspectionTask> {
  	return this.http.get<InspectionTask>(this.apiUrl + "/inspection-line-item/" + id);
  }
  
  getDashboardCounts(): Observable<any> {
  	return this.http.get<any>(this.apiUrl + "/inspection-line-item/status-counts");
  }
  
  getHistoryForLineItem(id: number): Observable<InspectionTaskHistory[]> {
  	return this.http.get<InspectionTaskHistory[]>(this.apiUrl + "/inspection-line-item/" + id + "/history");
  }
  
  approveReport(lineItemId: any, userId: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/inspection-line-item/approve/${lineItemId}`, 
		{
			userId: userId
		});
  }

  rejectReport(lineItemId: any, userId : string, rejectionReason : string, notes: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/inspection-line-item/reject/${lineItemId}`, 
		{
			userId: userId,
			rejectionReason : rejectionReason,
			notes: notes
		});
  }
  
  setSelectedAssets(assets : Asset[]) {
	this.selectedAssets = assets;
  }
  
  getSelectedAssets() : Asset[] {
	return this.selectedAssets;
  }
  
  /**
   * API to save the updated inspection plan
   * @param updatedList The list of plan.
   */
  savePlan(updatedList: InspectionTask[]): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/save-plan`, updatedList);
  }
  
  // Save draft plan for all selected parts
  createInspectionPlans(parts: PartRiskAssessmentDetail[]): Observable<void> {
	let inspectionLineItems = this.mapPartsToInspectionData(parts);
    return this.http.post<void>(`${this.apiUrl}/create-plans`, inspectionLineItems);
  }

  // Delete one plan line item
  deleteItem(lineItemId : number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/inspection-line-item/${lineItemId}`);
  }
  
  /**
   * API to submit inspection report
   * @param inspection report
   */
  submitInspectionData(formData: any, saveOnly : boolean = false): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/inspection-report?saveOnly=${saveOnly}`, formData);
  }
  
  getInspectionReportByLineItem(lineItemId: number): Observable<BaseInspectionReport> {
  	return this.http.get<BaseInspectionReport>(this.apiUrl + "/inspection-report/line-item/" + lineItemId);
  }
  
  getUploadedFilesForReport(reportId: number): Observable<UploadedFile[]> {
  	return this.http.get<UploadedFile[]>(this.apiUrl + "/inspection-report/files/" + reportId);
  }
    
  /**
   * Fetches the binary content of a file from the Spring Boot API.
   * @param fileId The ID of the file to fetch.
   * @returns An Observable of a Blob (binary data).
   */
  getFileContent(fileId: number): Observable<Blob> {
    const url = `${this.apiUrl}/inspection-report/file-content/${fileId}`;
    
    // IMPORTANT: Use { responseType: 'blob' } to handle binary data correctly
    return this.http.get(url, { responseType: 'blob' });
  }
  
  /**
     * Uploads raw RT data files (e.g., Excel/CSV) and triggers a back-end parsing process.
     * The back-end is responsible for extracting ALL data, including header information,
     * and returning a fully structured RTInspectionReport object.
     * * @param file The File of documents uploaded by the user.
     * @returns An Observable of the fully parsed RTInspectionReport model.
     */
    uploadAndParseData(file: File): Observable<BaseInspectionReport> {
      
      // 1. Create FormData object
      const formData = new FormData();
      formData.append(`files`, file, file.name); 

      // 3. Make the HTTP POST request to the parsing endpoint
      // The back-end will extract all header and detail data from the file content.
      return this.http.post<BaseInspectionReport>(
        `${this.apiUrl}/inspection-report/parse-data`, 
        formData
      );
    }
  
  /**
   * Utility / mapping functions
   */
  
  mapPartsToInspectionData(parts: PartRiskAssessmentDetail[]): InspectionTask[]  {
    // Use map to transform each Part object
	// A utility function to generate a due date, e.g., 6 months from today
	const getNextDueDate = (months: number = 1): string => {
	  const date = new Date();
	  date.setMonth(date.getMonth() + months);
	  return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
	};
	
    return parts.map((part) => {
      // Determine the priority based on the RiskLevel (example logic)
      let priority: string;
      if (part.riskLevel.toLowerCase().includes('high')) {
        priority = 'Urgent';
      } else if (part.riskLevel.toLowerCase().includes('medium')) {
        priority = 'Standard';
      } else {
        priority = 'Low';
      }

      // Create the InspectionData object
      const inspectionLineItem: InspectionTask = {
        // Direct mapping from Part
        partId: part.partId,
        partName: part.partName,

        // Initialized/Default values for the Inspection
        lineItemId: 0, // Should be set by DB
        inspectionType: part.inspectionPlanRecommended, 
        inspectionMethod: 'Visual/NDE',
        inspectionStatus: 'Pending',
        inspector: '',
		inspectionIntervalMonths : 12, // TBD
        
        // Derived fields
        priority: priority,
        nextDueDate: getNextDueDate(1), // Set default due date 6 months out
      };

      return inspectionLineItem;
    });
  }//end mapPartsToInspectionData;
  
}
