import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Constructor } from '../../../../node_modules/@angular/cdk/schematics/update-tool/migration';
import { Injectable } from "@angular/core";
import { IPageParameters } from '../Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { ColorOptionGetDTO } from '../Models/Interfaces/DTOs/ColorOption/ColorOptionGetDTO';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { ColorOptionDTO } from '../Models/Interfaces/DTOs/ColorOption/ColorOptionDTO';
import { Helper } from '../Helpers/Helper';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';

@Injectable({
    providedIn:'root'
})

export class ColorOptionService{

    constructor(private http: HttpClient){}

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<ColorOptionGetDTO>>>
    {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.COLOR_OPTION}${Global.API_METHOD.COLOR_OPTION.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<ColorOptionGetDTO>>>(url)
         .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<ColorOptionGetDTO>>>("GetPagedList")));
    }
    
    public Add(colorOptionDTO: ColorOptionDTO): Observable<OperationResult> 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.COLOR_OPTION}`;
        return this.http.post<OperationResult>(`${URL}`, colorOptionDTO)
          .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id:number ,colorOptionDTO: ColorOptionDTO): Observable<OperationResult> 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.COLOR_OPTION}${id}`;
        return this.http.put<OperationResult>(`${URL}`, colorOptionDTO)
          .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public IsNameUnique(name: string, id: number|null = null): Observable< OperationResultGeneric<boolean> > 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.COLOR_OPTION}${Global.API_METHOD.COLOR_OPTION.IS_NAME_UNIQUE}?name=${name}&id=${id}`;
        return this.http.get<OperationResultGeneric<boolean>>(URL)
          .pipe(catchError(Helper.HandleError<OperationResultGeneric<boolean>>("IsNameUnique")));
    }

    
}
