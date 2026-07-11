import { IPageParameters } from "../IPageParameters";
import { ProductSearchType } from "./ProductSearchType";

export interface IProductPageParameters extends IPageParameters {

    ProductSearchType: ProductSearchType | null;
    
}