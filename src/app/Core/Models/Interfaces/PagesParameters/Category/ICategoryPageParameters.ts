import { IPageParameters } from "../IPageParameters";
import { CategorySearchType } from "./CategorySearchType";

export interface ICategoryPageParameters extends IPageParameters{

     CategorySearchType: CategorySearchType | null;

}