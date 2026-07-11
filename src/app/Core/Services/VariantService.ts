import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { OperationResult, OperationResultGeneric } from "../Models/Interfaces/Results/OperationResult";
import { Observable } from "rxjs";
import { IPageParameters } from "../Models/Interfaces/PagesParameters/IPageParameters";
import { PaginationResult } from "../Models/Interfaces/Pagination/PaginationResult";
import { ICategoryGetDTO } from "../Models/Interfaces/DTOs/Category/ICategoryGetDTO";
import { Helper } from "../Helpers/Helper";
import { IVariantGetDTO } from "../Models/Interfaces/DTOs/Variant/IVariantGetDTO";
import { IVariantDTO } from "../Models/Interfaces/DTOs/Variant/IVariantDTO";
import { IVariantDropdownDTO } from "../Models/Interfaces/DTOs/Variant/IVariantDropdownDTO";


@Injectable({
    providedIn:'root'
})

export class VariantService {

    private BaseUrl =  environment.API_URL;
    private AddURL = this.BaseUrl + 'Variant';
    private EditURL = this.BaseUrl + 'Variant';
    private IsNameUniqueURL = this.BaseUrl + 'Variant/IsNameUnique';
    private IsNameArUniqueURL = this.BaseUrl + 'Variant/IsNameArUnique';
    private GetPagedListURL = this.BaseUrl + "Variant/GetPagedList";
    private GetAllForDropdownURL = this.BaseUrl + "Variant/Dropdown";


    constructor(private http: HttpClient){}


    public IsNameUnique(name: string, id: number|null = null): Observable<OperationResultGeneric<boolean>>
    {
        let URL = this.IsNameUniqueURL+`?name=${name}&id=${id}`;
        return this.http.get<OperationResultGeneric<boolean>>(URL);
    }

    public IsNameArUnique(name: string, id: number|null = null): Observable<OperationResultGeneric<boolean>>
    {
        let URL = this.IsNameArUniqueURL+`?name=${name}&id=${id}`
        return this.http.get<OperationResultGeneric<boolean>>(URL);
    }
     

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<IVariantGetDTO>>>
    {
        const url = `${this.GetPagedListURL}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<IVariantGetDTO>>>(url)
    }


    public Add(varinatDTO: IVariantDTO): Observable<OperationResult>
    {
    
        const URL = this.AddURL;
        return this.http.post<OperationResult>(URL, varinatDTO)
    }



    public Edit(id:number, varinatDTO: IVariantDTO): Observable<OperationResult>
    {
        const URL = this.EditURL + `/${id}`;
        return this.http.put<OperationResult>(URL, varinatDTO)
    }


    public GetAllForDropdown(): Observable<OperationResultGeneric<IVariantDropdownDTO[]>>
    {   
        const url = `${this.GetAllForDropdownURL}`;
        return this.http.get<OperationResultGeneric<IVariantDropdownDTO[]>>(url);
    }


}

