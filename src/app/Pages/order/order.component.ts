import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { OrderService } from '../../Core/Services/OrderService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { OrderGetDTO } from '../../Core/Models/Interfaces/DTOs/Order/OrderDTO';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, FormsModule, MatPaginatorModule, TranslatePipe],
  templateUrl: './order.component.html',
  styleUrl: './order.component.css'
})
export class OrderComponent extends BaseLogic implements OnInit {

  PageParam: IPageParameters;
  PaginationResult: PaginationResult<OrderGetDTO> | null = null;

  constructor(
    private orderService: OrderService,
    private alertService: AlertService
  ) {
    super();
    this.PageParam = {
      PageSize: 10,
      PageNumber: 1,
      SearchText: null
    };
  }

  ngOnInit(): void {
    this.GetPagedList();
  }

  GetPagedList(): void {
    this.alertService.ShowSpinner();
    this.orderService.GetPagedList(this.PageParam).subscribe({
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

  selectedOrderDetails: any = null;

  viewDetails(order: any): void {
    this.selectedOrderDetails = order;
  }

  closeDetails(): void {
    this.selectedOrderDetails = null;
  }

  deleteItem(id: number): void {
    this.alertService.ShowSweetAlert('question', 'حذف الطلب', 'هل أنت تأكد من رغبتك في إغلاق أو حذف هذا الطلب؟', true).then(result => {
      if (result.isConfirmed) {
        this.alertService.ShowLoadingOfSweatAlert();
        this.orderService.Delete(id).subscribe({
          next: (res) => {
            this.alertService.CloseSweatAlert();
            if (res.success) {
              this.alertService.ShowSweetAlert('info', 'تم الحذف', 'تم حذف الطلب بنجاح');
              this.GetPagedList();
            } else {
              this.alertService.ShowSweetAlert('error', 'خطأ', res.message || 'فشل عملية الحذف');
            }
          }
        });
      }
    });
  }
}
