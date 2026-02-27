/**
 * Landing page for Inspection Management Module with feature cards
 * 
 */

import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-inspection-mgmt-home',
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './inspection-mgmt-home.component.html',
  styleUrls: ['./inspection-mgmt-home.component.scss']
})
export class InspectionMgmtHomeComponent {
  
  constructor(private router: Router) {}
  
  navigateTo(route: string) {
    this.router.navigate([route]);
  }
}
