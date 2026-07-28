import { OperationResult, OperationResultGeneric } from '../Models/Interfaces/Results/OperationResult';
import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { IPageParameters } from '../Models/Interfaces/PagesParameters/IPageParameters';
import { PaginationResult } from '../Models/Interfaces/Pagination/PaginationResult';
import { ProductDesignZoneDTO, ProductDesignZoneGetDTO } from '../Models/Interfaces/DTOs/ProductDesignZone/ProductDesignZoneDTO';
import { catchError, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Global } from '../../Constants/Global';
import { Helper } from '../Helpers/Helper';

@Injectable({
    providedIn: 'root'
})
export class ProductDesignZoneService {

    constructor(private http: HttpClient) {}

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<ProductDesignZoneGetDTO>>> {
        const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_DESIGN_ZONE}${Global.API_METHOD.COMMON.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<ProductDesignZoneGetDTO>>>(url)
            .pipe(catchError(Helper.HandleError<OperationResultGeneric<PaginationResult<ProductDesignZoneGetDTO>>>("GetPagedList")));
    }

    public Add(dto: ProductDesignZoneDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_DESIGN_ZONE}`;
        return this.http.post<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Add")));
    }

    public Edit(id: number, dto: ProductDesignZoneDTO): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_DESIGN_ZONE}${id}`;
        return this.http.put<OperationResult>(`${URL}`, dto)
            .pipe(catchError(Helper.HandleError<OperationResult>("Edit")));
    }

    public Delete(id: number): Observable<OperationResult> {
        const URL = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT_DESIGN_ZONE}${id}`;
        return this.http.delete<OperationResult>(`${URL}`)
            .pipe(catchError(Helper.HandleError<OperationResult>("Delete")));
    }
}
