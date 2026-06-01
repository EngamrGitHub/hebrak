import { LanguageService } from './../../Shared/Services/LanguageService';
import { AlertService } from './../../Shared/Services/AlertService';
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SideBarComponent } from "../../Shared/ReusableComponents/side-bar/side-bar.component";
import { LoadingSpinnerComponent } from '../../Shared/ReusableComponents/loading-spinner/loading-spinner.component';
import { BaseLogic } from '../../Shared/Base/BaseLogic';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet,SideBarComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit {
  
  currentLanguage = 'ar';
 
  constructor(private languageService: LanguageService){
  }

  ngOnInit(): void {
    this.currentLanguage = this.languageService.getCurrentLanguage();
  }
   toggleLanguage(): void {
      this.currentLanguage = this.languageService.getCurrentLanguage();
      this.languageService.toggle();
      this.currentLanguage = this.currentLanguage === 'ar' ? 'en' : 'ar';
  }

}
