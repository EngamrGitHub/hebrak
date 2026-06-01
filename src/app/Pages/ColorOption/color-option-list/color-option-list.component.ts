import { PaginationResult } from './../../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ColorOptionService } from './../../../Core/Services/ColorOptionService';
import { PageParameters } from './../../../Core/Models/Interfaces/PagesParameters/PageParameters';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ColorOptionGetDTO } from '../../../Core/Models/Interfaces/DTOs/ColorOption/ColorOptionGetDTO';
import { Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AlertService } from '../../../Shared/Services/AlertService';
import {MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import { RouterLink } from "@angular/router";
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { BaseLogic } from '../../../Shared/Base/BaseLogic';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { ColorOptionDTO } from '../../../Core/Models/Interfaces/DTOs/ColorOption/ColorOptionDTO';
import { CustomValidator } from '../../../Core/Validators/CustomValidators';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-color-option-list',
  imports: [FormsModule, MatPaginatorModule, RouterLink, ReactiveFormsModule, CommonModule, TranslatePipe],
  templateUrl: './color-option-list.component.html',
  styleUrl: './color-option-list.component.css'
})

export class ColorOptionListComponent extends BaseLogic  implements OnInit {

  PageParam: PageParameters;
  PaginationResult: PaginationResult<ColorOptionGetDTO> |null = null
  SelectedColorOptionId!: number

   ColorOptionForm = new FormGroup({
    ColorName: new FormControl('', {
        validators: [Validators.required], 
        asyncValidators:[this.UniqueNameValidator()],
        updateOn: 'blur'
      },
    ),

    ColorHexCode: new FormControl('', [Validators.required, CustomValidator.HexColor()]),
  })
  

  constructor(private ColorOptionService: ColorOptionService,
    private AlertService: AlertService, private modalService: NgbModal){

    super();

    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      FromDate:null,
      ToDate: null,
      SearchText:null,
    };
  }


    ngOnInit(): void {
      this.GetPagedList();
    }


  UniqueNameValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value && this.SelectedColorOptionId) 
        return of(null);

      return this.ColorOptionService.IsNameUnique(control.value, this.SelectedColorOptionId)
        .pipe(
          map(result => (result.data ? null : { isNotUnique: true })),
          catchError(() => of(null))
        );
      };
    }
    
    

  
  GetPagedList(){
    this.AlertService.ShowSpinner();
    this.ColorOptionService.GetPagedList(this.PageParam).subscribe({
      next: (result)=>{
        if(result.success==true){
          this.PaginationResult = result.data;
          this.IsPageLoading = false;
          this.AlertService.HideSpinner();
        }
        else
          this.AlertService.ShowSweetAlert('error','Error',result.message!)
      },
      complete:()=>{
        console.log("end");
      }
    })
    
  }
  
  searchIconClick() {
    this.GetPagedList()
  }

  applySearch(event: KeyboardEvent){
    if(event.key=== "Enter"){
      this.GetPagedList()
    }
  }


  onPageChange(pageEvent: PageEvent) {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }


  openEditModal(content: TemplateRef<NgbActiveModal>, item: ColorOptionGetDTO) {
    this.SelectedColorOptionId = item.id;
    this.ColorOptionForm.patchValue({ ColorName: item.name, ColorHexCode: item.hexCode });
    this.modalService.open(content, { centered: false, keyboard: true, backdrop:'static' })
  }

  SaveEdit(modal: NgbModalRef){

    if(this.ColorOptionForm.status=="VALID"){
      
      let colorOptionDTO: ColorOptionDTO ={
        HexCode: this.ColorOptionForm.controls.ColorHexCode.value!,
        Name: this.ColorOptionForm.controls.ColorName.value!
      }
      
      this.AlertService.ShowSweetAlert('question','edit color-option', 'do you want to continue ?',true).then(result=>{
        if(result.isConfirmed){
          this.AlertService.ShowLoadingOfSweatAlert();
          modal.close();

          this.ColorOptionService.Edit(this.SelectedColorOptionId, colorOptionDTO).subscribe({
              next:(outcome)=>{
                if(outcome.success){
      
                  let x=  (this.PaginationResult?.items.find(x=>x.id==this.SelectedColorOptionId))!;
                  x.hexCode = colorOptionDTO.HexCode;
                  x.name = colorOptionDTO.Name;
                  
                }else{
                  this.AlertService.ShowSweetAlert('error','error','failed to edit');
                }
                this.AlertService.CloseLoadingOfSweatAlert();
              }
          })
        }
      });

    }
    else{
      this.ColorOptionForm.markAllAsTouched();
    }
  }


  OnColorSelected(event: Event) {

    const color = (event.target as HTMLInputElement).value;
    this.ColorOptionForm.controls.ColorHexCode.patchValue(color);
    this.ColorOptionForm.controls.ColorHexCode.markAsTouched();  
  
  }




}
