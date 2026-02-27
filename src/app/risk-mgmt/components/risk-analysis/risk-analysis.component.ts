import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-risk-analysis',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './risk-analysis.component.html',
  styleUrls: ['./risk-analysis.component.scss']
})
export class RiskAnalysisComponent {
  private router = inject(Router);
  
  navigateToRiskAssessment() {
    this.router.navigate(['/risk/assessment'], { 
      state: { keepMenuExpanded: true, parentRoute: '/risk/analysis' } 
    });
  }
  
  navigateToRiskMatrix() {
    this.router.navigate(['/risk/matrix'], { 
      state: { keepMenuExpanded: true, parentRoute: '/risk/analysis' } 
    });
  }
  
  navigateToRiskReports() {
    this.router.navigate(['/risk/reports'], { 
      state: { keepMenuExpanded: true, parentRoute: '/risk/analysis' } 
    });
  }
  
  navigateToRiskTrends() {
    this.router.navigate(['/risk/trends'], { 
      state: { keepMenuExpanded: true, parentRoute: '/risk/analysis' } 
    });
  }
}
