import { SizeOptionDTO } from '../../../Core/Models/Interfaces/DTOs/SizeOptionDTOs/SizeOptionDTO';
import { PaginationResult } from './../../../Core/Models/Interfaces/Pagination/PaginationResult';
import { PageParameters } from './../../../Core/Models/Interfaces/PagesParameters/PageParameters';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AlertService } from '../../../Shared/Services/AlertService';
import {MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import { RouterLink } from "@angular/router";
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { BaseLogic } from '../../../Shared/Base/BaseLogic';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { CustomValidator } from '../../../Core/Validators/CustomValidators';
import { SizeOptionGetDTO } from '../../../Core/Models/Interfaces/DTOs/SizeOptionDTOs/SizeOptionGetDTO';
import { SizeOptionService } from '../../../Core/Services/SizeOptionService';

@Component({
  selector: 'app-size-option-list',
  imports: [FormsModule, MatPaginatorModule, RouterLink, ReactiveFormsModule, CommonModule],
  templateUrl: './size-option-list.component.html',
  styleUrl: './size-option-list.component.css'
})
export class SizeOptionListComponent extends BaseLogic  implements OnInit {

  PageParam: PageParameters;
  PaginationResult: PaginationResult<SizeOptionGetDTO> |null = null
  SelectedSizeOptionId!: number


  SizeOptionForm = new FormGroup({
    SizeOptionName: new FormControl('', {
        validators: [Validators.required], 
        asyncValidators:[this.UniqueNameValidator()],
        updateOn: 'blur'
      },
    ),

  })


    constructor(private AlertService: AlertService, private modalService: NgbModal, private SizeOptionService: SizeOptionService){

    super();

    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      FromDate:null,
      ToDate: null,
      SearchText:null,
    };
  }

    UniqueNameValidator(): AsyncValidatorFn {

    return (control: AbstractControl): Observable<ValidationErrors | null> => {

      if (!control.value && this.SelectedSizeOptionId) 
        return of(null);

      return this.SizeOptionService.IsNameUnique(control.value, this.SelectedSizeOptionId)
        .pipe(
          map(result => (result.data ? null : { isNotUnique: true })),
          catchError(() => of(null))
        );
      };
    }


    ngOnInit(): void {
      this.GetPagedList();
    }


      GetPagedList(){
    this.AlertService.ShowSpinner();
    this.SizeOptionService.GetPagedList(this.PageParam).subscribe({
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


  openEditModal(content: TemplateRef<NgbActiveModal>, item: SizeOptionGetDTO) {
    this.SelectedSizeOptionId = item.id;
    this.SizeOptionForm.patchValue({ SizeOptionName: item.name});
    this.modalService.open(content, { centered: false, keyboard: true, backdrop:'static' })
  }
  

    SaveEdit(modal: NgbModalRef){
  
      if(this.SizeOptionForm.status=="VALID"){
        
        let SizeOptionDTO: SizeOptionDTO ={
          Name: this.SizeOptionForm.controls.SizeOptionName.value!
        }
        
        this.AlertService.ShowSweetAlert('question','edit size-option', 'do you want to continue ?',true).then(result=>{
          if(result.isConfirmed){
            this.AlertService.ShowLoadingOfSweatAlert();
            modal.close();
            this.SizeOptionService.Edit(this.SelectedSizeOptionId, SizeOptionDTO).subscribe({
                next:(outcome)=>{
                  if(outcome.success){
        
                    let x=  (this.PaginationResult?.items.find(x=>x.id==this.SelectedSizeOptionId))!;
                    x.name = SizeOptionDTO.Name;
                    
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
        this.SizeOptionForm.markAllAsTouched();
      }
    }


}
