import { AlertService } from './../../Shared/Services/AlertService';
import { LanguageService } from './../../Shared/Services/LanguageService';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { IVariantPageParameters } from '../../Core/Models/Interfaces/PagesParameters/Variant/IVariantPageParameters';
import { VariantSearchType } from '../../Core/Models/Interfaces/PagesParameters/Variant/VariantSerachType';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { IVariantGetDTO } from '../../Core/Models/Interfaces/DTOs/Variant/IVariantGetDTO';
import { ICategoryDropdownDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryDropdownDTO';
import { CategoryService } from '../../Core/Services/CategoryService';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import { CustomValidator } from '../../Core/Validators/CustomValidators';
import { CommonModule } from '@angular/common';
import { catchError, finalize, forkJoin, map, Observable, of, startWith, Subscription } from 'rxjs';
import { VariantService } from '../../Core/Services/VariantService';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import TomSelect from 'tom-select';
import { IVariantDTO } from '../../Core/Models/Interfaces/DTOs/Variant/IVariantDTO';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TomSelectComponent } from '../../Shared/ReusableComponents/tom-select/tom-select.component';

@Component({
  encapsulation: ViewEncapsulation.None,
  selector: 'app-variant',
  imports: [TomSelectComponent,  MatAutocompleteModule, TranslatePipe, MatExpansionModule, ɵInternalFormsSharedModule, ReactiveFormsModule, CommonModule, MatIconModule, MatFormFieldModule, MatPaginatorModule],
  templateUrl: './variant.component.html',
  styleUrl: './variant.component.css'
})
export class VariantComponent extends BaseLogic implements OnInit{

  
  PageParam: IVariantPageParameters;
  PaginationResult: PaginationResult<IVariantGetDTO> |null = null
  CategoriesForDropdown: ICategoryDropdownDTO[] = [];
  IsEditMode = false;
  EnableFormEditing = false;
  CurrentLang!: string;
  panelOpenState: boolean = true;

  @ViewChild('CategorySelect') CategorySelect!: ElementRef;
  CategoryTomSelect: TomSelect|undefined;

  SelectedVariant: IVariantGetDTO | null = null;
  

  form = new FormGroup({
    name: new FormControl('', { validators: [Validators.required, CustomValidator.EnglishNumbersSpacesOnly()], asyncValidators: [this.IsNameUniqueValidator()], updateOn: 'blur'}),
    nameAr: new FormControl('', { validators: [Validators.required, CustomValidator.ArabicSpaceAndNumbersOnly()], asyncValidators: [this.IsNameArUniqueValidator()], updateOn: 'blur'}),
    categoryId: new FormControl<number|null>(null, { validators: [Validators.required], asyncValidators: [], updateOn: 'blur'}),
  });


