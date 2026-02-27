import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ActivityTrackerService } from './activity-tracker.service';
import { AuthService } from './auth.service';
import { CookieService } from 'ngx-cookie-service';

export interface RefreshTokenResponse {
  token: string;
  refreshToken?: string; // Optional - only if implementing token rotation
  expiresIn: number;
  message: string;
  user: any;
  roles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class TokenRefreshService {
  private apiUrl = `${environment.apiBaseUrl}/api/auth`;
  private checkInterval: Subscription | null = null;
  private readonly CHECK_INTERVAL = 60000; // Check every 1 minute
  private readonly ACTIVITY_THRESHOLD_MINUTES = 5; // User must be active within last 5 minutes
  private readonly REFRESH_THRESHOLD_MINUTES = 2; // Refresh if token expires within 2 minutes

  constructor(
    private http: HttpClient,
    private activityTracker: ActivityTrackerService,
    private authService: AuthService,
    private cookieService: CookieService
  ) {}

  startTokenRefreshMonitoring(): void {
    // Stop any existing monitoring
    this.stopTokenRefreshMonitoring();

    // Start periodic checking
    this.checkInterval = interval(this.CHECK_INTERVAL).subscribe(() => {
      this.checkAndRefreshToken();
    });

    // Initial check
    this.checkAndRefreshToken();
  }

  stopTokenRefreshMonitoring(): void {
    if (this.checkInterval) {
      this.checkInterval.unsubscribe();
      this.checkInterval = null;
    }
  }

  private checkAndRefreshToken(): void {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      return;
    }

    // Get current token
    const token = this.authService.getToken();
    if (!token) {
      console.log('No token found - user may need to login');
      return;
    }

    // Check token expiry
    const expiresIn = this.getTokenExpiryTime(token);
    if (expiresIn === null) {
      console.error('Unable to parse token expiry');
      return;
    }

    // If token is already expired or will expire soon
    const expiresInMinutes = expiresIn / 60;
    
    if (expiresInMinutes <= 0) {
      // Token is expired - attempt refresh immediately regardless of activity
      console.log('Token is expired - attempting immediate refresh');
      this.refreshToken(token);
      return;
    }
    
    if (expiresInMinutes <= this.REFRESH_THRESHOLD_MINUTES) {
      // Token expires soon - check activity before refreshing
      if (!this.activityTracker.isActiveWithinMinutes(this.ACTIVITY_THRESHOLD_MINUTES)) {
        console.log('User inactive and token expires soon - will logout on next activity');
        return;
      }
      
      console.log(`Token expires in ${expiresInMinutes.toFixed(2)} minutes - refreshing...`);
      this.refreshToken(token);
    }
  }

  private refreshToken(token: string): void {
    // Get the refresh token from localStorage
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      console.error('No refresh token available');
      this.authService.logout();
      return;
    }

    this.http.post<RefreshTokenResponse>(`${this.apiUrl}/refresh`, { token: refreshToken })
      .subscribe({
        next: (response) => {
          if (response && response.token) {
            console.log('Token refreshed successfully');
            this.updateAuthData(response);
          }
        },
        error: (error) => {
          console.error('Token refresh failed:', error);
          // If refresh fails, logout the user
          if (error.status === 401) {
            console.log('Refresh token expired - logging out');
            this.authService.logout();
          }
        }
      });
  }

  private updateAuthData(response: RefreshTokenResponse): void {
    // Update access token in localStorage
    localStorage.setItem('authToken', response.token);
    
    // Update cookie with new access token (expires in 30 minutes as per backend config)
    const expiresInMinutes = 30;
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + expiresInMinutes);
    
    this.cookieService.set('jwt_token', response.token, expiryDate, '/', undefined, false, 'Lax');
    
    console.log('Token and cookie updated successfully');

    // Note: Refresh token is not updated - it remains valid for 7 days
    // Only update if a new refresh token is provided (for token rotation)
    if (response.refreshToken) {
      localStorage.setItem('refreshToken', response.refreshToken);
    }
  }

  private getTokenExpiryTime(token: string): number | null {
    try {
      // Decode JWT token (simple base64 decode without validation)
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

  // Manual refresh method that can be called explicitly
  manualRefresh(): void {
    const token = this.authService.getToken();
    if (token) {
      this.refreshToken(token);
    }
  }
}
