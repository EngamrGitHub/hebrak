import { SpinnerService } from './SpinnerService';
import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon, SweetAlertOptions } from 'sweetalert2';
import { LineLoadingBarService } from './LineLoadingBarService';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

constructor(private lineloadingBar: LineLoadingBarService, private spinnerService: SpinnerService) {} 
  ShowSweetAlert(
    icon: SweetAlertIcon = 'info',
    title: string = '',
    text: string = '',
    showCancelButton: boolean = false,
    position: SweetAlertOptions['position'] = 'center',
    showDenyButton: boolean = false,
    denyButtonText: string = '',
    confirmButtonColor: string = '#3085d6',
    cancelButtonColor: string = '#d33',
    preConfirm?: () => Promise<any> | any   // 👈 add this
  ) {

    const options: SweetAlertOptions = {
      icon,
      title: title || undefined,
      text: text || undefined,
      showCancelButton,
      position,
      showDenyButton,
      denyButtonText: denyButtonText || undefined,
      confirmButtonColor,
      cancelButtonColor,
      backdrop: true, // disable the background screen
      allowOutsideClick: false,
      allowEscapeKey: true,
      allowEnterKey: true // confirm the popup by pressing the Enter
    };

    return Swal.fire(options);
  }

  ShowLoadingOfSweatAlert(title: string = 'Loading...',  showCancelButton: boolean = false) {
    Swal.fire({
      title,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showCancelButton: showCancelButton,
      didOpen: () => {
        Swal.showLoading(); // 🔥 spinner
      }
    });
  }

  CloseSweatAlert() {
    Swal.close();
  }

  // ------------------

  StartLineLoading() {
    this.lineloadingBar.start();
  }

  CompleteLineLoading() {
    this.lineloadingBar.complete();
  }

  ShowSpinner() {
    this.spinnerService.Show();
  }

  HideSpinner() {
    this.spinnerService.Hide();
  }

  IsSweatAlertLoading(): boolean{
    return Swal.isLoading();
  }

  IsSpinnerLoading():boolean{
    return this.spinnerService.IsLoading();
  }
  
}