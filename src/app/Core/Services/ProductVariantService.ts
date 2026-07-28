import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { IPageParameters } from '../Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { ProductVariantDTO, ProductVariantGetDTO } from '../Models/Interfaces/DTOs/ProductVariant/ProductVariantDTO';
import { catchError, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { Helper } from '../Helpers/Helper';

@Injectable({
    providedIn: 'root'
})
export class ProductVariantService {

    constructor(private http: HttpClient) {}

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<ProductVariantGetDTO>>> {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_VARIANT}${Global.API_METHOD.COMMON.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<ProductVariantGetDTO>>>(url)
            .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<ProductVariantGetDTO>>>("GetPagedList")));
    }

    public Add(dto: ProductVariantDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_VARIANT}`;
        return this.http.post<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id: number, dto: ProductVariantDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_VARIANT}${id}`;
        return this.http.put<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public Delete(id: number): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_VARIANT}${id}`;
        return this.http.delete<OperationResult>(`${URL}`)
            .pipe(catchError(Helper.HandleError<OperationResult>("Delete")));
    }
}
