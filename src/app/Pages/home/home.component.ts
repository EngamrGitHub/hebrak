import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../Shared/Services/LanguageService';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private languageService = inject(LanguageService);
  currentLanguage = 'ar';

  ngOnInit(): void {
    this.currentLanguage = this.languageService.getCurrentLanguage();
  }

  toggleLanguage(): void {
    this.languageService.toggle();
    this.currentLanguage = this.languageService.getCurrentLanguage();
  }
}
