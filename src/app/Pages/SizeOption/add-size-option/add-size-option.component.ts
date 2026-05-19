import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SizeOptionService } from '../../../Core/Services/SizeOptionService';
import { AlertService } from '../../../Shared/Services/AlertService';
import { catchError, map, Observable, of } from 'rxjs';
import { ColorOptionDTO } from '../../../Core/Models/Interfaces/DTOs/ColorOption/ColorOptionDTO';
import { SizeOptionDTO } from '../../../Core/Models/Interfaces/DTOs/SizeOptionDTOs/SizeOptionDTO';
import { MediaUploaderComponent } from '../../../Shared/ReusableComponents/media-uploader/media-uploader.component';

@Component({
  selector: 'app-add-size-option',
  imports: [RouterLink, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './add-size-option.component.html',
  styleUrl: './add-size-option.component.css'
})
export class AddSizeOptionComponent {

  AddingSizeOptionForm = new FormGroup({

    SizeOptionName: new FormControl('', {
        validators: [Validators.required], 
        asyncValidators:[this.UniqueNameValidator()],
        updateOn: 'blur'
      },
    ),

  });


  constructor( private router: Router, private sizeOptionService: SizeOptionService, private alertService: AlertService){ 

  }

  UniqueNameValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      return this.sizeOptionService.IsNameUnique(control.value)
        .pipe(
          map(result => (result.data ? null : { isNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }
  

  
    SubmitAddingColorOption()
    {
    
      if(this.AddingSizeOptionForm.status=="VALID"){

        this.alertService.ShowSweetAlert('info','Adding Size-Option','you want to continue', true).then(result=>{
        if(result.isConfirmed){
         
          this.alertService.ShowLoadingOfSweatAlert('Processing...');
   
          let sizeOptionDTO: SizeOptionDTO= {
            Name:this.AddingSizeOptionForm.controls.SizeOptionName?.value!,
        }
        this.sizeOptionService.Add(sizeOptionDTO).subscribe({
          next:(outcome)=>{
            if(outcome.success){
              this.alertService.CloseLoadingOfSweatAlert();
              this.router.navigate(['/mainLayout', 'SizeOption'])
            }else{
              this.alertService.ShowSweetAlert('error','error', 'failed to add');
            }
          }
        })
        }
      })

      }
      else{
        this.AddingSizeOptionForm.markAllAsTouched();
        console.log("InValid()");
        
      }
  
    }
    
  

}
