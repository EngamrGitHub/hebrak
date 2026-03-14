import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: ()=> import('./Pages/login/login.component').then(c=>c.LoginComponent)
    },
    
    {
        path: 'mainLayout', 
        loadComponent: () => import('./Layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
        children:[
            {
                path:'',
                loadComponent: () => import('./Pages/home/home.component').then(m => m.HomeComponent),
            },
            {
                path:'color-option',
                loadComponent:()=> import('./Pages/ColorOption/color-option-list/color-option-list.component').then(x=>x.ColorOptionListComponent)
            },
            {
                path: 'addColorOption',
                loadComponent:()=> import('./Pages/ColorOption/add-color-option/add-color-option.component').then(x=>x.AddColorOptionComponent)

            },

            {
                path:'about',
                loadComponent: () => import('./Pages/about/about.component').then(m => m.AboutComponent),
            }
        ]
    },
];