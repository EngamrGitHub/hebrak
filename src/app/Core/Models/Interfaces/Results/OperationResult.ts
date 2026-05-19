export interface OperationResult {
    success: boolean;
    message: string | null;
}

export interface OperationResultGeneric<T> extends OperationResult {
    data: T| null;
}
