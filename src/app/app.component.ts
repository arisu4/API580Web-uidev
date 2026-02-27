import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd, NavigationExtras, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AuthService, UserInfo, UserRole } from './auth/services/auth.service';
import { ActivityTrackerService } from './auth/services/activity-tracker.service';
import { TokenRefreshService } from './auth/services/token-refresh.service';
import { PermissionService } from './auth/services/permission.service';
import { HierarchySelectionService } from './asset-mgmt/services/hierarchy-selection.service';
import { FacilityDisplayData } from './asset-mgmt/services/facility.service';
import { ProcessUnitData } from './asset-mgmt/services/process-unit.service';
import { CorrosionLoopData } from './asset-mgmt/components/corrosion-loop/corrosion-loop.component';
import { EquipmentData } from './asset-mgmt/components/equipment/equipment.component';
import { AssetData } from './asset-mgmt/components/asset/asset.component';
import { PartDisplayData } from './asset-mgmt/services/part.service';
import { VERSION } from '../environments/version';
import { AlertBellComponent } from './shared/components/alert-bell/alert-bell.component';

export interface RequiredPermission {
  module: string;
  resource?: string;
  action?: string;
}

interface MenuItem {
  label: string;
  route?: string;
  icon?: string;        // material icon name
  iconImage?: string;  // image path
  children?: MenuItem[];
  expanded?: boolean;
  requiredPermission?: RequiredPermission;
  queryParams?: { [key: string]: string | number | boolean };
}

interface BreadcrumbSegment {
  label: string;
  route: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    MatExpansionModule,
    AlertBellComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'RBI Management System';
  sidenavCollapsed = false;
  currentRoute = '';
  breadcrumb = '';
  breadcrumbSegments: BreadcrumbSegment[] = [];
  isAuthenticated = false;
  currentUser: UserInfo | null = null;
  userRoles: UserRole[] = [];
  selectedFacility: FacilityDisplayData | null = null;
  selectedProcessUnit: ProcessUnitData | null = null;
  selectedCorrosionLoop: CorrosionLoopData | null = null;
  selectedEquipment: EquipmentData | null = null;
  selectedAsset: AssetData | null = null;
  selectedPart: PartDisplayData | null = null;
  currentYear = new Date().getFullYear();
  private destroy$ = new Subject<void>();
  version = VERSION;

