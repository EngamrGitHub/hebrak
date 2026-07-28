import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { ProductVariantService } from '../../Core/Services/ProductVariantService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ProductVariantDTO, ProductVariantGetDTO } from '../../Core/Models/Interfaces/DTOs/ProductVariant/ProductVariantDTO';

@Component({
  selector: 'app-product-variant',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatPaginatorModule, TranslatePipe],
  templateUrl: './product-variant.component.html',
  styleUrl: './product-variant.component.css'
})
export class ProductVariantComponent extends BaseLogic implements OnInit {

  PageParam: IPageParameters;
  PaginationResult: PaginationResult<ProductVariantGetDTO> | null = null;

  form = new FormGroup({
    productColorId: new FormControl<number | null>(null, [Validators.required]),
    sizeId: new FormControl<number | null>(null, [Validators.required]),
    quantity: new FormControl<number | null>(0, [Validators.required, Validators.min(0)]),
    price: new FormControl<number | null>(0, [Validators.required, Validators.min(0)]),
    sku: new FormControl<string>('', [Validators.required])
  });

  constructor(
    private productVariantService: ProductVariantService,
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
    this.productVariantService.GetPagedList(this.PageParam).subscribe({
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
      const dto: ProductVariantDTO = {
        ProductColorId: Number(this.form.value.productColorId),
        SizeId: Number(this.form.value.sizeId),
        Quantity: Number(this.form.value.quantity),
        Price: Number(this.form.value.price),
        SKU: this.form.value.sku || ''
      };

      this.alertService.ShowLoadingOfSweatAlert();
      this.productVariantService.Add(dto).subscribe({
        next: (res) => {
          this.alertService.CloseSweatAlert();
          if (res.success) {
            this.alertService.ShowSweetAlert('info', 'Success', 'Product Variant added successfully');
            this.form.reset({ quantity: 0, price: 0 });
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
    this.alertService.ShowSweetAlert('question', 'Delete', 'Are you sure you want to delete this variant?', true).then(result => {
      if (result.isConfirmed) {
        this.alertService.ShowLoadingOfSweatAlert();
        this.productVariantService.Delete(id).subscribe({
          next: (res) => {
            this.alertService.CloseSweatAlert();
            if (res.success) {
              this.alertService.ShowSweetAlert('info', 'Deleted', 'Product Variant deleted successfully');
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
