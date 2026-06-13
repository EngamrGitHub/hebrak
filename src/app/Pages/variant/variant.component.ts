import { Component, OnInit } from '@angular/core';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { IVariantPageParameters } from '../../Core/Models/Interfaces/PagesParameters/Variant/IVariantPageParameters';
import { VariantSearchType } from '../../Core/Models/Interfaces/PagesParameters/Variant/VariantSerachType';
import { PaginationResult } from '../../Core/Models/Interfaces/Pagination/PaginationResult';
import { IVariantGetDTO } from '../../Core/Models/Interfaces/DTOs/Variant/IVariantGetDTO';
import { ICategoryDropdownDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryDropdownDTO';
import { CategoryService } from '../../Core/Services/CategoryService';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-variant',
  imports: [],
  templateUrl: './variant.component.html',
  styleUrl: './variant.component.css'
})
export class VariantComponent extends BaseLogic implements OnInit{

  
  PageParam: IVariantPageParameters;
  PaginationResult: PaginationResult<IVariantGetDTO> |null = null
  IsEditMode = false;
  EnableFormEditing = false;
  panelOpenState: boolean = true;
  categoriesForDropdown: ICategoryDropdownDTO[] = [];


  constructor(private categoryService: CategoryService, private translateService: TranslateService){

    super();
    this.PageParam= {
      PageSize:4,
      PageNumber:1,
      SearchText:null,
      VariantSearchType:VariantSearchType.name
    };
  }

  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }


  

}
