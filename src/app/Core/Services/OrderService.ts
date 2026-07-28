import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { IPageParameters } from '../Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { OrderDTO, OrderGetDTO } from '../Models/Interfaces/DTOs/Order/OrderDTO';
import { catchError, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { Helper } from '../Helpers/Helper';

@Injectable({
    providedIn: 'root'
})
export class OrderService {

    constructor(private http: HttpClient) {}

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<OrderGetDTO>>> {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.ORDER}${Global.API_METHOD.COMMON.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<OrderGetDTO>>>(url)
            .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<OrderGetDTO>>>("GetPagedList")));
    }

    public Add(dto: OrderDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.ORDER}`;
        return this.http.post<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id: number, dto: OrderDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.ORDER}${id}`;
        return this.http.put<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public Delete(id: number): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.ORDER}${id}`;
        return this.http.delete<OperationResult>(`${URL}`)
            .pipe(catchError(Helper.HandleError<OperationResult>("Delete")));
    }
}
