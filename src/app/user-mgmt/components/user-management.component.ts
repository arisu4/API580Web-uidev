import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatCardModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit, OnDestroy {
  showWelcomeCard = true;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    // Listen to route changes to determine if we should show the welcome card
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      // Show welcome card only on the exact /user route
      // Hide it when navigating to child routes like /user/user or /user/roles
      this.showWelcomeCard = event.url === '/user' || event.url === '/user/';
    });

    // Check current route on initialization
    this.showWelcomeCard = this.router.url === '/user' || this.router.url === '/user/';
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigateToFeature(feature: string) {
    switch (feature) {
      case 'users':
        this.router.navigate(['/user/user']);
        break;
      case 'roles':
        this.router.navigate(['/user/roles']);
        break;
      case 'permissions':
        this.router.navigate(['/user/permissions']);
        break;
    }
  }
}
