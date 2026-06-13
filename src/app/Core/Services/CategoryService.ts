import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { ICategoryDTO } from "../Models/Interfaces/DTOs/Category/ICategoryDTO";
import { Observable } from "rxjs";
import { OperationResult, OperationResultGeneric } from "../Models/Interfaces/Results/OperationResult";
import { IPageParameters } from "../Models/Interfaces/PagesParameters/IPageParameters";
import { PaginationResult } from "../Models/Interfaces/Pagination/PaginationResult";
import { ICategoryGetDTO } from "../Models/Interfaces/DTOs/Category/ICategoryGetDTO";
import { Helper } from "../Helpers/Helper";
import { ICategoryDropdownDTO } from "../Models/Interfaces/DTOs/Category/ICategoryDropdownDTO";

@Injectable({
    providedIn:'root'
})

export class CategoryService{

   private BaseUrl =  environment.API_URL;
   private AddURL = this.BaseUrl + 'Category';
   private EditURL = this.BaseUrl + 'Category';
   private IsNameUniqueURL = this.BaseUrl + 'Category/IsNameUnique';
   private IsNameArUniqueURL = this.BaseUrl + 'Category/IsNameArUnique';
   private GetPagedListURL = this.BaseUrl + "Category/GetPagedList"
   private GetAllForDropdownURL = this.BaseUrl + "Category/Dropdown"

   constructor(private http: HttpClient){}

   public Add(categoryDTO: ICategoryDTO): Observable<OperationResult>
   {
    
    const formData = new FormData();
    formData.append("image", categoryDTO.Image as File);
    formData.append("nameAr", categoryDTO.NameAr);
    formData.append("name", categoryDTO.Name);

    const url = this.AddURL;
    return this.http.post<OperationResult>(url, formData)
   }

    public Edit(id:number, categoryDTO: ICategoryDTO): Observable<OperationResult> 
    {
        const formData = new FormData();
        formData.append("nameAr", categoryDTO.NameAr);
        formData.append("name", categoryDTO.Name);
        if(categoryDTO.Image instanceof File){
            formData.append("image", categoryDTO.Image as File);
        }
        
        const URL = `${this.EditURL}/${id}`;
        return this.http.put<OperationResult>(`${URL}`, formData);    
    }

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

    public GetPagedList(pageParam: IPageParameters): Observable<OperationResultGeneric<PaginationResult<ICategoryGetDTO>>>
    {
        const url = `${this.GetPagedListURL}?${Helper.ToQueryString(pageParam)}`;
        return this.http.get<OperationResultGeneric<PaginationResult<ICategoryGetDTO>>>(url)
    }

    public GetAllForDropdown(): Observable<OperationResultGeneric<ICategoryDropdownDTO[]>>
    {   
        const url = `${this.GetAllForDropdownURL}`;
        return this.http.get<OperationResultGeneric<ICategoryDropdownDTO[]>>(url);
    }

}