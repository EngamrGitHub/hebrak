import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingSpinnerComponent } from './Shared/ReusableComponents/loading-spinner/loading-spinner.component';
import { TranslateService } from '@ngx-translate/core';
import { LanguageService } from './Shared/Services/LanguageService';
import { SpinnerService } from './Shared/Services/SpinnerService';

@Component({
  selector: 'app-root',
   standalone: true,  
  imports: [RouterOutlet, LoadingSpinnerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Hebrak';

constructor(private LanguageService: LanguageService){}

}
