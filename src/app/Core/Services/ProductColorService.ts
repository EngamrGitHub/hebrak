import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { IPageParameters } from '../Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { ProductColorDTO } from '../Models/Interfaces/DTOs/ProductColor/ProductColorDTO';
import { ProductColorGetDTO } from '../Models/Interfaces/DTOs/ProductColor/ProductColorGetDTO';
import { catchError, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { Helper } from '../Helpers/Helper';

@Injectable({
    providedIn: 'root'
})
export class ProductColorService {

    constructor(private http: HttpClient) {}

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<ProductColorGetDTO>>> {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_COLOR}${Global.API_METHOD.COMMON.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<ProductColorGetDTO>>>(url)
            .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<ProductColorGetDTO>>>("GetPagedList")));
    }

    public Add(dto: ProductColorDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_COLOR}`;
        return this.http.post<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id: number, dto: ProductColorDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_COLOR}${id}`;
        return this.http.put<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public Delete(id: number): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_COLOR}${id}`;
        return this.http.delete<OperationResult>(`${URL}`)
            .pipe(catchError(Helper.HandleError<OperationResult>("Delete")));
    }
}
