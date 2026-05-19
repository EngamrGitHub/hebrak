import { Component } from '@angular/core';




type MyMethod = (num1: number, num2: number) => number;




@Component({
  selector: 'app-category',
  imports: [],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent {


  test(){
    

    const test : MyMethod = (x,y)=>{
      return x+y;
    }
    
    test(4,5)
  }

}
