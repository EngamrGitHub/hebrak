import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, catchError } from "rxjs";

import { OperationResult, OperationResultGeneric } from "../Models/Interfaces/Results/OperationResult";
import { IPageParameters } from "../Models/Interfaces/PagesParameters/IPageParameters";
import { PaginationResult } from "../Models/Interfaces/Pagination/PaginationResult";

import { environment } from "../../../environments/environment.development";
import { Global } from "../../Constants/Global";
import { Helper } from "../Helpers/Helper";
import { ProductGetDTO } from "../Models/Interfaces/DTOs/Product/ProductGetDTO";
import { ProductDTO } from "../Models/Interfaces/DTOs/Product/Product";

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) {}

  // ✅ Get paginated list of products
  public GetPagedList(
    pageParam: IPageParameters
  ): Observable<OperationResultGeneric<PaginationResult<ProductGetDTO>>> {

    const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT}${Global.API_METHOD.PRODUCT.GET_PAGED_LIST}?${Helper.ToQueryString(pageParam)}`;

    return this.http
      .get<OperationResultGeneric<PaginationResult<ProductGetDTO>>>(url)
      .pipe(
        catchError(
          Helper.HandleError<OperationResultGeneric<PaginationResult<ProductGetDTO>>>("GetPagedList")
        )
      );
  }

  // ✅ Add a new product (supports file upload)
  public Add(productDTO: ProductDTO): Observable<OperationResult> {
    const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT}`;

    const formData = new FormData();
    formData.append("Name", productDTO.Name);
    formData.append("Image", productDTO.Image as File);

    return this.http.post<OperationResult>(url, formData).pipe(
      catchError(Helper.HandleError<OperationResult>("Add"))
    );
  }

  // ✅ Edit an existing product
  public Edit(id: number, productDTO: ProductDTO): Observable<OperationResult> {
    const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT}${id}`;

    const formData = new FormData();
    formData.append("Name", productDTO.Name);

    // Append image only if provided
    if (productDTO.Image) {
      formData.append("Image", productDTO.Image);
    }

    return this.http
      .put<OperationResult>(url, formData)
      .pipe(
        catchError(Helper.HandleError<OperationResult>("Edit"))
      );
  }

  // ✅ Check if product name is unique
  public IsNameUnique(
    name: string,
    id: number | null = null
  ): Observable<OperationResultGeneric<boolean>> {

    const url = `${environment.API_URL}${Global.API_CONTROLLER.PRODUCT}${Global.API_METHOD.PRODUCT.IS_NAME_UNIQUE}?name=${name}&id=${id}`;

    return this.http
      .get<OperationResultGeneric<boolean>>(url)
      .pipe(
        catchError(
          Helper.HandleError<OperationResultGeneric<boolean>>("IsNameUnique")
        )
      );
  }
}