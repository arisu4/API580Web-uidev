/**
 * API Interceptor
 * 
 * Change History
 * ==============
 * 13 Dec, 2025: Added 401 error handling to redirect to login on token expiry
 * 16 Sep, 2025: Using cookie service instead of localStorage
 */
import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { AuthService } from '../auth/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationService } from '../shared/services/notification.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  // Check if the request body is FormData (for file uploads)
  const isFormData = req.body instanceof FormData;
    
  // Get the JWT token from cookie or localStorage
  const cookieService = inject(CookieService);
  let authToken = cookieService.get('jwt_token');
  
  // If no token in cookie, try localStorage (fallback)
  if (!authToken) {
    authToken = localStorage.getItem('authToken') || '';
  }
  
  const router = inject(Router);
 // const authService = inject(AuthService);
  const snackBar = inject(MatSnackBar);
  const notificationService = inject(NotificationService);

  // Clone the request and add the authorization header
  if (authToken) {
	const headers : Record<string, string> = {
	  'Authorization': `Bearer ${authToken}`
	};

	if(!isFormData) {
		headers['Accept'] = 'application/json';
		headers['Content-Type'] = 'application/json';
	}
    const authReq = req.clone({
		setHeaders: headers
    });
	
	return next(authReq).pipe(
	  catchError((error: HttpErrorResponse) => {
	    console.error('HTTP Error:', error);
	    
	    // Handle 401 Unauthorized errors (expired or invalid token)
	    if (error.status === 401) {
	      console.warn('Token expired or invalid - redirecting to login');
	      
	      // Clear auth data and redirect to login
	     // authService.logout();
	      
	      // Don't navigate if already on login page
	      if (!router.url.includes('/login')) {
	        router.navigate(['/login'], { 
	          queryParams: { returnUrl: router.url, expired: 'true' }
	        });
	      }
	    }
	    
	    // Handle 403 Forbidden errors (insufficient permissions)
	    if (error.status === 403) {
	      console.warn('Access forbidden - insufficient permissions');
	      
	      // Show unauthorized access message
	      snackBar.open('Unauthorized Access', 'Dismiss', {
	        duration: 5000,
	        panelClass: ['error-snackbar'],
	        verticalPosition: 'top',
	        horizontalPosition: 'center'
	      });
	    }
	    
	    return throwError(() => error);
	  })
	);

  }
  
  // If no token, proceed with the original request
  return next(req);

};
