export interface OrderItemGetDTO {
    id: number;
    orderId: number;
    productVariantId: number;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}
