import { AlertService } from './AlertService';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  private readonly supportedLanguages = ['ar', 'en'];

  constructor(private translate: TranslateService, private AlertService: AlertService) {
    this.initialize();
  }

  initialize(): void {
    this.translate.addLangs(this.supportedLanguages);
    const savedLanguage = localStorage.getItem('lang');
    const language = savedLanguage && this.supportedLanguages.includes(savedLanguage) ? savedLanguage : 'ar';
    this.setLanguage(language);
  }

  setLanguage(language: string): void {
    if (this.translate.getCurrentLang() ===language) return;
    this.AlertService.ShowSpinner();
    this.translate.use(language).subscribe({
      next: ()=>{
        localStorage.setItem('lang', language);
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        this.AlertService.HideSpinner();
      },
      error:(error)=>{
         this.AlertService.HideSpinner();
      }
    });
  }

  getCurrentLanguage(): string {
    return this.translate.getCurrentLang() || 'ar';
  }

  toggle(): void {
    const current = this.getCurrentLanguage();
    const next = current === 'ar' ? 'en' : 'ar';
    this.setLanguage(next);
  }

}