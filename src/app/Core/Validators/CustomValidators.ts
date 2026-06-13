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


    // validations on image
    static MinImageSize(minSize: number): AsyncValidatorFn {
    return (control: AbstractControl): Promise<ValidationErrors | null> => {

        const file = control.value;

        if (!file) {
            return Promise.resolve(null);
        }

        if (!(file instanceof File)) {
            return Promise.resolve({ invalidImageSize: true });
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
                    resolve({ invalidImageSize: true });
                }

                URL.revokeObjectURL(img.src);
            };

            img.onerror = () => {
                resolve( { invalidImageSize: true } );
            };

            img.src = URL.createObjectURL(file);
        });
    };
    }


    static ImageExtensionValidator(): AsyncValidatorFn {

        return (control: AbstractControl): Promise<ValidationErrors | null> => {

            const file = control.value;

            if (!file) {
                return Promise.resolve(null);
            }

            if (!(file instanceof File)) {
                return Promise.resolve({ invalidExtension: true });
            }

            const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];

            const fileName = file.name.toLowerCase();
            const extension = fileName.split('.').pop();

            if (!extension || !allowedExtensions.includes(extension)) {
                return Promise.resolve({ invalidExtension: true });
            }

            return Promise.resolve(null);
        };
    }


    // english , space and numbers 
    static EnglishSpaceAndNumbersOnly(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {

            if (!control.value) {
                return null;
            }

            // English letters + numbers + spaces only
            const regex = /^[A-Za-z0-9 ]+$/;

            if (regex.test(control.value)) {
                return null;
            }

            return {
                invalidEnglish: true
            };
        };
    }

    static EnglishNumbersSpacesOnly(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {

            if (!control.value) {
                return null;
            }

            // English letters + numbers + spaces
            const regex = /^[A-Za-z0-9 ]+$/;

            if (regex.test(control.value)) {
                return null;
            }

            return {
                invalidEnglish: true
            };
        };
    }




    // allow only underscore, hyphen, open parenthesis , close parenthesis, space
    static ArabicOnlywithNumUnderScohyphenparenthesis(): ValidatorFn {

    return (control: AbstractControl): ValidationErrors | null => {

        if (!control.value) {
            return null;
        }

        const arabicOnlyRegexp =
            /^[\u0621-\u064A\u0660-\u0669\u0030-\u0039\u005f \u002D\u0028\u0029]+$/;

        if (arabicOnlyRegexp.test(control.value)) {
            return null;
        }

        return {
            invalidArabicOnly: true
        };
    };
    }



    static ArabicSpaceAndNumbersOnly(): ValidatorFn {

        return (control: AbstractControl): ValidationErrors | null => {

            if (!control.value) {
                return null;
            }

            // Arabic letters + Arabic numbers + English numbers + spaces only
            const regex = /^[\u0621-\u064A\u0660-\u0669\d ]+$/;

            if (regex.test(control.value)) {
                return null;
            }

            return { invalidArabic: true };
        };
}



  
}