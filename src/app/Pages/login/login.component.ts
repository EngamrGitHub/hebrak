import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AbstractControl, AsyncValidatorFn, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  loginForm: FormGroup;
   showPassword = false;

   constructor(private FB: FormBuilder){
    this.loginForm = FB.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]]
    })
   }
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

}
