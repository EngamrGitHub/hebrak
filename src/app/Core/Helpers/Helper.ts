import { Observable, of } from "rxjs";
import { OperationResult } from "../Models/Interfaces/Results/OperationResult";

export class Helper {

    public static HandleError<T>(operation = 'operation')
    {
        return (error: any): Observable<T> =>
        {
            console.error(`${operation} failed:`, error);

            const response = {
                success: false,
                message: error?.error?.message || 'Unexpected server error occurred',
                data: null
            };
            return of(response as T);
        };
    }

    public static ToQueryString<T extends Record<string, any>>(params: T): string {
        const queryParts: string[] = [];
        for (const key in params) {
            if (params.hasOwnProperty(key) && params[key] !== undefined && params[key] !== null) {
                const value = encodeURIComponent(params[key].toString());
                queryParts.push(`${encodeURIComponent(key)}=${value}`);
            }
        }
        return queryParts.join("&");
  }
}