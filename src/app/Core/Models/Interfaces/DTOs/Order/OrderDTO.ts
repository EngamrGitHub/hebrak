import { OrderItemGetDTO } from './OrderItemGetDTO';

export interface OrderDTO {
    CustomerId: string;
    TotalAmount: number;
}

export interface OrderGetDTO {
    id: number;
    customerId: string;
    customerName?: string;
    totalAmount: number;
    createdAt: string;
    orderItems?: OrderItemGetDTO[];
}
