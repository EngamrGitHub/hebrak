import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SideBarComponent } from "../../Shared/ReusableComponents/side-bar/side-bar.component";
import { LoadingSpinnerComponent } from '../../Shared/ReusableComponents/loading-spinner/loading-spinner.component';
import { BaseLogic } from '../../Shared/Base/BaseLogic';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet,SideBarComponent, LoadingSpinnerComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {

}
