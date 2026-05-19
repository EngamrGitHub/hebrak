import { AlertService } from './../../../Shared/Services/AlertService';
import { Component, ElementRef, ViewChild, viewChild } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormsModule, PatternValidator, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from "@angular/router";
import { ColorOptionService } from '../../../Core/Services/ColorOptionService';
import { catchError, map, Observable, of } from 'rxjs';
import { CustomValidator } from '../../../Core/Validators/CustomValidators';
import { CommonModule } from '@angular/common';
import { ColorOptionDTO } from '../../../Core/Models/Interfaces/DTOs/ColorOption/ColorOptionDTO';

@Component({
  selector: 'app-add-color-option',
  imports: [RouterLink, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './add-color-option.component.html',
  styleUrl: './add-color-option.component.css'
})
export class AddColorOptionComponent {


  AddingColorOptionForm = new FormGroup({

    ColorName: new FormControl('', {
        validators: [Validators.required], 
        asyncValidators:[this.UniqueNameValidator()],
        updateOn: 'blur'
      },
    ),

    ColorHexCode: new FormControl('', [Validators.required, CustomValidator.HexColor()]),

  })
  
  
  constructor( private router: Router, private colorOptionService: ColorOptionService, private alertService: AlertService){
    // console.log(this.ColorOptionForm.controls);
  }


  UniqueNameValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      return this.colorOptionService.IsNameUnique(control.value)
        .pipe(
          map(result => (result.data ? null : { isNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  selectedColor:string=''


  OnColorSelected(event: Event) {

    const color = (event.target as HTMLInputElement).value;
    this.AddingColorOptionForm.controls.ColorHexCode.patchValue(color);
    this.AddingColorOptionForm.controls.ColorHexCode.markAsTouched();  
  
  }

  SubmitAddingColorOption()
  {
    
    if(this.AddingColorOptionForm.status=="VALID"){
      console.log("Valid()");

      this.alertService.ShowSweetAlert('info','Adding Color-Option','you want to continue', true).then(result=>{
      if(result.isConfirmed){
        this.alertService.ShowLoadingOfSweatAlert('Processing...');
 
        let colorOptionDTO: ColorOptionDTO= {
          Name:this.AddingColorOptionForm.controls.ColorName?.value!,
          HexCode: this.AddingColorOptionForm.controls.ColorHexCode?.value!,
        }
        this.colorOptionService.Add(colorOptionDTO).subscribe({
          next:(outcome)=>{
            if(outcome.success){
              this.alertService.CloseLoadingOfSweatAlert();
              this.router.navigate(['/mainLayout', 'ColorOption'])
            }else{
              this.alertService.ShowSweetAlert('error','error', 'failed to add');
            }
          }
        })
      }
    })
    }
    else{
      this.AddingColorOptionForm.markAllAsTouched();
      console.log("InValid()");
    }

  }
}
