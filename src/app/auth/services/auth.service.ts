import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { CookieService } from 'ngx-cookie-service';
import { PermissionService } from './permission.service';
import { RiskMatrixService } from '../../risk-mgmt/services/risk-matrix.service';

import { DEMO_USERS } from '../mock/userdata'; // Import the data array

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  expiresIn?: number;
  user: UserInfo;
  roles: string[];
}

export interface UserInfo {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  lastLoggedIn?: number;
}

//TBD : This should be replaced by DB Based roles
export type UserRole = 'Admin' | 'Analyst' | 'Inspector' | 'Senior Inspection Engineer' | 'Asset Manager';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiBaseUrl}/api/auth`;
  private currentUserSubject = new BehaviorSubject<UserInfo | null>(null);
  private userRolesSubject = new BehaviorSubject<UserRole[]>([]);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  public currentUser$ = this.currentUserSubject.asObservable();
  public userRoles$ = this.userRolesSubject.asObservable();
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private cookieService: CookieService,
    private permissionService: PermissionService,
    private riskMatrixService: RiskMatrixService
  ) {
    // Check if user is already logged in on service initialization
    this.checkExistingAuth();
  }


  login(credentials: LoginRequest): Observable<boolean> {
    // Use real API integration
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      switchMap((response: LoginResponse) => {
        if (response && response.token) {
          this.setAuthData(response);
          // Load user permissions after successful login
          return this.permissionService.loadUserPermissions().pipe(
            switchMap(() => {
              // After permissions are loaded, load risk matrix data
              console.log('Loading risk matrix data after login...');
              return this.riskMatrixService.loadAllCategories().pipe(
                map(() => true),
                catchError(error => {
                  console.error('Error loading risk matrix data:', error);
                  return of(true); // Continue even if risk matrix fails to load
                })
              );
            }),
            catchError(error => {
              console.error('Error loading permissions:', error);
              return of(true); // Continue even if permissions fail to load
            })
          );
        }
        return of(false);
      }),
      catchError((error) => {
        console.error('Login API error:', error);
        return of(false);
      })
    );
  }

  logout(): void {
    // Clear cookie token
    this.cookieService.delete('jwt_token');
    
    // Clear localStorage data
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRoles');
    
    this.currentUserSubject.next(null);
    this.userRolesSubject.next([]);
    this.isAuthenticatedSubject.next(false);
    
    // Clear permissions
    this.permissionService.clearPermissions();
    
    this.router.navigate(['/login']);
  }

  getCurrentUser(): UserInfo | null {
    return this.currentUserSubject.value;
  }

  getUserRoles(): UserRole[] {
    return this.userRolesSubject.value;
  }

  hasRole(role: UserRole): boolean {
    return this.userRolesSubject.value.includes(role);
  }

  hasAnyRole(roles: UserRole[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  getToken(): string | null {
    // Try localStorage first, then cookie
    return localStorage.getItem('authToken') || this.cookieService.get('jwt_token') || null;
  }

  // Role-based access control methods
  canAccessAssetManagement(): boolean {
    return this.hasAnyRole(['Admin', 'Analyst']);
  }

  canAccessUserManagement(): boolean {
    return this.hasRole('Admin');
  }

  canAccessInspection(): boolean {
    return this.hasAnyRole(['Admin', 'Analyst', 'Inspector', 'Senior Inspection Engineer']);
  }

  canAccessApproval(): boolean {
    return this.hasAnyRole(['Admin', 'Senior Inspection Engineer']);
  }

  private setAuthData(response: LoginResponse): void {
    // Store user authentication token in cookies (this will be used for API calls)
    const expiresInMinutes = response.expiresIn ? response.expiresIn / 60 : 30; // Default 30 minutes
    const expiresInDays = expiresInMinutes / (24 * 60); // Convert to days for cookie
    this.cookieService.set('jwt_token', response.token, expiresInDays);
    
    // Store user data in localStorage for quick access
    localStorage.setItem('authToken', response.token);
    localStorage.setItem('currentUser', JSON.stringify(response.user));
    localStorage.setItem('userRoles', JSON.stringify(response.roles));
    
    // Store refresh token if provided
    if (response.refreshToken) {
      localStorage.setItem('refreshToken', response.refreshToken);
    } else {
      // If no separate refresh token, use the same token
      localStorage.setItem('refreshToken', response.token);
    }

    this.currentUserSubject.next(response.user);
    this.userRolesSubject.next(response.roles as UserRole[]);
    this.isAuthenticatedSubject.next(true);
  }

  private checkExistingAuth(): void {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('currentUser');
    const rolesStr = localStorage.getItem('userRoles');

    if (token && userStr && rolesStr) {
      try {
        const user = JSON.parse(userStr);
        const roles = JSON.parse(rolesStr);
        
        // Check if token is expired or will expire soon
        const expiryTime = this.getTokenExpiryTime(token);
        if (expiryTime !== null && expiryTime <= 0) {
          // Token is expired, try to refresh
          console.log('Stored token is expired, attempting refresh...');
          this.attemptTokenRefresh();
          return;
        }
        
        this.currentUserSubject.next(user);
        this.userRolesSubject.next(roles);
        this.isAuthenticatedSubject.next(true);
        
        // Load permissions for the authenticated user
        this.permissionService.loadUserPermissions().subscribe({
          next: (permissions) => {
            console.log('Permissions loaded on app init:', permissions.length);
          },
          error: (err) => {
            console.error('Error loading permissions on app init:', err);
          }
        });
      } catch (error) {
        console.error('Error parsing stored auth data:', error);
        this.logout();
      }
    }
  }

  private getTokenExpiryTime(token: string): number | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp - currentTime; // Return seconds until expiry
      }
      return null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  private attemptTokenRefresh(): void {
    const refreshToken = localStorage.getItem('refreshToken');
    const userStr = localStorage.getItem('currentUser');
    const rolesStr = localStorage.getItem('userRoles');
    
    if (!refreshToken) {
      console.error('No refresh token available for expired token');
      this.logout();
      return;
    }

    // Temporarily set auth state with cached data while refreshing
    if (userStr && rolesStr) {
      try {
        const user = JSON.parse(userStr);
        const roles = JSON.parse(rolesStr);
        this.currentUserSubject.next(user);
        this.userRolesSubject.next(roles);
        this.isAuthenticatedSubject.next(true);
      } catch (error) {
        console.error('Error parsing cached user data during refresh:', error);
      }
    }

    // Attempt to refresh the token
    this.http.post<LoginResponse>(`${this.apiUrl}/refresh`, { token: refreshToken })
      .subscribe({
        next: (response) => {
          if (response && response.token) {
            console.log('Token refreshed successfully on app load');
            this.setAuthData(response);
            
            // Load permissions after refresh
            this.permissionService.loadUserPermissions().subscribe({
              next: (permissions) => {
                console.log('Permissions reloaded after token refresh:', permissions.length);
                
                // Load risk matrix data after permissions
                this.riskMatrixService.loadAllCategories().subscribe({
                  next: () => console.log('Risk matrix reloaded after token refresh'),
                  error: (err) => console.error('Error loading risk matrix after refresh:', err)
                });
              },
              error: (err) => console.error('Error loading permissions after refresh:', err)
            });
          }
        },
        error: (error) => {
          console.error('Token refresh failed on app load:', error);
          // If refresh fails, logout and redirect to login
          this.logout();
        }
      });
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { token, newPassword });
  }

  verifyResetToken(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/verify-reset-token`, { params: { token } });
  }
}
