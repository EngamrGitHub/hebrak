import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../Core/Services/ProductService';
import { CategoryService } from '../../Core/Services/CategoryService';
import { ColorOptionService } from '../../Core/Services/ColorOptionService';
import { AlertService } from '../../Shared/Services/AlertService';
import { IPageParameters } from '../../Core/Models/Interfaces/PagesParameters/IPageParameters';
import { IProductGetDTO } from '../../Core/Models/Interfaces/DTOs/Product/IProductGetDTO';
import { ICategoryGetDTO } from '../../Core/Models/Interfaces/DTOs/Category/ICategoryGetDTO';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { IProductDTO } from '../../Core/Models/Interfaces/DTOs/Product/IProductDTO';

export interface CatalogProductView {
  id: number;
  name: string;
  nameAr?: string;
  categoryName?: string;
  basePrice: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  selectedColorIndex: number;
  colors: { id: number; name: string; hex: string }[];
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css'
})
export class CatalogComponent extends BaseLogic implements OnInit {

  categories: ICategoryGetDTO[] = [];
  selectedCategoryId: number | null = null;
  searchQuery: string = '';
  sortBy: string = 'popular';
  
  catalogProducts: CatalogProductView[] = [];
  filteredProducts: CatalogProductView[] = [];
  isBackendConnected: boolean = false;
  backendErrorMsg: string = '';

  PageParam: IPageParameters = {
    PageNumber: 1,
    PageSize: 20,
    SearchText: null
  };

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private alertService: AlertService
  ) {
    super();
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProductsFromBackend();
  }

  loadCategories(): void {
    this.categoryService.GetPagedList({ PageNumber: 1, PageSize: 50, SearchText: null }).subscribe({
      next: (res) => {
        if (res && res.success && res.data && res.data.items) {
          this.categories = res.data.items;
        }
      }
    });
  }

  loadProductsFromBackend(): void {
    this.alertService.ShowSpinner();
    this.productService.GetPagedList(this.PageParam).subscribe({
      next: (res) => {
        this.alertService.HideSpinner();
        if (res && res.success && res.data && res.data.items) {
          this.isBackendConnected = true;
          this.catalogProducts = res.data.items.map(p => this.mapToCatalogView(p));
          this.applyFilters();
        } else {
          this.isBackendConnected = true;
          this.catalogProducts = this.getCustomInkDefaultProducts();
          this.applyFilters();
        }
      },
      error: (err) => {
        this.alertService.HideSpinner();
        this.isBackendConnected = false;
        this.backendErrorMsg = 'Backend API at https://localhost:7178/api is loading or offline.';
        this.catalogProducts = this.getCustomInkDefaultProducts();
        this.applyFilters();
      }
    });
  }

  seedSampleProductToBackend(): void {
    const sampleProduct: IProductDTO = {
      Name: 'Custom Ink Cotton Crew Tee ' + Math.floor(Math.random() * 100),
      NameAr: 'تيشيرت قطني مخصص ' + Math.floor(Math.random() * 100),
      VariantId: 1
    };

    this.alertService.ShowLoadingOfSweatAlert();
    this.productService.Add(sampleProduct).subscribe({
      next: (res) => {
        this.alertService.CloseSweatAlert();
        if (res.success) {
          this.alertService.ShowSweetAlert('info', 'Product Added!', 'New product added to .NET DB!');
          this.loadProductsFromBackend();
        } else {
          this.alertService.ShowSweetAlert('error', 'Failed', res.message || 'Error adding product.');
        }
      },
      error: () => {
        this.alertService.CloseSweatAlert();
        this.alertService.ShowSweetAlert('error', 'Error', 'Failed to connect to backend endpoint.');
      }
    });
  }

  mapToCatalogView(p: IProductGetDTO): CatalogProductView {
    return {
      id: p.id,
      name: p.name || 'Custom Product',
      nameAr: p.nameAr,
      categoryName: p.variantName || 'Custom Apparel',
      basePrice: 12.99 + (p.id % 5) * 3,
      rating: 4.9,
      reviewCount: 24 + p.id * 8,
      badge: p.id % 2 === 0 ? 'No Minimum' : 'Best Seller',
      selectedColorIndex: 0,
      colors: [
        { id: 1, name: 'White', hex: '#FFFFFF' },
        { id: 2, name: 'Black', hex: '#18181B' },
        { id: 3, name: 'Navy Blue', hex: '#1E3A8A' },
        { id: 4, name: 'Crimson Red', hex: '#DC2626' }
      ]
    };
  }

  getCustomInkDefaultProducts(): CatalogProductView[] {
    return [
      {
        id: 1,
        name: 'Custom Ink Cotton Crew T-Shirt',
        categoryName: 'Short Sleeve T-Shirts',
        basePrice: 11.45,
        rating: 4.9,
        reviewCount: 1240,
        badge: 'No Minimum',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'White', hex: '#FFFFFF' },
          { id: 2, name: 'Black', hex: '#18181B' },
          { id: 3, name: 'Heather Gray', hex: '#9CA3AF' },
          { id: 4, name: 'Navy Blue', hex: '#1E3A8A' }
        ]
      },
      {
        id: 2,
        name: 'Gildan Softstyle Jersey T-Shirt',
        categoryName: 'Premium T-Shirts',
        basePrice: 13.99,
        rating: 4.8,
        reviewCount: 890,
        badge: 'Best Seller',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'White', hex: '#FFFFFF' },
          { id: 2, name: 'Red', hex: '#DC2626' },
          { id: 3, name: 'Royal', hex: '#2563EB' },
          { id: 4, name: 'Forest Green', hex: '#15803D' }
        ]
      },
      {
        id: 3,
        name: 'Custom Ink Everyday Fleece Pullover Hoodie',
        categoryName: 'Sweatshirts & Hoodies',
        basePrice: 28.50,
        rating: 4.9,
        reviewCount: 650,
        badge: 'Popular',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'Black', hex: '#18181B' },
          { id: 2, name: 'Charcoal', hex: '#3F3F46' },
          { id: 3, name: 'Maroon', hex: '#881337' }
        ]
      }
    ];
  }

  selectColor(product: CatalogProductView, index: number, event: Event): void {
    event.stopPropagation();
    product.selectedColorIndex = index;
  }

  selectCategory(catId: number | null): void {
    this.selectedCategoryId = catId;
    this.applyFilters();
  }

  applyFilters(): void {
    let list = [...this.catalogProducts];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || (p.categoryName && p.categoryName.toLowerCase().includes(q)));
    }

    if (this.sortBy === 'price-low') {
      list.sort((a, b) => a.basePrice - b.basePrice);
    } else if (this.sortBy === 'price-high') {
      list.sort((a, b) => b.basePrice - a.basePrice);
    } else if (this.sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    this.filteredProducts = list;
  }
}
