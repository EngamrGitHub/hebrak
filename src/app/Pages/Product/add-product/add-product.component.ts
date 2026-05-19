import { AlertService } from './../../../Shared/Services/AlertService';
import { ProductService } from './../../../Core/Services/ProductService';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MediaUploaderComponent } from "../../../Shared/ReusableComponents/media-uploader/media-uploader.component";
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, ValidationErrors, Validators, ReactiveFormsModule } from '@angular/forms';
import { catchError, map, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { CustomValidator } from '../../../Core/Validators/CustomValidators';
import { ProductDTO } from '../../../Core/Models/Interfaces/DTOs/Product/Product';

@Component({
  selector: 'app-add-product',
  imports: [CommonModule, MediaUploaderComponent, ReactiveFormsModule],
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.css'
})
export class AddProductComponent {


  constructor(private router: Router,
     private productService: ProductService, private alertService: AlertService){

  }

  AddProductForm = new FormGroup({
    Name: new FormControl('', {
        validators: [Validators.required], 
        asyncValidators:[this.UniqueNameValidator()],
        updateOn: 'blur'
    }),

    Media: new FormControl<File | null>(null,[Validators.required], [CustomValidator.MinImageSize(1600)] )

  })


  UniqueNameValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      return this.productService.IsNameUnique(control.value)
        .pipe(
          map(result => (result.data ? null : { isNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }


   SubmitAddingProduct()
   {
    
      if(this.AddProductForm.status=="VALID"){
        
        this.alertService.ShowSweetAlert('info','Adding Product','Do you want to continue', true).then(result=>{
          if(result.isConfirmed){
                 
            this.alertService.ShowLoadingOfSweatAlert('Processing...');
           
            let productDTO: ProductDTO= {
              Name:this.AddProductForm.controls.Name?.value!,
              Image: this.AddProductForm.controls.Media.value
            }
                this.productService.Add(productDTO).subscribe({
                  next:(outcome)=>{
                    if(outcome.success){
                      this.alertService.CloseLoadingOfSweatAlert();
                      this.alertService.ShowSweetAlert('info','success', 'added successfully')
                      // this.router.navigate(['/mainLayout', 'SizeOption'])
                    }else{
                      this.alertService.ShowSweetAlert('error','error', 'failed to add');
                      this.AddProductForm.reset();
                    }
                  }
                })
                }
              })

      }else{
        this.AddProductForm.markAllAsTouched();
      }

    }
  
}
