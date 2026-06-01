import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { HttpErrorInterceptor } from './Core/Interceptors/HttpErrorInterceptor';


import { provideTranslateService, TranslateLoader,  TranslateModule } from '@ngx-translate/core';
import { provideTranslateHttpLoader, TranslateHttpLoader } from '@ngx-translate/http-loader';



export const appConfig: ApplicationConfig = {
  providers: [
    
    provideZoneChangeDetection({ eventCoalescing: true }),

    provideRouter(routes),


    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    
    {  provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },

    //---
    
    provideTranslateHttpLoader({ prefix: './assets/Localization/', suffix: '.json' }),
    
    provideTranslateService({
      fallbackLang: 'ar',
      loader:{  provide: TranslateLoader, useClass: TranslateHttpLoader }
    })

   ]
};
