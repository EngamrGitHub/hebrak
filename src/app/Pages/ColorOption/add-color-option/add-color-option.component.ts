import { Component, ElementRef, ViewChild, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-add-color-option',
  imports: [RouterLink, FormsModule, ReactiveFormsModule],
  templateUrl: './add-color-option.component.html',
  styleUrl: './add-color-option.component.css'
})
export class AddColorOptionComponent {

  @ViewChild('ColorHexCodeInput') colorHexCodeInput!: ElementRef<HTMLInputElement>;

  ColorOptionForm = new FormGroup({
    ColorName: new FormControl(''),
    ColorHexCode: new FormControl(''),
  })


  constructor(){
    
    // console.log(this.ColorOptionForm.controls);

  }

  selectedColor:string=''

  OnColorSelected(event: Event) {
    const color = (event.target as HTMLInputElement).value;
    this.colorHexCodeInput.nativeElement.value = color;
  }
}
