import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { PageParameters } from '../Models/Interfaces/PagesParameters/PageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { Helper } from '../Helpers/Helper';
import { SizeOptionGetDTO } from '../Models/Interfaces/DTOs/SizeOptionDTOs/SizeOptionGetDTO';
import { SizeOptionDTO } from '../Models/Interfaces/DTOs/SizeOptionDTOs/SizeOptionDTO';

@Injectable({
    providedIn:'root'
})

export class SizeOptionService{

    constructor(private http: HttpClient){}

    public GetPagedList(pageParam: PageParameters): Observable<OperationResultGeneric<PaginationResult<SizeOptionGetDTO>>>
    {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.SIZE_OPTION}${Global.API_METHOD.SIZE_OPTION.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<SizeOptionGetDTO>>>(url)
         .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<SizeOptionGetDTO>>>("GetPagedList")));
    }
    
    public Add(sizeOptionDTO: SizeOptionDTO): Observable<OperationResult> 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.SIZE_OPTION}`;
        return this.http.post<OperationResult>(`${URL}`, sizeOptionDTO)
          .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id:number ,sizeOptionDTO: SizeOptionDTO): Observable<OperationResult> 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.SIZE_OPTION}${id}`;
        return this.http.put<OperationResult>(`${URL}`, sizeOptionDTO)
          .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public IsNameUnique(name: string, id: number|null = null): Observable< OperationResultGeneric<boolean> > 
    {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.SIZE_OPTION}${Global.API_METHOD.SIZE_OPTION.IS_NAME_UNIQUE}?name=${name}&id=${id}`;
        return this.http.get<OperationResultGeneric<boolean>>(URL)
          .pipe(catchError(Helper.HandleError<OperationResultGeneric<boolean>>("IsNameUnique")));
    }

    
}
