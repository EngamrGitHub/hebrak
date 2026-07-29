import { OrderItemGetDTO } from './OrderItemGetDTO';

export interface OrderDTO {
    CustomerId: string;
    TotalAmount: number;
    customerName?: string;
    phone?: string;
    governorate?: string;
    city?: string;
    address?: string;
    notes?: string;
}

export interface OrderGetDTO {
    id: number;
    customerId: string;
    customerName?: string;
    phone?: string;
    governorate?: string;
    city?: string;
    address?: string;
    status?: string;
    notes?: string;
    totalAmount: number;
    createdAt: string;
    orderItems?: any[];
}
