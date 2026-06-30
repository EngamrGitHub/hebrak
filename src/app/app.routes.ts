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
                path:'ColorOption',
                loadComponent:()=> import('./Pages/ColorOption/color-option-list/color-option-list.component').then(x=>x.ColorOptionListComponent)
            },
            {
                path: 'AddColorOption',
                loadComponent:()=> import('./Pages/ColorOption/add-color-option/add-color-option.component').then(x=>x.AddColorOptionComponent)
            },

            {
                path:'SizeOption',
                loadComponent:()=> import('./Pages/SizeOption/size-option-list/size-option-list.component').then(x=>x.SizeOptionListComponent)
            },
            {
                path: 'AddSizeOption',
                loadComponent:()=> import('./Pages/SizeOption/add-size-option/add-size-option.component').then(x=>x.AddSizeOptionComponent)
            },

            {
                path: 'Product',
                loadComponent:()=> import('./Pages/Product/product-list/product-list.component').then(x=>x.ProductListComponent)
            },

            {
                path: 'AddProduct',
                loadComponent:()=> import('./Pages/Product/add-product/add-product.component').then(x=>x.AddProductComponent)
            },

            {
                path:'about',
                loadComponent: () => import('./Pages/about/about.component').then(m => m.AboutComponent),
            },
            {
                path:'category',
                loadComponent: () => import('./Pages/category/category.component').then(m => m.CategoryComponent),
            },
            {
                path:'variant',
                loadComponent: () => import('./Pages/variant/variant.component').then(m => m.VariantComponent),
            }

        ]
    },
];