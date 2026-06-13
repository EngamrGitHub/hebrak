export interface OperationResult {
    success: boolean;
    message: string | null;
    resultCode: number;
}

export interface OperationResultGeneric<T> extends OperationResult {
    data: T| null;
}
