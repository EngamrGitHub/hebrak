export interface ProductColorMediaDTO {
    ProductColorId: number;
    MediaTypeId: number;
    MediaAssetId: number;
}

export interface ProductColorMediaGetDTO {
    id: number;
    productColorId: number;
    mediaTypeId: number;
    mediaTypeName?: string;
    mediaAssetId: number;
    originalUrl?: string;
    urlLarge?: string;
    urlMedium?: string;
    urlSmall?: string;
}
