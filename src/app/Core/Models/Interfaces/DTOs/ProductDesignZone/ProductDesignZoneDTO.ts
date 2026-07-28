export interface ProductDesignZoneDTO {
    DesignZoneId: number;
    ProductId: number;
    WidthRatio: number;
    HeightRatio: number;
    OffsetYRatio: number;
    OffsetXRatio: number;
}

export interface ProductDesignZoneGetDTO {
    id: number;
    designZoneId: number;
    designZoneName?: string;
    productId: number;
    productName?: string;
    widthRatio: number;
    heightRatio: number;
    offsetYRatio: number;
    offsetXRatio: number;
}
