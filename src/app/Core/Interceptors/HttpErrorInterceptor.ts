import { AlertService } from './../../Shared/Services/AlertService';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {

    constructor(private AlertService: AlertService){}

    intercept( req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

      return next.handle(req).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 0) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', 'error', 'Network error. Please check your connection.')
          }
          // Unauthorized
          else if (error.status === 401) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', 'error', 'Unauthorized');

            console.error('Unauthorized:', error);
          }
          // ======== Forbidden =======
          else if (error.status === 403) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', 'error', 'Forbidden403');

          }
          // =========== Validation Errors ============
          else if (error.status === 400) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', 'error', 'Validation Error');

          }

          else if (error.status === 404) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', 'error', 'Not Found');
          }

          // ============= Server Errors ===========
          else if (error.status >= 500) {
            this.AlertService.ShowSweetAlert('error', 'error', 'Server error occurred.')
          }
          return throwError(() => error);
        })
      );
    }
}