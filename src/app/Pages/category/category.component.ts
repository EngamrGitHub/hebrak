import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, ValidationErrors, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule } from '@angular/forms';
import { Component } from '@angular/core';

import { MatExpansionModule } from '@angular/material/expansion';
import { MediaUploaderComponent } from "../../Shared/ReusableComponents/media-uploader/media-uploader.component";
import { catchError, map, Observable, of } from 'rxjs';
import { CategoryService } from '../../Core/Services/CategoryService';
import { CustomValidator } from '../../Core/Validators/CustomValidators';
import { ICategoryDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryDTO';
import { AlertService } from '../../Shared/Services/AlertService';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';







@Component({
  selector: 'app-category',
  imports: [MatExpansionModule, MediaUploaderComponent, ɵInternalFormsSharedModule, ReactiveFormsModule, CommonModule, TranslatePipe],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent {

  
  constructor(private categoryService: CategoryService, private AlertService: AlertService){

  }
  panelOpenState: boolean = true;

  form = new FormGroup({
    name: new FormControl('', { validators: [Validators.required, CustomValidator.EnglishSpaceAndNumbersOnly()], asyncValidators: [this.IsNameUniqueValidator()], updateOn: 'blur'}),
    nameAr: new FormControl('', { validators: [Validators.required, CustomValidator.ArabicSpaceAndNumbersOnly()], asyncValidators: [this.IsNameArUniqueValidator()], updateOn: 'blur'}),
    media: new FormControl<File | null>(null,[Validators.required], [CustomValidator.MinImageSize(1600), CustomValidator.ImageExtensionValidator()] )
  });


  IsNameUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      return this.categoryService.IsNameUnique(control.value)
        .pipe(
          map(result => (result.success ? null : { nameIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  IsNameArUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      return this.categoryService.IsNameArUnique(control.value)
        .pipe(
          map(result => (result.success ? null : { nameArIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  
  Submit(){

    if(this.form.status==="VALID"){

      this.AlertService.ShowLoadingOfSweatAlert();
      let DTO: ICategoryDTO = {

        Image: this.form.controls.media.value,
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!
      }
      this.categoryService.Add(DTO).subscribe({
        next:(result)=>{
          
          if(result.success){
            this.AlertService.ShowSweetAlert('success', 'adding category','Added successfully');
          }else{
            this.AlertService.ShowSweetAlert('error', 'adding category','Execution Failed');
          }
          this.form.reset();
        },
      })

    }else{
      this.form.markAllAsTouched();
    }
  }
   

}
