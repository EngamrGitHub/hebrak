import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { OperationResult, OperationResultGeneric } from "../Models/Interfaces/Results/OperationResult";
import { Observable } from "rxjs";
import { IPageParameters } from "../Models/Interfaces/PagesParameters/IPageParameters";
import { PaginationResult } from "../Models/Interfaces/Pagination/PaginationResult";
import { Helper } from "../Helpers/Helper";
import { IProductDTO } from "../Models/Interfaces/DTOs/Product/IProductDTO";
import { IProductGetDTO } from "../Models/Interfaces/DTOs/Product/IProductGetDTO";


@Injectable({
    providedIn:'root'
})

export class ProductService {

    private BaseUrl =  environment.API_URL;
    private AddURL = this.BaseUrl + 'Product';
    private EditURL = this.BaseUrl + 'Product';
    private IsNameUniqueURL = this.BaseUrl + 'Product/IsNameUnique';
    private IsNameArUniqueURL = this.BaseUrl + 'Product/IsNameArUnique';
    private GetPagedListURL = this.BaseUrl + "Product/GetPagedList"
       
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
     

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<IProductGetDTO>>>
    {
        const url = `${this.GetPagedListURL}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<IProductGetDTO>>>(url)
    }


    public Add(productDTO: IProductDTO): Observable<OperationResult>
    {
    
        const URL = this.AddURL;
        return this.http.post<OperationResult>(URL, productDTO)
    }



    public Edit(id:number, productDTO: IProductDTO): Observable<OperationResult>
    {
        const URL = this.EditURL + `/${id}`;
        return this.http.put<OperationResult>(URL, productDTO)
    }


}

