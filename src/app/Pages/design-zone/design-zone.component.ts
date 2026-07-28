import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { DesignZoneService } from '../../Core/Services/DesignZoneService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { DesignZoneDTO, DesignZoneGetDTO } from '../../Core/Models/Interfaces/DTOs/DesignZone/DesignZoneDTO';

@Component({
  selector: 'app-design-zone',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatPaginatorModule, TranslatePipe],
  templateUrl: './design-zone.component.html',
  styleUrl: './design-zone.component.css'
})
export class DesignZoneComponent extends BaseLogic implements OnInit {

  PageParam: IPageParameters;
  PaginationResult: PaginationResult<DesignZoneGetDTO> | null = null;

  form = new FormGroup({
    name: new FormControl<string>('', [Validators.required]),
    nameAr: new FormControl<string>('', [Validators.required])
  });

  constructor(
    private designZoneService: DesignZoneService,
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
    this.designZoneService.GetPagedList(this.PageParam).subscribe({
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
      const dto: DesignZoneDTO = {
        Name: this.form.value.name || '',
        NameAr: this.form.value.nameAr || ''
      };

      this.alertService.ShowLoadingOfSweatAlert();
      this.designZoneService.Add(dto).subscribe({
        next: (res) => {
          this.alertService.CloseSweatAlert();
          if (res.success) {
            this.alertService.ShowSweetAlert('info', 'Success', 'Design Zone added successfully');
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
    this.alertService.ShowSweetAlert('question', 'Delete', 'Are you sure you want to delete this design zone?', true).then(result => {
      if (result.isConfirmed) {
        this.alertService.ShowLoadingOfSweatAlert();
        this.designZoneService.Delete(id).subscribe({
          next: (res) => {
            this.alertService.CloseSweatAlert();
            if (res.success) {
              this.alertService.ShowSweetAlert('info', 'Deleted', 'Design Zone deleted successfully');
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