  constructor(private AlertService: AlertService,
    private categoryService: CategoryService,
    private variantService: VariantService,
    private translateService: TranslateService,
    private languageService: LanguageService){

    super();
    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      SearchText:null,
      VariantSearchType:VariantSearchType.name
    };
    this.CurrentLang =  this.languageService.getCurrentLanguage();
  }

   ngOnInit() {
    this.IsPageLoading = true;
    this.AlertService.ShowSpinner();
    
    this.translateService.onLangChange.subscribe(() => {
      this.CurrentLang = this.languageService.getCurrentLanguage();
      this.updateCategoryDropdownOptions();
    });

    this.LoadRequiredData(); 
  }
 
  LoadRequiredData() {
    this.LoadCategoryAndPagedVariant();
  }


  LoadCategoryAndPagedVariant(){
    forkJoin({
      categoriesForDropdown: this.categoryService.GetAllForDropdown(),
      pagedList: this.variantService.GetPagedList(this.PageParam),
    }).subscribe({
      next:({categoriesForDropdown, pagedList})=>{
        if(categoriesForDropdown.success && pagedList.success){
          this.CategoriesForDropdown = categoriesForDropdown.data || []
          this.PaginationResult = pagedList.data;
          this.InitializeDropdowns();
          this.HidePageLoading();

        }else{

          if(!categoriesForDropdown.success)
            this.AlertService.ShowSweetAlert('error','Error',categoriesForDropdown.message!)
          else if(!pagedList.success)
            this.AlertService.ShowSweetAlert('error','Error',pagedList.message!)

        }
      },
    });
  }

  InitializeDropdowns() {
    this.InitializeCategoryDropdown();
  }

  InitializeCategoryDropdown() {
    this.CategoryTomSelect = new TomSelect(this.CategorySelect.nativeElement, {
      plugins: ['dropdown_input'],

      onChange: (value: string|null)=>{
        this.form.controls.categoryId.setValue(value ? Number(value) : null);
      }
    });

  

    this.updateCategoryDropdownOptions();
  }

  updateCategoryDropdownOptions(): void {
    if (!this.CategoryTomSelect)
      return;

    this.CategoryTomSelect.clearOptions();

    this.CategoriesForDropdown.forEach(c => {
      this.CategoryTomSelect?.addOption({ value: `${c.id}`, text: this.CurrentLang === 'en' ? `${c.name}` : `${c.nameAr}` });
    });

    const selectedCategoryId = this.form.controls.categoryId.value;
    if (selectedCategoryId !== null && selectedCategoryId !== undefined) {
      this.CategoryTomSelect.setValue(`${selectedCategoryId}`);
    }
  }




    IsNameUniqueValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value) 
        return of(null);

      if ( this.IsEditMode && this.SelectedVariant && control.value === this.SelectedVariant.name) {
        return of(null);
      }

      return this.variantService.IsNameUnique(control.value, this.SelectedVariant?.id)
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

      if ( this.IsEditMode && this.SelectedVariant && control.value === this.SelectedVariant.nameAr) {
        return of(null);
      }

      return this.variantService.IsNameArUnique(control.value, this.SelectedVariant?.id)
        .pipe(
          map(result => (result.data ? null : { nameArIsNotUnique: true })),
          catchError(() => of(null))
        );
    };
  }
  

  Submit(){
    if(this.form.status==="VALID"){

      this.IsSubmittingDataLoading = true;
      this.AlertService.ShowLoadingOfSweatAlert();

      let DTO: IVariantDTO = {
        Name : this.form.controls.name?.value!,
        NameAr: this.form.controls.nameAr?.value!,
        CategoryId: this.form.controls.categoryId?.value!
      }
      
      
      this.variantService.Add(DTO).pipe(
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
    this.variantService.GetPagedList(this.PageParam).subscribe({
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



trackByCategoryId(index: number, category: any): number {
  return category.id;
}



  EnableEditing() {
    this.EnableFormEditing = true;
    this.form.enable();
    this.CategoryTomSelect?.enable();
  }

  CancelEdit() {
    this.SelectedVariant= null;
    this.IsEditMode = false;
    this.EnableFormEditing = false;
    this.form.reset();
    this.form.enable();
    this.CategoryTomSelect?.enable();
    this.CategoryTomSelect?.setValue('');

  }


  onPageChange(pageEvent: PageEvent) {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }

  
  async View(item: IVariantGetDTO) {
    
    if(item.id == this.SelectedVariant?.id)
      return;
  
    this.IsEditMode = true;
    this.EnableFormEditing = false;
    this.SelectedVariant = item;
  
    this.form.disable();
    this.CategoryTomSelect?.disable();

    this.form.patchValue({
      name: item.name,
      nameAr: item.nameAr,
      categoryId: item.categoryId,
    });

    this.CategoryTomSelect?.setValue(String(item.categoryId));

  }


  get CategoryOptions() {
    return this.CategoriesForDropdown.map(c => ({
      value: c.id.toString(),
      text: this.CurrentLang === 'en'
      ? c.name
      : c.nameAr
    }));
  }

  Edit() {


  }



  

}
