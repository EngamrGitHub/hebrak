import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { ICategoryDTO } from "../Models/Interfaces/DTOs/Category/ICategoryDTO";
import { Observable } from "rxjs";
import { OperationResult, OperationResultGeneric } from "../Models/Interfaces/Results/OperationResult";

@Injectable({
    providedIn:'root'
})

export class CategoryService{

   private BaseUrl =  environment.API_URL;
   private AddURL = this.BaseUrl + 'Category';
   private IsNameUniqueURL = this.BaseUrl + 'Category/IsNameUnique';
   private IsNameArUniqueURL = this.BaseUrl + 'Category/IsNameArUnique';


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

    public IsNameUnique(name: string, id: number|null = null): Observable<OperationResult>
    {
        let URL = this.IsNameArUnique+`?name=${name}`
        return this.http.get<OperationResult>(URL);
    }

    public IsNameArUnique(name: string, id: number|null = null): Observable<OperationResult>
    {
         let URL = this.IsNameArUnique+`?name=${name}`
        return this.http.get<OperationResult>(URL);
    }



}