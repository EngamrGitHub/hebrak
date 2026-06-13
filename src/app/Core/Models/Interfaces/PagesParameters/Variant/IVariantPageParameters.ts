import { IPageParameters } from "../IPageParameters";
import { VariantSearchType } from "./VariantSerachType";

export interface IVariantPageParameters extends IPageParameters{
    VariantSearchType: VariantSearchType | null;
}