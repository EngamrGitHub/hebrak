import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { SpinnerService } from '../../Services/SpinnerService';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-loading-spinner',
  imports: [CommonModule],
  templateUrl: './loading-spinner.component.html',
  styleUrl: './loading-spinner.component.css'
})
export class LoadingSpinnerComponent {
  
  visible$: Observable<boolean>

  constructor(private spinnerService: SpinnerService) {
    this.visible$ = spinnerService.visible$;
  }
  
}
