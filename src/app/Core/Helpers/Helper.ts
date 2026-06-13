import { Observable, of } from "rxjs";
import { OperationResult } from "../Models/Interfaces/Results/OperationResult";
import { IEnum } from "../Models/Interfaces/Helper/IEnum";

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
  
    public static async FromURLToFile(url: string): Promise<File> {
        const response = await fetch(url);
        const blob = await response.blob();
        const fileName = url.split('/').pop() ?? 'image';
        return new File( [blob], fileName, { type: blob.type } );
    }

    public static downloadFile( response: Blob, fileName: string = 'File'): void {
        const downloadURL = window.URL.createObjectURL(response);

        const link = document.createElement('a');
        link.href = downloadURL;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadURL);
    }

    public static  FromEnumToArrOfObject(enumObj: { [key: string]: string | number }): IEnum[] {
        return Object.keys(enumObj).filter(key => isNaN(Number(key))) // Filter numeric keys (to get enum values)
            .map(key => ({
                Text: key,
                Value: enumObj[key]
            }));
}



}