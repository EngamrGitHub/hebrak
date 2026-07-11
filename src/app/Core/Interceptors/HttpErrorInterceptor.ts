import { AlertService } from './../../Shared/Services/AlertService';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {

    constructor(private AlertService: AlertService, private injector: Injector,){}

    intercept( req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {


      return next.handle(req).pipe(
        catchError((error: HttpErrorResponse) => {
          const translateService = this.injector.get(TranslateService);
          if (error.status === 0) {

            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('networkError'));
          }
          // Unauthorized
          else if (error.status === 401) {
            this.AlertService.HideSpinner();
            const translateService = this.injector.get(TranslateService);
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('unauthorized'));
          }
          // ======== Forbidden =======
          else if (error.status === 403) {
            this.AlertService.HideSpinner();
            const translateService = this.injector.get(TranslateService);
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('forbidden'));

          }
          // =========== Validation Errors ============
          else if (error.status === 400) {
            this.AlertService.HideSpinner();
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('forbidden'));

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