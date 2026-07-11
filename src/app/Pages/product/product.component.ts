import { LanguageService } from './../../Shared/Services/LanguageService';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ProductService } from './../../Core/Services/ProductService';
import { AlertService } from './../../Shared/Services/AlertService';
import { Component, OnInit } from '@angular/core';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { IProductGetDTO } from '../../Core/Models/Interfaces/DTOs/Product/IProductGetDTO';
import { IVariantPageParameters } from '../../Core/Models/Interfaces/PagesParameters/Variant/IVariantPageParameters';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { IProductPageParameters } from '../../Core/Models/Interfaces/PagesParameters/Product/IProductPageParameters';
import { ProductSearchType } from '../../Core/Models/Interfaces/PagesParameters/Product/ProductSearchType';
import { IEnum } from '../../Core/Models/Interfaces/Helper/IEnum';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { CustomValidator } from '../../Core/Validators/CustomValidators';
import { catchError, finalize, forkJoin, map, Observable, of } from 'rxjs';
import { Helper } from '../../Core/Helpers/Helper';
import { VariantService } from '../../Core/Services/VariantService';
import { IVariantDropdownDTO } from '../../Core/Models/Interfaces/DTOs/Variant/IVariantDropdownDTO';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { IProductDTO } from '../../Core/Models/Interfaces/DTOs/Product/IProductDTO';
import { TomSelectComponent } from '../../Shared/ReusableComponents/tom-select/tom-select.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-product',
  imports: [TomSelectComponent, FormsModule, 
     MatAutocompleteModule, TranslatePipe, MatExpansionModule, ɵInternalFormsSharedModule, ReactiveFormsModule, CommonModule, MatIconModule, MatFormFieldModule, MatPaginatorModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent extends BaseLogic implements OnInit {

  PaginationResult: PaginationResult<IProductGetDTO> |null = null
  PageParam: IProductPageParameters;

  IsEditMode = false;
  EnableFormEditing = false;
  SelectedProduct: IProductGetDTO | null = null;

  CurrentLang!: string;
	private LastAppliedSearchText: string | null = null;

  VariantsForDropdown: IVariantDropdownDTO[] = [];

  SearchTypes: IEnum[] = [];


  form = new FormGroup({
      name: new FormControl('', { validators: [Validators.required, CustomValidator.EnglishNumbersSpacesOnly()], asyncValidators: [this.IsNameUniqueValidator()], updateOn: 'blur'}),
      nameAr: new FormControl('', { validators: [Validators.required, CustomValidator.ArabicSpaceAndNumbersOnly()], asyncValidators: [this.IsNameArUniqueValidator()], updateOn: 'blur'}),
      variantId: new FormControl<number|null>(null, { validators: [Validators.required], asyncValidators: [], updateOn: 'blur'}),
  });


  

  constructor(private AlertService: AlertService, private productService: ProductService,
    private translateService: TranslateService, private languageService: LanguageService, private variantService: VariantService
  ){
    super();
    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      SearchText:null,
      ProductSearchType :ProductSearchType.name
    };
  }

  ngOnInit(): void {
    
    this.IsPageLoading = true;

    this.AlertService.ShowSpinner();


    this.translateService.onLangChange.subscribe(() => {
      this.CurrentLang = this.languageService.getCurrentLanguage();
    });

    this.SearchTypes = Helper.FromEnumToArrOfObject(ProductSearchType);
    this.LoadRequiredData(); 

  }

  LoadRequiredData() {
    this.LoadCategoryAndPagedVariant();
  }

  LoadCategoryAndPagedVariant(){
    forkJoin({
      variantsForDropdown: this.variantService.GetAllForDropdown(),
      pagedList: this.productService.GetPagedList(this.PageParam),
    })
    .subscribe({
      next:({variantsForDropdown, pagedList})=>{
        
        if(variantsForDropdown.success && pagedList.success){
          this.VariantsForDropdown = variantsForDropdown.data || []
          this.PaginationResult = pagedList.data;

        }else{

          if(!variantsForDropdown.success)
            this.AlertService.ShowSweetAlert('error','Error',variantsForDropdown.message!)
          else if(!pagedList.success)
            this.AlertService.ShowSweetAlert('error','Error',pagedList.message!)
        }
	      this.HidePageLoading();
      },
    });
  }
  

  HidePageLoading(){
    this.IsPageLoading = false;
    this.AlertService.HideSpinner();
  }

 
  get VariantOptions() {
      return this.VariantsForDropdown.map(c => ({
        value: c.id.toString(),
        text: this.CurrentLang === 'en'? c.name: c.nameAr
      }
    ));
  }


  onPageChange(pageEvent: PageEvent) {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }
  
  GetPagedList(){
    if(this.IsEditMode==false && this.IsSubmittingDataLoading==false)
      this.AlertService.ShowSpinner();
    this.productService.GetPagedList(this.PageParam).subscribe({
      next: (result)=>{
        if(result.success==true){
          this.PaginationResult = result.data;
        }
        else
          this.AlertService.ShowSweetAlert('error','Error',result.message!)
        this.HidePageLoading();
      },
    })
  }



  Submit(){
    if(this.form.status==="VALID"){

      this.IsSubmittingDataLoading = true;
      this.AlertService.ShowLoadingOfSweatAlert();

      let DTO: IProductDTO = {
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!,
        VariantId: this.form.controls.variantId?.value!
      }
      
      
      this.productService.Add(DTO).pipe(
        finalize(()=>{
            this.IsSubmittingDataLoading = false;          
        })
        ).subscribe({
          next:(result)=>{
            if(result.success){
              this.PageParam.PageNumber = 1;
              this.GetPagedList();
              this.form.reset();
              this.AlertService.ShowSweetAlert('info','success', 'added successfully')
            }else{
              this.AlertService.ShowSweetAlert('error', 'adding product','Execution Failed');
            }
          },
       })
    }else{
      this.form.markAllAsTouched();

    }
  }

  View(item: IProductGetDTO) {
    
    if(item.id == this.SelectedProduct?.id)
      return;
  
    this.IsEditMode = true;
    this.EnableFormEditing = false;
    this.SelectedProduct = item;
  
    this.form.disable();
    this.form.patchValue({
      name: item.name,
      nameAr: item.nameAr,
      variantId: item.variantId,
      
    });
  } 
  
  EnableEditing() {
    this.EnableFormEditing = true; // appear the button that save the edit changes
    this.form.enable();
  }

  CancelEdit() {
    this.SelectedProduct= null;
    this.IsEditMode = false;
    this.EnableFormEditing = false;
    this.form.reset();
    this.form.enable();
  }


  Edit() {
    if(this.form.status==="VALID"){
      this.IsSubmittingDataLoading = true;
      this.AlertService.ShowLoadingOfSweatAlert();

      let DTO: IProductDTO = {
      
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!,
        VariantId: this.form.controls.variantId?.value!
      }

      this.productService.Edit(this.SelectedProduct?.id!, DTO).pipe(

      finalize(()=>{
          this.IsSubmittingDataLoading = false;
        })
      ).subscribe({
        next: (result)=>{
          if(result.success){
            this.PageParam.PageNumber = 1;
            this.GetPagedList();
            this.AlertService.ShowSweetAlert('info','success', this.translateService.instant("sucessOperation"))
            this.CancelEdit();

          }else{
            this.AlertService.ShowSweetAlert('error', 'editing product','Execution Failed');
            return;
          }
        },
      })
      
    }else{
      this.form.markAllAsTouched();
    }
  }




  private PerformSearch() {
    const currentSearchText = this.PageParam.SearchText?.trim() || null;

    if (currentSearchText === this.LastAppliedSearchText)
      return;

    this.LastAppliedSearchText = currentSearchText;
    this.PageParam.PageNumber = 1;
    this.GetPagedList();
  }

  SearchIconClick() {
    this.PerformSearch()
  }

  ApplySearch(event: KeyboardEvent){
    if(event.key=== "Enter"){
      this.PerformSearch();
    }
  }

  IsNameUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      if ( this.IsEditMode && this.SelectedProduct && control.value === this.SelectedProduct.name) {
        return of(null);
      }

      return this.productService.IsNameUnique(control.value, this.SelectedProduct?.id)
        .pipe(
          map(result => (result.data ? null : { nameIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }

  SearchTypeChanged(){
    this.LastAppliedSearchText="~|"; // just anything 
  }
  
  IsNameArUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      if ( this.IsEditMode && this.SelectedProduct && control.value === this.SelectedProduct.nameAr) {
        return of(null);
      }

      return this.productService.IsNameArUnique(control.value, this.SelectedProduct?.id)
        .pipe(
          map(result => (result.data ? null : { nameArIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }


  
}