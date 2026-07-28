export interface ProductVariantDTO {
    ProductColorId: number;
    SizeId: number;
    Quantity: number;
    Price: number;
    SKU: string;
}

export interface ProductVariantGetDTO {
    id: number;
    productColorId: number;
    productName?: string;
    sizeId: number;
    sizeName?: string;
    colorName?: string;
    colorHexCode?: string;
    quantity: number;
    price: number;
    sku: string;
}