  allMenuItems: MenuItem[] = [
    {
      label: 'Asset Management',
      route: '/asset-home',
      iconImage: 'assets/image/icon .png',
      expanded: true,
      requiredPermission: { module: 'AM' },
      children: [
        {
          label: 'Facility',
          route: '/asset-home/facility',
          // icon: 'factory',
          iconImage: 'assets/image/Facility icon.png',
          requiredPermission: { module: 'AM', resource: 'FACILITY' }
        },
        {
          label: 'Process System',
          route: '/asset-home/process-unit',
          // icon: 'engineering',
          // icon:'construction',
          iconImage: 'assets/image/Process Units icon.png',
          requiredPermission: { module: 'AM', resource: 'PROCESS_UNIT' }
        },
        {
          label: 'Equipment',
          route: '/asset-home/equipment',
          // icon: 'precision_manufacturing',
          // icon:'build',
           iconImage: 'assets/image/Equipment icon.png',
          requiredPermission: { module: 'AM', resource: 'EQUIPMENT' }
        },
        {
          label: 'Corrosion Loop',
          route: '/asset-home/corrosion-loop',
          // icon: 'loop',
          // icon:'cycle',
           iconImage: 'assets/image/Corrosion Loops icon.png',
          requiredPermission: { module: 'AM', resource: 'CORROSION_LOOP' }
        },
        {
          label: 'Tag',
          route: '/asset-home/asset',
          // icon: 'local_offer',
          // icon:'bookmark',
            iconImage: 'assets/image/Assets icon.png',
          requiredPermission: { module: 'AM', resource: 'ASSET' }
        },
        {
          label: 'Parts',
          route: '/asset-home/parts',
          // icon: 'category',
          // icon:'widgets',
            iconImage: 'assets/image/Parts icon.png',
          requiredPermission: { module: 'AM', resource: 'PART' }
        }
      ]
    },
    {
      label: 'Risk Analysis',
      route: '/risk/analysis',
      iconImage: 'assets/image/riskanalysis2.png',
      expanded: false,
      requiredPermission: { module: 'RA' },
      children: [
        {
          label: 'Risk Assessment',
          route: '/risk/assessment',
          // icon: 'assessment',
          icon:'add_chart',
          requiredPermission: { module: 'RA', resource: 'RISK_ANALYSIS' },
          children: [
            { label: 'Part Risk Ranking', route: '/risk/parts/ranking', icon: 'build', requiredPermission: { module: 'RA', resource: 'RISK_RANKING' } },
            { label: 'Part Risk Matrix', route: '/risk/parts/matrix', icon: 'scatter_plot', requiredPermission: { module: 'RA', resource: 'RISK_MATRIX' } }
          ]
        },
        // { label: 'Risk Matrix', route: '/risk/matrix', icon: 'grid_on', requiredPermission: { module: 'RA', resource: 'RISK_MATRIX' } },
        { label: 'Risk Matrix', route: '/risk/matrix', icon: 'grid_view', requiredPermission: { module: 'RA', resource: 'RISK_MATRIX' } },
        // { label: 'Risk Reports', route: '/risk/reports', icon: 'bar_chart', requiredPermission: { module: 'RA', resource: 'RISK_REPORT' } }
        { label: 'Risk Reports', route: '/risk/reports', icon: 'bar_chart_4_bars', requiredPermission: { module: 'RA', resource: 'RISK_REPORT' } }
      ]
    },
    {
      label: 'Inspection',
      route: '/inspection',
      iconImage: 'assets/image/inspection2.png',
      expanded: false,
      requiredPermission: { module: 'RI' },
      children: [
        {
          label: 'Inspection Planning',
          route: '/inspection/planning',
          // icon: 'event_note',
          icon:'event_note',
          requiredPermission: { module: 'RI', resource: 'INSPECTION_PLANNING' }
        },
        {
          label: 'Anomaly Register',
          route: '/repair/anomalies',
          // icon: 'fact_check',
          icon:'playlist_add_check_circle',
          requiredPermission: { module: 'RI', resource: 'ANOMALY_REGISTER' }
        },
		/*
		 * NOT REQUIRED NOW
        {
          label: 'NDT Management',
          route: '/inspection/ndt',
          icon: 'engineering',
          requiredPermission: { module: 'RI', resource: 'NDT_MANAGEMENT' }
        },
		*/
        {
          label: 'Schedule Management',
          route: '/inspection/schedule',
          // icon: 'calendar_today',
          icon:'today',
          requiredPermission: { module: 'RI', resource: 'SCHEDULE_MANAGEMENT' }
        },
        {
          label: 'Defined Life Repair',
          route: '/repair/dlr',
          // icon: 'timer',
          icon:'schedule',
          requiredPermission: { module: 'RI', resource: 'DLR' }
        },
        {
          label: 'Active Inspections',
          route: '/inspection/list',
          queryParams: { status: 'ACTIVE' },
          // icon: 'assignment_ind',
          icon:'person',
          requiredPermission: { module: 'RI', resource: '*' ,action: 'W'  }
        },
        {
          label: 'Completed Inspections',
          route: '/inspection/list',
          queryParams: { status: 'CLOSED' },
          // icon: 'assignment_ind',
          icon:'badge',
          requiredPermission: { module: 'RI', resource: '*' ,action: 'W'  }
        },

        {
          label: 'Approve Inspections',
          route: '/approval/list',
          queryParams: { status: 'ACTIVE' },
          // icon: 'assignment_ind',
          icon:'assignment_turned_in',
          requiredPermission: { module: 'RI', resource: 'AA',action: 'A'}
        },
        {
          label: 'Closed Inspections',
          route: '/approval/list',
          queryParams: { status: 'CLOSED' },
          // icon: 'assignment_ind',
          icon:'verified',
          requiredPermission: { module: 'RI', resource: 'AA',action: 'A'}
        },
        {
          label: 'CML',
          route: '/inspection/cml',
          // icon: 'place',
          icon:'map',
          requiredPermission: { module: 'RI', resource: 'CML' }
        }
      ]
    },

    {
      label: 'User Management',
      route: '/user',
      iconImage: 'assets/image/usermanagement2.png',
      expanded: false,
      requiredPermission: { module: 'UM' },
      children: [
        // { label: 'User', route: '/user/user', icon: 'person', requiredPermission: { module: 'UM', resource: 'USER' } },
        { label: 'User', route: '/user/user', icon: 'account_circle', requiredPermission: { module: 'UM', resource: 'USER' } },
        // { label: 'Roles', route: '/user/roles', icon: 'admin_panel_settings', requiredPermission: { module: 'UM', resource: 'ROLE' } },
        { label: 'Roles', route: '/user/roles', icon: 'manage_accounts', requiredPermission: { module: 'UM', resource: 'ROLE' } },
        // { label: 'Permissions', route: '/user/permissions', icon: 'security', requiredPermission: { module: 'UM', resource: 'PERMISSION' } }
        { label: 'Permissions', route: '/user/permissions', icon: 'verified_user', requiredPermission: { module: 'UM', resource: 'PERMISSION' } }
      ]
    },
    {
      label: 'System Setting',
      route: '/system',
      iconImage: 'assets/image/System Sattings 1.png',
        // iconImage: 'assets/image/oil-pump2.png',
      expanded: false,
      requiredPermission: { module: 'SM' },
      children: [
        // { label: 'Master Data', route: '/system/master-data', icon: 'dataset', requiredPermission: { module: 'SM', resource: 'MASTER_DATA', action: '*' } },
        { label: 'Master Data', route: '/system/master-data', icon: 'view_list', requiredPermission: { module: 'SM', resource: 'MASTER_DATA', action: '*' } },
        // { label: 'General Settings', route: '/system/general', icon: 'tune', requiredPermission: { module: 'SM', resource: 'GENERAL_SETTINGS' , action: '*'} },
        { label: 'General Settings', route: '/system/general', icon: 'settings_applications', requiredPermission: { module: 'SM', resource: 'GENERAL_SETTINGS' , action: '*'} },
        // { label: 'View Setting', route: '/system/view-settings', icon: 'visibility', requiredPermission: { module: 'SM', resource: 'VIEW_SETTINGS', action: '*' } },
        { label: 'View Setting', route: '/system/view-settings', icon: 'restore_page', requiredPermission: { module: 'SM', resource: 'VIEW_SETTINGS', action: '*' }},
        
        // { label: 'Job Tracking', route: '/system/job-tracking', icon: 'history', requiredPermission: { module: 'SM', resource: 'JOBHISTORY', action: 'R' } },
        { label: 'Job Tracking', route: '/system/job-tracking', icon: 'work', requiredPermission: { module: 'SM', resource: 'JOBHISTORY', action: 'R' } },
        // { label: 'Backup & Restore', route: '/system/backup', icon: 'backup', requiredPermission: { module: 'SM', resource: 'BACKUP_RESTORE', action: '*' } },
        { label: 'Backup & Restore', route: '/system/backup', icon: 'save', requiredPermission: { module: 'SM', resource: 'BACKUP_RESTORE', action: '*' } }
      ]
    },
    {
      label: 'My Profile',
      route: 'my-profile',
      iconImage: 'assets/image/myprofile2.png',
    }
  ];

