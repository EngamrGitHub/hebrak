import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { ProductColorMediaService } from '../../Core/Services/ProductColorMediaService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { ProductColorMediaDTO, ProductColorMediaGetDTO } from '../../Core/Models/Interfaces/DTOs/ProductColorMedia/ProductColorMediaDTO';

@Component({
  selector: 'app-product-color-media',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatPaginatorModule, TranslatePipe],
  templateUrl: './product-color-media.component.html',
  styleUrl: './product-color-media.component.css'
})
export class ProductColorMediaComponent extends BaseLogic implements OnInit {

  PageParam: IPageParameters;
  PaginationResult: PaginationResult<ProductColorMediaGetDTO> | null = null;

  form = new FormGroup({
    productColorId: new FormControl<number | null>(null, [Validators.required]),
    mediaTypeId: new FormControl<number | null>(1, [Validators.required]),
    mediaAssetId: new FormControl<number | null>(null, [Validators.required])
  });

  constructor(
    private productColorMediaService: ProductColorMediaService,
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
    this.productColorMediaService.GetPagedList(this.PageParam).subscribe({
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
      const dto: ProductColorMediaDTO = {
        ProductColorId: Number(this.form.value.productColorId),
        MediaTypeId: Number(this.form.value.mediaTypeId),
        MediaAssetId: Number(this.form.value.mediaAssetId)
      };

      this.alertService.ShowLoadingOfSweatAlert();
      this.productColorMediaService.Add(dto).subscribe({
        next: (res) => {
          this.alertService.CloseSweatAlert();
          if (res.success) {
            this.alertService.ShowSweetAlert('info', 'Success', 'Product Color Media added successfully');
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
    this.alertService.ShowSweetAlert('question', 'Delete', 'Are you sure you want to delete this media link?', true).then(result => {
      if (result.isConfirmed) {
        this.alertService.ShowLoadingOfSweatAlert();
        this.productColorMediaService.Delete(id).subscribe({
          next: (res) => {
            this.alertService.CloseSweatAlert();
            if (res.success) {
              this.alertService.ShowSweetAlert('info', 'Deleted', 'Media link deleted successfully');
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
