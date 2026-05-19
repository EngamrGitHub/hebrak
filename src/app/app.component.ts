import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingSpinnerComponent } from './Shared/ReusableComponents/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-root',
   standalone: true,  
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Hebrak';

}
