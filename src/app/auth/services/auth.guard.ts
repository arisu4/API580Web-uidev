/**
 * All the Auth Gaurds
 * 
 * Change History
 * ==============
 * 01 Jan, 2026: Added Auth Guard for Cost and Repair Management
 * 17 Nov, 2025: Added Auth Guard for Senior Inspection Engineer
 * 17 Nov, 2025: Added BaseAuthGuard to show error message
 */
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { PermissionService } from './permission.service';
import { NotificationService } from '../../shared/services/notification.service';

import { MatSnackBar } from '@angular/material/snack-bar';

abstract class BaseAuthGuard {
	snackBar = inject(MatSnackBar);
	notificationService = inject(NotificationService);
	
	showError(message?: string): void {
		let errorMessage = message? message : 
			"You don't have access to this page. Redirecting to Dashboard"; 
	    this.snackBar.open(errorMessage, 'Dismiss', {
	      duration: 10000, // Display for 10 seconds
	      panelClass: ['error-snackbar'], // Optional CSS class for styling
		  verticalPosition: 'top'
	    });
		
		// Also add to alert notification bell
		this.notificationService.showError(errorMessage, 10000);
    }
}//end Base AuthGuard

@Injectable({
  providedIn: 'root'
})
export class AuthGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated) {
          return true;
        } else {
          this.router.navigate(['/login']);
          return false;
        }
      })
    );
  }

  canActivateChild(): Observable<boolean> {
    return this.canActivate();
  }
}

@Injectable({
  providedIn: 'root'
})
export class AdminGuard {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    return this.authService.userRoles$.pipe(
      take(1),
      map(roles => {
        if (roles.includes('Admin')) {
          return true;
        } else {
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class AssetManagementGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
    super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('AM')) {
          return true;
        } else {
          this.showError('You do not have permission to access Asset Management');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class RiskManagementGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
    super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('RA')) {
          return true;
        } else {
          this.showError('You do not have permission to access Risk Management');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class UserManagementGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
    super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('UM')) {
          return true;
        } else {
          this.showError('You do not have permission to access User Management');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class InspectionGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    console.log('InspectionGuard: Checking access permissions');
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('RI')) {
          return true;
        } else {
          this.showError('You do not have required permissions.');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class SeniorInspectionGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && (this.permissionService.hasActionPermission('RI', 'INSPECTION_APPROVAL','A') || 
                                this.permissionService.hasActionPermission('RI', 'ANOMALY_REGISTER','A' ))) {
          return true;
        } else {
		  this.showError('You do not have required permissions.');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}


/**
 * Cost Management Guaied
 * May need new role???
 */
@Injectable({
  providedIn: 'root'
})
export class CostManagementGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    console.log('CostManagementGuard: Checking access permissions');
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('RI')) {
          return true;
        } else {
          this.showError('You do not have required permissions.');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}//end CostManagementGuard

/**
 * Repair Management Guaied
 * May need new role???
 */
@Injectable({
  providedIn: 'root'
})
export class RepairManagementGuard extends BaseAuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    console.log('CostManagementGuard: Checking access permissions');
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasModulePermission('RI')) {
          return true;
        } else {
          this.showError('You do not have required permissions.');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}//end RepairManagementGuard



/**
 * Generic Permission Guard - NOT injectable, only instantiated through createPermGuard factory
 */
class PermGuard extends BaseAuthGuard {

  constructor(
    private authService: AuthService,
    private router: Router,
    private permissionService: PermissionService,
    private moduleName: string,
    private resourceName: string,
    private action: string
  ) {
	super();
  }

  canActivate(): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated && this.permissionService.hasActionPermission(this.moduleName, this.resourceName, this.action)) {
          return true;
        } else {
		  this.showError('You do not have required permissions.');
          this.router.navigate(['/access-denied']);
          return false;
        }
      })
    );
  }
}

/**
 * Factory function to create PermGuard with specific permissions
 * Usage in routes: canActivate: [AuthGuard, createPermGuard('SY', 'MASTER_DATA', 'R')]
 */
export function createPermGuard(module: string, resource: string, action: string) {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const permissionService = inject(PermissionService);
    
    const guard = new PermGuard(authService, router, permissionService, module, resource, action);
    return guard.canActivate();
  };
}