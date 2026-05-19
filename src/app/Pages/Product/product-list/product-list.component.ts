import { Component, OnInit, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import { BaseLogic } from '../../../Shared/Base/BaseLogic';
import { AlertService } from '../../../Shared/Services/AlertService';

import { PageParameters } from '../../../Core/Models/Interfaces/PagesParameters/PageParameters';
import { PaginationResult } from '../../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ProductGetDTO } from '../../../Core/Models/Interfaces/DTOs/Product/ProductGetDTO';
import { ProductService } from '../../../Core/Services/ProductService';
import { ProductDTO } from '../../../Core/Models/Interfaces/DTOs/Product/Product';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatPaginatorModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent extends BaseLogic implements OnInit {

  PageParam: PageParameters;
  PaginationResult: PaginationResult<ProductGetDTO> | null = null;

  SelectedProductId!: number;

  imageFile: File | null = null;
  imagePreview: string | null = null;

  ProductForm = new FormGroup({
    Name: new FormControl('', [Validators.required]),
    Image: new FormControl<File | null>(null)
  });

  constructor(
    private alertService: AlertService,
    private modalService: NgbModal,
    private productService: ProductService
  ) {
    super();

    this.PageParam = {
      PageSize: 4,
      PageNumber: 1,
      FromDate: null,
      ToDate: null,
      SearchText: null
    };
  }

  ngOnInit(): void {
    // this.GetPagedList();
  }

  GetPagedList() {
    this.alertService.ShowSpinner();

    this.productService.GetPagedList(this.PageParam).subscribe({
      next: (result) => {
        if (result.success) {
          this.PaginationResult = result.data;
          this.IsPageLoading = false;
          this.alertService.HideSpinner();
        } else {
          this.alertService.ShowSweetAlert('error', 'Error', result.message!);
        }
      }
    });
  }

  searchIconClick() {
    this.GetPagedList();
  }

  applySearch(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.GetPagedList();
    }
  }

  onPageChange(pageEvent: PageEvent) {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }

  openEditModal(content: TemplateRef<any>, item: ProductGetDTO) {

    this.SelectedProductId = item.id;

    this.ProductForm.patchValue({
      Name: item.name
    });

    this.imagePreview = item.imageURL;

    this.modalService.open(content, {
      centered: false,
      keyboard: true,
      backdrop: 'static'
    });
  }

  onEditFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    this.imageFile = file;

    this.ProductForm.patchValue({
      Image: file
    });

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  SaveEdit(modal: NgbModalRef) {

    if (this.ProductForm.invalid) {
      this.ProductForm.markAllAsTouched();
      return;
    }

    const dto: ProductDTO = {
      Name: this.ProductForm.value.Name!,
      Image: this.ProductForm.value.Image as File
    };

    this.alertService.ShowSweetAlert(
      'question',
      'Edit Product',
      'Do you want to continue?',
      true
    ).then(result => {

      if (result.isConfirmed) {

        this.alertService.ShowLoadingOfSweatAlert();

        modal.close();

        this.productService.Edit(this.SelectedProductId, dto).subscribe({
          next: (outcome) => {

            if (outcome.success) {

              const item = this.PaginationResult?.items.find(x => x.id == this.SelectedProductId);

              if (item) {
                item.name = dto.Name;
                if (this.imagePreview) item.imageURL = this.imagePreview;
              }

            } else {
              this.alertService.ShowSweetAlert('error', 'Error', 'failed to edit');
            }

            this.alertService.CloseLoadingOfSweatAlert();
          }
        });

      }

    });
  }
}