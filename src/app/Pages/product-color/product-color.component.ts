import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { ProductColorService } from '../../Core/Services/ProductColorService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ProductColorGetDTO } from '../../Core/Models/Interfaces/DTOs/ProductColor/ProductColorGetDTO';
import { ProductColorDTO } from '../../Core/Models/Interfaces/DTOs/ProductColor/ProductColorDTO';

@Component({
  selector: 'app-product-color',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatPaginatorModule, TranslatePipe],
  templateUrl: './product-color.component.html',
  styleUrl: './product-color.component.css'
})
export class ProductColorComponent extends BaseLogic implements OnInit {

  PageParam: IPageParameters;
  PaginationResult: PaginationResult<ProductColorGetDTO> | null = null;
  SelectedProductColorId: number | null = null;

  form = new FormGroup({
    productId: new FormControl<number | null>(null, [Validators.required]),
    colorId: new FormControl<number | null>(null, [Validators.required])
  });

  constructor(
    private productColorService: ProductColorService,
    private alertService: AlertService
  ) {
    super();
    this.PageParam = {
      PageSize: 5,
      PageNumber: 1,
      SearchText: null
    };
  }

  ngOnInit(): void {
    this.GetPagedList();
  }

  GetPagedList(): void {
    this.alertService.ShowSpinner();
    this.productColorService.GetPagedList(this.PageParam).subscribe({
      next: (result) => {
        if (result.success) {
          this.PaginationResult = result.data;
          this.IsPageLoading = false;
          this.alertService.HideSpinner();
        } else {
          this.alertService.ShowSweetAlert('error', 'Error', result.message || 'Failed to fetch');
        }
      }
    });
  }

  onPageChange(pageEvent: PageEvent): void {
    this.PageParam.PageNumber = pageEvent.pageIndex + 1;
    this.PageParam.PageSize = pageEvent.pageSize;
    this.GetPagedList();
  }

  onSubmit(): void {
    if (this.form.valid) {
      const dto: ProductColorDTO = {
        ProductId: Number(this.form.value.productId),
        ColorId: Number(this.form.value.colorId)
      };

      this.alertService.ShowLoadingOfSweatAlert();
      this.productColorService.Add(dto).subscribe({
        next: (res) => {
          this.alertService.CloseSweatAlert();
          if (res.success) {
            this.alertService.ShowSweetAlert('info', 'Success', 'Product Color added successfully');
            this.form.reset();
            this.GetPagedList();
          } else {
            this.alertService.ShowSweetAlert('error', 'Error', res.message || 'Failed to add');
          }
        }
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  deleteItem(id: number): void {
    this.alertService.ShowSweetAlert('question', 'Delete', 'Are you sure you want to delete this product color?', true).then(result => {
      if (result.isConfirmed) {
        this.alertService.ShowLoadingOfSweatAlert();
        this.productColorService.Delete(id).subscribe({
          next: (res) => {
            this.alertService.CloseSweatAlert();
            if (res.success) {
              this.alertService.ShowSweetAlert('info', 'Deleted', 'Product Color deleted successfully');
              this.GetPagedList();
            } else {
              this.alertService.ShowSweetAlert('error', 'Error', res.message || 'Failed to delete');
            }
          }
        });
      }
    });
  }
}
