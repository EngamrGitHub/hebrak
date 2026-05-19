import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LineLoadingBarService {

  private progressSubject = new BehaviorSubject<number>(0);
  progress$ = this.progressSubject.asObservable();

  private visibleSubject = new BehaviorSubject<boolean>(false);
  visible$ = this.visibleSubject.asObservable();

  start() {
    this.visibleSubject.next(true);
    this.progressSubject.next(10);
  }

  complete() {
    console.log("complete()")
    this.progressSubject.next(100);

    setTimeout(() => {
      this.visibleSubject.next(false);
      this.progressSubject.next(0);
    }, 1000);
  }
}