import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-system-setting',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './system-setting.component.html',
  styleUrls: ['./system-setting.component.scss']
})
export class SystemSettingComponent implements OnInit {
  
  showWelcome = true;
  
  constructor(private router: Router) {}
  
  ngOnInit() {
    // Listen to route changes to determine if we should show welcome content
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.showWelcome = event.url === '/system' || event.url === '/system/general';
    });
    
    // Check initial route
    this.showWelcome = this.router.url === '/system' || this.router.url === '/system/general';
  }
  
  navigateToMasterData() {
    this.router.navigate(['/system/master-data']);
  }
  
  navigateToJobTracking() {
    this.router.navigate(['/system/job-tracking']);
  }
  
}
