import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'mainLayout',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./Pages/login/login.component').then(c=>c.LoginComponent)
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
                loadComponent:()=> import('./Pages/product/product.component').then(x=>x.ProductComponent)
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
            },
            {
                path: 'product-color',
                loadComponent: () => import('./Pages/product-color/product-color.component').then(m => m.ProductColorComponent)
            },
            {
                path: 'product-color-media',
                loadComponent: () => import('./Pages/product-color-media/product-color-media.component').then(m => m.ProductColorMediaComponent)
            },
            {
                path: 'product-variant',
                loadComponent: () => import('./Pages/product-variant/product-variant.component').then(m => m.ProductVariantComponent)
            },
            {
                path: 'design-zone',
                loadComponent: () => import('./Pages/design-zone/design-zone.component').then(m => m.DesignZoneComponent)
            },
            {
                path: 'orders',
                loadComponent: () => import('./Pages/order/order.component').then(m => m.OrderComponent)
            },
            {
                path: 'catalog',
                loadComponent: () => import('./Pages/catalog/catalog.component').then(m => m.CatalogComponent)
            },
            {
                path: 'customizer/:id',
                loadComponent: () => import('./Pages/customizer/customizer.component').then(m => m.CustomizerComponent)
            },
            {
                path: 'customizer',
                loadComponent: () => import('./Pages/customizer/customizer.component').then(m => m.CustomizerComponent)
            }
        ]
    },
];
