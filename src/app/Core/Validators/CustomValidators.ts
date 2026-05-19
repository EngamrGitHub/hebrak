import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from "@angular/forms";

export class CustomValidator {

    // ^#(?:[0-9a-fA-F]{3,4}){1,2}$

    static HexColor(): ValidatorFn {
        const hexPattern = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;
            if (!value) 
                return null; // optional field (use required separately)
            const isValid = hexPattern.test(value);
            return isValid ? null : { invalidHexColor: true };
    };
  }

  static MinImageSize(minSize: number): AsyncValidatorFn {
    return (control: AbstractControl): Promise<ValidationErrors | null> => {

        debugger;
        const file = control.value;

        if (!file) {
            return Promise.resolve(null);
        }

        if (!(file instanceof File)) {
            return Promise.resolve({ invalidImage: true });
        }

        return new Promise((resolve) => {
            const img = new Image();

            img.onload = () => {
                const width = img.width;
                const height = img.height;

                const minDimension = Math.min(width, height);

                if (minDimension >= minSize) {
                    resolve(null);
                } else {
                    resolve({ invalidImage: true });
                }

                URL.revokeObjectURL(img.src);
            };

            img.onerror = () => {
                resolve( { invalidImage: true } );
            };

            img.src = URL.createObjectURL(file);
        });
    };
}


  
}