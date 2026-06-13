import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {

  private visibleSubject = new BehaviorSubject<boolean>(false);
  visible$ = this.visibleSubject.asObservable();

  
  Show() {
    this.visibleSubject.next(true);
  }

  Hide() {
    this.visibleSubject.next(false);
  }

  IsLoading(): boolean {
    return this.visibleSubject.value;
  }
}