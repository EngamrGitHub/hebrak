import { LanguageService } from './../../Shared/Services/LanguageService';
import { AlertService } from './../../Shared/Services/AlertService';
import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { SideBarComponent } from "../../Shared/ReusableComponents/side-bar/side-bar.component";
import { LoadingSpinnerComponent } from '../../Shared/ReusableComponents/loading-spinner/loading-spinner.component';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { MatSidenavModule, MatSidenavContent } from '@angular/material/sidenav';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, SideBarComponent, MatSidenavModule, MatSidenavContent, MatIconModule, MatButtonModule, CommonModule, TranslatePipe],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit {

  currentLanguage = 'ar';
    private breakpointObserver = inject(BreakpointObserver);

  isMobile = false;
  mobileOpened = false;
  desktopOpened = true;

  constructor(private languageService: LanguageService){}

  ngOnInit(): void {
    this.currentLanguage = this.languageService.getCurrentLanguage();


    this.breakpointObserver
      .observe('(max-width: 767px)')
      .pipe(
        map(result => result.matches)
      )
      .subscribe(isMobile => {
        this.isMobile = isMobile;
      });
      
  }

  toggleLanguage(): void {
    this.currentLanguage = this.languageService.getCurrentLanguage();
    this.languageService.toggle();
    this.currentLanguage = this.currentLanguage === 'ar' ? 'en' : 'ar';
  }

  
   toggleSidebar(): void {

    if (this.isMobile) {
      this.mobileOpened = !this.mobileOpened;
    }
    else {
      this.desktopOpened = !this.desktopOpened;
    }

  }
  

}