  menuItems: MenuItem[] = [];
  menuItemsCopy: MenuItem[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private hierarchySelection: HierarchySelectionService,
    private activityTracker: ActivityTrackerService,
    private tokenRefreshService: TokenRefreshService,
    private permissionService: PermissionService
  ) {
    console.log('AppComponent constructor called.');
    // Track user activity for session management
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.url;
      this.updateBreadcrumb();
      this.expandParentMenuForCurrentRoute();
    });
  }

  ngOnInit() {
    console.log('AppComponent initializing');

    // Subscribe to authentication status with router events
    this.authService.isAuthenticated$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(isAuthenticated => {
      this.isAuthenticated = isAuthenticated;
      
      // Start or stop token refresh monitoring based on authentication status
      if (isAuthenticated) {
        this.tokenRefreshService.startTokenRefreshMonitoring();
      } else {
        this.tokenRefreshService.stopTokenRefreshMonitoring();
      }
    });

    // Handle navigation-based redirects separately using router events
    // This ensures we check after navigation completes, not during initialization
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: any) => {
      const publicRoutes = ['/login', '/forgot-password', '/reset-password'];
      const currentUrl = event.urlAfterRedirects || event.url;
      console.log('currentUrl :', currentUrl);

      const isPublicRoute = publicRoutes.some(route => 
        currentUrl === route || currentUrl.startsWith(route + '?') || currentUrl.startsWith(route + '/')
      );
      
      console.log('Navigation completed:', currentUrl, 'Is Public:', isPublicRoute, 'Authenticated:', this.isAuthenticated);

      // Only redirect to login if not authenticated and not on a public route
      if (!this.isAuthenticated && !isPublicRoute) {
        console.log('Redirecting to login - not authenticated and not on public route');
        this.router.navigate(['/login']);
      }
    });

    // Subscribe to current user
    this.authService.currentUser$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      this.currentUser = user;
      this.menuDeepCopy();
    });

    // Subscribe to user roles
    this.authService.userRoles$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(roles => {
      this.userRoles = roles;
    });

    // Subscribe to user permissions
    this.permissionService.userPermissions$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(permissions => {
      console.log('AppComponent user permissions updated:', permissions);
      this.updateMenuItems();
    });

  }

  ngOnDestroy() {
    this.tokenRefreshService.stopTokenRefreshMonitoring();
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleSidenav() {
    this.sidenavCollapsed = !this.sidenavCollapsed;
  }

  navigate(route: string) {
    this.router.navigate([route]);
  }

  // Navigate to route
  onMenuItemClick(item: MenuItem, parent?: MenuItem) {
    // Always navigate first if route exists
    if (item.route) {
      const [path, queryString] = item.route.split('?');

      if (queryString) {
        const queryParams: { [key: string]: string } = {};
        const paramsArray = queryString.split('&');

        paramsArray.forEach(param => {
          const [key, value] = param.split('=');
          // Remove surrounding single quotes from the value
          queryParams[key] = value.replace(/^'|'$/g, '');
        });

        const navigationExtras: NavigationExtras = {
          queryParams: queryParams
        };
        this.router.navigate([path], navigationExtras);
      } else {
        this.router.navigate([path]);
      }
    }

    // Always expand/collapse if item has children (happens in same click as navigation)
    if (item.children) {
      // If we're expanding this menu and there's no parent, collapse all other top-level menus
      if (!item.expanded && !parent) {
        this.collapseAllMenus();
      }
      // If there's a parent, only collapse sibling menus at the same level
      if (!item.expanded && parent && parent.children) {
        parent.children.forEach(child => {
          if (child !== item && child.children) {
            child.expanded = false;
          }
        });
      }
      item.expanded = !item.expanded;
    }
  }//end menu item click

  private collapseAllMenus() {
    this.menuItems.forEach(menuItem => {
      if (menuItem.children) {
        menuItem.expanded = false;
      }
    });
  }

  private expandParentMenuForCurrentRoute() {
    // First collapse all menus
    this.menuItems.forEach(menuItem => {
      if (menuItem.children) {
        menuItem.expanded = false;
        // Also collapse nested children
        menuItem.children.forEach(child => {
          if (child.children) {
            child.expanded = false;
          }
        });
      }
    });

    // Then expand only the matching parent menu
    this.menuItems.forEach(menuItem => {
      if (menuItem.children) {
        this.expandMenuIfChildMatches(menuItem);
      }
    });
  }

  private expandMenuIfChildMatches(menuItem: MenuItem): boolean {
    if (!menuItem.children) {
      return false;
    }

    let shouldExpand = false;

    for (const child of menuItem.children) {
      // Check if this child's route matches
      if (child.route && this.currentRoute.startsWith(child.route)) {
        shouldExpand = true;
      }

      // Recursively check nested children
      if (child.children && this.expandMenuIfChildMatches(child)) {
        child.expanded = true;
        shouldExpand = true;
      }
    }

    if (shouldExpand) {
      menuItem.expanded = true;
    }

    return shouldExpand;
  }

  onBreadcrumbClick(segment: BreadcrumbSegment) {
    this.router.navigate([segment.route]);
  }

  logout() {

    this.authService.logout();
  }

  private menuDeepCopy(): void {
    this.menuItemsCopy = this.deepCopyMenuItems(this.allMenuItems);
  }

  private deepCopyMenuItems(items: MenuItem[]): MenuItem[] {
    return items.map(item => ({
      label: item.label,
      route: item.route,
      icon: item.icon,
      expanded: item.expanded,
      requiredPermission: item.requiredPermission ? { ...item.requiredPermission } : undefined,
      queryParams: item.queryParams ? { ...item.queryParams } : undefined,
      children: item.children ? this.deepCopyMenuItems(item.children) : undefined
    }));
  }

  private updateMenuItems() {
    console.log('Updating menu items...');
    this.menuItems = this.filterMenuItemsByPermission(this.menuItemsCopy);
    console.log('Filtered menu items:', this.menuItems);
  }

  private filterMenuItemsByPermission(items: MenuItem[]): MenuItem[] {
    return items.filter(item => {
      // Check permission-based access
      if (item.requiredPermission) {
        console.log('Checking permission for menu item:', item.label, item.requiredPermission);
        const { module, resource, action } = item.requiredPermission;

        // Call the appropriate overloaded method based 
        // on which parameters are defined
        let hasPermission: boolean;
        if (action && resource) {
          // All three parameters: module, resource, and action
          hasPermission = this.permissionService.hasActionPermission(module, resource, action);
        } else if (resource) {
          // Module and resource only
          hasPermission = this.permissionService.hasResourcePermission(module, resource);
        } else {
          // Module only
          hasPermission = this.permissionService.hasModulePermission(module);
        }

        if (!hasPermission) {
          return false;
        }
      }

      // Filter children recursively
      if (item.children) {
        item.children = this.filterMenuItemsByPermission(item.children);
        // Only show parent if it has visible children or a route
        return item.children.length > 0 || item.route;
      }

      return true;
    });
  }

  private updateBreadcrumb() {
    const routeParts = this.currentRoute.split('/').filter(part => part);
    if (routeParts.length === 0) {
      this.breadcrumb = 'Dashboard';
      this.breadcrumbSegments = [{ label: 'Dashboard', route: '/dashboard' }];
      return;
    }

    const [mainRoute, subRoute, subSubRoute] = routeParts;
    let breadcrumbParts: string[] = [];
    let segments: BreadcrumbSegment[] = [];

    switch (mainRoute) {
      case 'dashboard':
        this.updateDashboardBreadcrumb(breadcrumbParts, segments);
        break;
      case 'my-profile':
        this.updateMyProfileBreadcrumb(breadcrumbParts, segments);
        break;
      case 'access-denied':
        this.updateAccessDeniedBreadcrumb(breadcrumbParts, segments);
        break;
      case 'asset-home':
        this.updateAssetManagementBreadcrumb(subRoute, subSubRoute, breadcrumbParts, segments);
        break;
      case 'risk':
        this.updateRiskAnalysisBreadcrumb(subRoute, subSubRoute, breadcrumbParts, segments);
        break;
      case 'user':
        this.updateUserManagementBreadcrumb(subRoute, breadcrumbParts, segments);
        break;
      case 'system':
        this.updateSystemSettingBreadcrumb(subRoute, breadcrumbParts, segments);
        break;
      case 'inspection':
        this.updateInspectionBreadcrumb(breadcrumbParts, segments);
        break;
      case 'approval':
        this.updateApprovalBreadcrumb(breadcrumbParts, segments);
        break;
	  case 'repair':
	        this.updateRepairBreadcrumb(breadcrumbParts, segments);
	        break;
	  case 'repair':
		    this.updateCostBreadcrumb(breadcrumbParts, segments);
		    break;
      case 'login':
        this.updateLoginBreadcrumb(breadcrumbParts, segments);
        break;
      default:
        this.updateDefaultBreadcrumb(breadcrumbParts, segments);
        break;
    }

    this.breadcrumb = breadcrumbParts.join(' / ');
    this.breadcrumbSegments = segments;
  }

  private updateAssetManagementBreadcrumb(subRoute: string, subSubRoute: string, breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Asset Management');
    segments.push({ label: 'Asset Management', route: '/asset-home' });

    switch (subRoute) {
      case 'dashboard':
        breadcrumbParts.push('Asset Manager Dashboard');
        segments.push({ label: 'Asset Manager Dashboard', route: '/asset-home/dashboard' });
        break;
      case 'facility':
        this.updateFacilityBreadcrumb(breadcrumbParts, segments);
        break;
      case 'process-unit':
        this.updateProcessUnitBreadcrumb(breadcrumbParts, segments);
        break;
      case 'corrosion-loop':
        this.updateCorrosionLoopBreadcrumb(breadcrumbParts, segments);
        break;
      case 'equipment':
        this.updateEquipmentBreadcrumb(breadcrumbParts, segments);
        break;
      case 'asset':
        this.updateAssetBreadcrumb(breadcrumbParts, segments);
        break;
      case 'parts':
        this.updatePartsBreadcrumb(breadcrumbParts, segments);
        break;
    }
  }

  private updateFacilityBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    const facilityLabel = this.selectedFacility
      ? `Facility [${this.selectedFacility.facilityName}]`
      : 'Facility';
    breadcrumbParts.push(facilityLabel);
    segments.push({ label: facilityLabel, route: '/asset-home/facility' });
  }

  private updateProcessUnitBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    // Full nested path: Asset Management > Facility > Process Unit
    const facilityLabel = this.selectedFacility
      ? `Facility [${this.selectedFacility.facilityName}]`
      : 'Facility';
    const processUnitLabel = this.selectedProcessUnit
      ? `Process System [${this.selectedProcessUnit.unitName}]`
      : 'Process System';

    breadcrumbParts.push(facilityLabel);
    breadcrumbParts.push(processUnitLabel);
    segments.push({ label: facilityLabel, route: '/asset-home/facility' });
    segments.push({ label: processUnitLabel, route: '/asset-home/process-unit' });
  }

  private updateCorrosionLoopBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    // Full nested path: Asset Management > Facility > Process Unit > Corrosion Loop
    const facilityLabel = this.selectedFacility
      ? `Facility [${this.selectedFacility.facilityName}]`
      : 'Facility';
    const processUnitLabel = this.selectedProcessUnit
      ? `Process System [${this.selectedProcessUnit.unitName}]`
      : 'Process System';
    const corrosionLoopLabel = this.selectedCorrosionLoop
      ? `Corrosion Loop [${this.selectedCorrosionLoop.coeName}]`
      : 'Corrosion Loop';

    breadcrumbParts.push(facilityLabel);
    breadcrumbParts.push(processUnitLabel);
    breadcrumbParts.push(corrosionLoopLabel);
    segments.push({ label: facilityLabel, route: '/asset-home/facility' });
    segments.push({ label: processUnitLabel, route: '/asset-home/process-unit' });
    segments.push({ label: corrosionLoopLabel, route: '/asset-home/corrosion-loop' });
  }

  private updateEquipmentBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    const facilityLabel = this.selectedFacility
      ? `Facility [${this.selectedFacility.facilityName}]`
      : 'Facility';
    const processUnitLabel = this.selectedProcessUnit
      ? `Process System [${this.selectedProcessUnit.unitName}]`
      : 'Process System';
    const equipmentLabel = this.selectedEquipment
      ? `Equipment [${this.selectedEquipment.coeName}]`
      : 'Equipment';

    breadcrumbParts.push(facilityLabel);
    breadcrumbParts.push(processUnitLabel);
    breadcrumbParts.push(equipmentLabel);
    segments.push({ label: facilityLabel, route: '/asset-home/facility' });
    segments.push({ label: processUnitLabel, route: '/asset-home/process-unit' });
    segments.push({ label: equipmentLabel, route: '/asset-home/equipment' });
  }

  private updateAssetBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    // Full nested path: Asset Management > Facility > Process Unit > Equipment > Asset
    const facilityLabel = this.selectedFacility
      ? `Facility [${this.selectedFacility.facilityName}]`
      : 'Facility';
    const processUnitLabel = this.selectedProcessUnit
      ? `Process System [${this.selectedProcessUnit.unitName}]`
      : 'Process System';
    const clorequipmentLabel = this.selectedCorrosionLoop ?
      `Corrosion Loop [${this.selectedCorrosionLoop.coeName}]` : this.selectedEquipment
        ? `Equipment [${this.selectedEquipment.coeName}]`
        : 'Equipment';

    const assetLabel = this.selectedAsset
      ? `Tag [${this.selectedAsset.assetName}]`
      : 'Tag';

    breadcrumbParts.push(facilityLabel);
    breadcrumbParts.push(processUnitLabel);
    breadcrumbParts.push(clorequipmentLabel);
    breadcrumbParts.push(assetLabel);
    segments.push({ label: facilityLabel, route: '/asset-home/facility' });
    segments.push({ label: processUnitLabel, route: '/asset-home/process-unit' });
    segments.push({ label: clorequipmentLabel, route: this.selectedCorrosionLoop ? '/asset-home/corrosion-loop' : '/asset-home/equipment' });
    segments.push({ label: assetLabel, route: '/asset-home/asset' });
  }

  private updatePartsBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    // Full nested path: Asset Management > Facility > Process Unit > Equipment > Parts

    this.updateAssetBreadcrumb(breadcrumbParts, segments);
    const partLabel = this.selectedPart
      ? `Part [${this.selectedPart.partName}]`
      : 'Part';

    breadcrumbParts.push(partLabel);
    segments.push({ label: partLabel, route: '/asset-home/parts' });

  }


  private updateRiskAnalysisBreadcrumb(subRoute: string, subSubRoute: string, breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Risk Analysis');
    segments.push({ label: 'Risk Analysis', route: '/risk' });

    switch (subRoute) {
      case 'assessment':
        breadcrumbParts.push('Risk Assessment');
        segments.push({ label: 'Risk Assessment', route: '/risk/assessment' });
        break;
      case 'matrix':
        breadcrumbParts.push('Risk Matrix');
        segments.push({ label: 'Risk Matrix', route: '/risk/matrix' });
        break;
      case 'reports':
        breadcrumbParts.push('Risk Reports');
        segments.push({ label: 'Risk Reports', route: '/risk/reports' });
        if (subSubRoute && !isNaN(Number(subSubRoute))) {
          // This is a part risk report page with ID
          breadcrumbParts.push('Detail');
          segments.push({ label: 'Detail', route: `/risk/reports/${subSubRoute}` });
        }
        break;
      case 'assets':
        breadcrumbParts.push('Risk Assessment');
        segments.push({ label: 'Risk Assessment', route: '/risk/assessment' });
        if (subSubRoute === 'ranking') {
          breadcrumbParts.push('Asset Risk Ranking');
          segments.push({ label: 'Asset Risk Ranking', route: '/risk/assets/ranking' });
        } else if (subSubRoute === 'matrix') {
          breadcrumbParts.push('Asset Risk Matrix');
          segments.push({ label: 'Asset Risk Matrix', route: '/risk/assets/matrix' });
        }
        break;
      case 'parts':
        breadcrumbParts.push('Risk Assessment');
        segments.push({ label: 'Risk Assessment', route: '/risk/assessment' });
        if (subSubRoute === 'ranking') {
          breadcrumbParts.push('Part Risk Ranking');
          segments.push({ label: 'Part Risk Ranking', route: '/risk/parts/ranking' });
        } else if (subSubRoute === 'matrix') {
          breadcrumbParts.push('Part Risk Matrix');
          segments.push({ label: 'Part Risk Matrix', route: '/risk/parts/matrix' });
        } else if (subSubRoute && !isNaN(Number(subSubRoute))) {
          // This is a part detail page with ID
          breadcrumbParts.push('Part Risk Ranking');
          segments.push({ label: 'Part Risk Ranking', route: '/risk/parts/ranking' });
          breadcrumbParts.push('Part Risk Detail');
          segments.push({ label: 'Part Risk Detail', route: `/risk/parts/${subSubRoute}` });
        }
        break;
    }
  }

  private updateUserManagementBreadcrumb(subRoute: string, breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('User Management');
    segments.push({ label: 'User Management', route: '/user' });

    switch (subRoute) {
      case 'dashboard':
        breadcrumbParts.push('Admin Dashboard');
        segments.push({ label: 'Admin Dashboard', route: '/user/dashboard' });
        break;
      case 'user':
        breadcrumbParts.push('User');
        segments.push({ label: 'User', route: '/user/user' });
        break;
      case 'roles':
        breadcrumbParts.push('Roles');
        segments.push({ label: 'Roles', route: '/user/roles' });
        break;
      case 'permissions':
        breadcrumbParts.push('Permissions');
        segments.push({ label: 'Permissions', route: '/user/permissions' });
        break;
    }
  }

  private updateSystemSettingBreadcrumb(subRoute: string, breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('System Setting');
    segments.push({ label: 'System Setting', route: '/system' });

    switch (subRoute) {

      case 'backup':
        breadcrumbParts.push('Backup & Restore');
        segments.push({ label: 'Backup & Restore', route: '/system/backup' });
        break;

      case 'general':
        breadcrumbParts.push('General Settings');
        segments.push({ label: 'General Settings', route: '/system/general' });
        break;
      case 'master-data':
        breadcrumbParts.push('Master Data');
        segments.push({ label: 'Master Data', route: '/system/master-data' });
        break;
      case 'job-tracking':
        breadcrumbParts.push('Job Tracking');
        segments.push({ label: 'Job Tracking', route: '/system/job-tracking' });
        break;
    }
  }

  private updateInspectionBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Inspection');
    segments.push({ label: 'Inspection', route: '/inspection' });

    // Check for sub-routes
    const pathSegments = this.currentRoute.split('/');
    const subRoute = pathSegments[2]; // e.g., 'planning' from /inspection/planning

    if (subRoute === 'dashboard') {
      breadcrumbParts.push('Inspector Dashboard');
      segments.push({ label: 'Inspector Dashboard', route: '/inspection/dashboard' });
    } else if (subRoute === 'planning') {
      breadcrumbParts.push('Inspection Planning');
      segments.push({ label: 'Inspection Planning', route: '/inspection/planning' });
    } else if (subRoute === 'ndt') {
      breadcrumbParts.push('NDT Management');
      segments.push({ label: 'NDT Management', route: '/inspection/ndt' });
    } else if (subRoute === 'schedule') {
      breadcrumbParts.push('Schedule Management');
      segments.push({ label: 'Schedule Management', route: '/inspection/schedule' });
    } else if (subRoute === 'dlr') {
      breadcrumbParts.push('Defined Life Repair');
      segments.push({ label: 'Defined Life Repair', route: '/repair/dlr' });
    }
  }
  
  private updateRepairBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Repair');
    segments.push({ label: 'Repair', route: '/repair' });

    // Check for sub-routes
    const pathSegments = this.currentRoute.split('/');
    const subRoute = pathSegments[2]; // e.g., 'planning' from /inspection/planning

    if (subRoute === 'dlr') {
      breadcrumbParts.push('Defined Life Repair');
      segments.push({ label: 'Defined Life Repair', route: '/repair/dlr' });
    } else if (subRoute === 'dlr') {
      breadcrumbParts.push('Anomaly Register');
      segments.push({ label: 'Defined Life Repair', route: '/repair/anomaly' });
    }
  }
  
  private updateCostBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Cost Management');
    segments.push({ label: 'Cost Management', route: '/cost' });

    // Check for sub-routes
    const pathSegments = this.currentRoute.split('/');
    const subRoute = pathSegments[2]; // e.g., 'planning' from /inspection/planning

    if (subRoute === 'cost-analysis') {
      breadcrumbParts.push('Cost Analysis');
      segments.push({ label: 'Defined Life Repair', route: '/cost/cost-analysis' });
    }
  }

  private updateApprovalBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Inspection');
    segments.push({ label: 'Inspection', route: '/approval' });

    // Check for sub-routes
    const pathSegments = this.currentRoute.split('/');
    const subRoute = pathSegments[2]; // e.g., 'anomalies' from /approval/anomalies

    if (subRoute === 'anomalies') {
      breadcrumbParts.push('Anomaly Register');
      segments.push({ label: 'Anomaly Register', route: '/repair/anomalies' });
    } else if (subRoute === 'list') {
      breadcrumbParts.push('Inspection List');
      segments.push({ label: 'Inspection List', route: '/approval/list' });
    }
  }

  private updateLoginBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Login');
    segments.push({ label: 'Login', route: '/login' });
  }

  private updateDashboardBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Dashboard');
    segments.push({ label: 'Dashboard', route: '/dashboard' });
  }

  private updateMyProfileBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('My Profile');
    segments.push({ label: 'My Profile', route: '/my-profile' });
  }

  private updateAccessDeniedBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Access Denied');
    segments.push({ label: 'Access Denied', route: '/access-denied' });
  }
  

  private updateDefaultBreadcrumb(breadcrumbParts: string[], segments: BreadcrumbSegment[]) {
    breadcrumbParts.push('Unknown Route');
    segments.push({ label: 'Unknown Route', route: '/' });
  }

  getUserTooltip(): string {
    if (!this.currentUser) return '';

    const name = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
    const userid = this.currentUser.username;
    const roles = this.userRoles.length > 0 ? this.userRoles.join(', ') : 'No roles assigned';

    return `${name}\nUser ID: ${userid}\nRoles: ${roles}`;
  }

  navigateToHome(): void {
    const roles = this.authService.getUserRoles();
    if (roles.includes('Inspector')) {
      this.router.navigate(['/inspection/dashboard']);
    } else if (roles.includes('Admin')) {
      this.router.navigate(['/user/dashboard']);
    } else if (roles.includes('Asset Manager')) {
      this.router.navigate(['/asset-home/dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}
