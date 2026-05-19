import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { LineLoadingBarService } from '../../Services/LineLoadingBarService';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-line-loading-bar',
  imports: [CommonModule],
  templateUrl: './line-loading-bar.component.html',
  styleUrl: './line-loading-bar.component.css'
})

export class LineLoadingBarComponent {

  progress$: Observable<number>;
  visible$: Observable<boolean>;

  constructor(private lineLoadingBarService: LineLoadingBarService) {
    this.progress$ = this.lineLoadingBarService.progress$;
    this.visible$ = this.lineLoadingBarService.visible$;
  }

}
