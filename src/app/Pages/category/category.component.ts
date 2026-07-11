import { MatDividerModule } from '@angular/material/divider';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, ValidationErrors, Validators, ɵInternalFormsSharedModule, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MediaUploaderComponent } from "../../Shared/ReusableComponents/media-uploader/media-uploader.component";
import { catchError, finalize, map, Observable, of } from 'rxjs';
import { CategoryService } from '../../Core/Services/CategoryService';
import { CustomValidator } from '../../Core/Validators/CustomValidators';
import { ICategoryDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryDTO';
import { AlertService } from '../../Shared/Services/AlertService';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ICategoryGetDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryGetDTO';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Helper } from '../../Core/Helpers/Helper';
import { ICategoryPageParameters } from '../../Core/Models/Interfaces/PagesParameters/Category/ICategoryPageParameters';
import { IEnum } from '../../Core/Models/Interfaces/Helper/IEnum';
import { CategorySearchType } from '../../Core/Models/Interfaces/PagesParameters/Category/CategorySearchType';

@Component({
  selector: 'app-category',
  imports: [MatExpansionModule, MediaUploaderComponent, ɵInternalFormsSharedModule, MatDividerModule ,ReactiveFormsModule, CommonModule, TranslatePipe, MatPaginator, FormsModule],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent extends BaseLogic implements OnInit {

    PageParam: ICategoryPageParameters;
    PaginationResult: PaginationResult<ICategoryGetDTO> |null = null
    IsEditMode = false;
    EnableFormEditing = false;
    panelOpenState: boolean = true;
    SelectedCategory: ICategoryGetDTO | null = null;
    SearchTypes: IEnum[] = [];
  constructor(private categoryService: CategoryService, private AlertService: AlertService, private translateService: TranslateService){

    super();
    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      SearchText:null,
      CategorySearchType:CategorySearchType.name
    };
  }

  ngOnInit(): void {
    this.IsPageLoading = true;
    this.AlertService.ShowSpinner();
    this.GetPagedList();
    this.SearchTypes = Helper.FromEnumToArrOfObject(CategorySearchType);
  }

  form = new FormGroup({
    name: new FormControl('', { validators: [Validators.required, CustomValidator.EnglishNumbersSpacesOnly()], asyncValidators: [this.IsNameUniqueValidator()], updateOn: 'blur'}),
    nameAr: new FormControl('', { validators: [Validators.required, CustomValidator.ArabicSpaceAndNumbersOnly()], asyncValidators: [this.IsNameArUniqueValidator()], updateOn: 'blur'}),
    media: new FormControl<File| null>(null,[Validators.required], [CustomValidator.MinImageSize(1600), CustomValidator.ImageExtensionValidator()] )
  });



  IsNameUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      if ( this.IsEditMode && this.SelectedCategory && control.value === this.SelectedCategory.name) {
        return of(null);
      }

      return this.categoryService.IsNameUnique(control.value, this.SelectedCategory?.id)
        .pipe(
          map(result => (result.data ? null : { nameIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  IsNameArUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      if ( this.IsEditMode && this.SelectedCategory && control.value === this.SelectedCategory.nameAr) {
        return of(null);
      }

      return this.categoryService.IsNameArUnique(control.value, this.SelectedCategory?.id)
        .pipe(
          map(result => (result.data ? null : { nameArIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  onPageChange(pageEvent: PageEvent) {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }

  Submit(){

    if(this.form.status==="VALID"){

      this.IsSubmittingDataLoading = true;
      this.AlertService.ShowLoadingOfSweatAlert();
      let DTO: ICategoryDTO = {

        Image: this.form.controls.media.value,
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!
      }

      this.categoryService.Add(DTO).pipe(
        finalize(()=>{
            this.AlertService.ShowSweetAlert('info','success', 'added successfully')
            this.IsSubmittingDataLoading = false;          })
      ).subscribe({
        next:(result)=>{
          if(result.success){
            this.PageParam.PageNumber = 1;
            this.GetPagedList();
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
   

  GetPagedList(){
      this.categoryService.GetPagedList(this.PageParam).subscribe({
        next: (result)=>{
          if(result.success==true){
            this.PaginationResult = result.data;
            if(this.IsPageLoading)
              this.HidePageLoading();
          }
          else
            this.AlertService.ShowSweetAlert('error','Error',result.message!)
        },
      
    })
  }

  HidePageLoading(){
    this.IsPageLoading = false;
    this.AlertService.HideSpinner();
  }


async View(item: ICategoryGetDTO) {
  
  if(item.id == this.SelectedCategory?.id)
    return;

  this.IsEditMode = true;
  this.EnableFormEditing = false;
  this.SelectedCategory = item;

  const file = await Helper.FromURLToFile(item.originalUrl);

  this.form.disable();
  this.form.patchValue({
    name: item.name,
    nameAr: item.nameAr,
    media: file
  });

}

  EnableEditing() {
    this.EnableFormEditing = true;
    this.form.enable();
  }

  CancelEdit() {
    this.SelectedCategory= null;
    this.IsEditMode = false;
    this.EnableFormEditing = false;
    this.form.reset();
    this.form.enable();
  }


  Edit() {
    if(this.form.status==="VALID"){

      this.IsSubmittingDataLoading = true;
      this.AlertService.ShowLoadingOfSweatAlert();

      const imageToSend = this.form.controls.media.dirty? this.form.controls.media.value : null;

      let DTO: ICategoryDTO = {

        Image: imageToSend,
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!
      }

      this.categoryService.Edit( this.SelectedCategory?.id!, DTO).pipe(
        finalize(()=>{
            this.AlertService.ShowSweetAlert('info','success', this.translateService.instant("sucessOperation"))
            this.IsSubmittingDataLoading = false;         
          }
        )
      ).subscribe({
        next:(result)=>{
          if(result.success){
            this.PageParam.PageNumber = 1;
            this.GetPagedList();
          }else{
            this.AlertService.ShowSweetAlert('error', 'editing category','Execution Failed');
          }
          this.CancelEdit();
        },
      })

    }else{
      this.form.markAllAsTouched();
    }

  }



  searchIconClick() {
    this.GetPagedList()
  }

   applySearch(event: KeyboardEvent){
    if(event.key=== "Enter"){
      this.IsPageLoading = true;
      this.AlertService.ShowSpinner();
       this.GetPagedList();
       
    }
  }



}
