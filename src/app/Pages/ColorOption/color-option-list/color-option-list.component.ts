import { PaginationResult } from './../../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ColorOptionService } from './../../../Core/Services/ColorOptionService';
import { PageParameters } from './../../../Core/Models/Interfaces/PagesParameters/PageParameters';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ColorOptionGetDTO } from '../../../Core/Models/Interfaces/DTOs/ColorOption/ColorOptionGetDTO';
import { Component, OnInit, TemplateRef } from '@angular/core';
import { AlertService } from '../../../Shared/Services/AlertService';
import {MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import { RouterLink } from "@angular/router";
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-color-option-list',
  imports: [FormsModule, MatPaginatorModule, RouterLink, ReactiveFormsModule, CommonModule],
  templateUrl: './color-option-list.component.html',
  styleUrl: './color-option-list.component.css'
})

export class ColorOptionListComponent implements OnInit {

  PageParam: PageParameters;
  PaginationResult: PaginationResult<ColorOptionGetDTO> |null = null

   ColorOptionForm = new FormGroup({
    ColorName: new FormControl(''),
    ColorHexCode: new FormControl(''),
  })
  

  constructor(private ColorOptionService: ColorOptionService,
     private AlertService: AlertService, private modalService: NgbModal){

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

  
  GetPagedList(){
    
    this.ColorOptionService.GetPagedList(this.PageParam).subscribe({
      next: (result)=>{
        if(result.success==true)
          this.PaginationResult = result.data;
        else
          this.AlertService.ShowSweetAlert('error','Error',result.message!)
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

  editingColorOptionId!: number;

  openEditModal(content: TemplateRef<NgbActiveModal>, item: ColorOptionGetDTO) {
    this.editingColorOptionId = item.id;
    this.ColorOptionForm.patchValue({ ColorName: item.name, ColorHexCode: item.hexCode });
    this.modalService.open(content, { centered: false, keyboard: true, backdrop:'static' });
  }

  SaveEdit(modal: NgbModalRef){

  }

}
