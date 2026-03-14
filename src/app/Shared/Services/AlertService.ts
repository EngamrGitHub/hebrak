import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon, SweetAlertOptions } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  ShowSweetAlert(
    icon: SweetAlertIcon = 'info',
    title: string = '',
    text: string = '',
    showCancelButton: boolean = false,
    position: SweetAlertOptions['position'] = 'center',
    showDenyButton: boolean = false,
    denyButtonText: string = '',
    confirmButtonColor: string = '#3085d6',
    cancelButtonColor: string = '#d33'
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
}