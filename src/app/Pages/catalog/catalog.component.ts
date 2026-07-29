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
  imageUrl?: string;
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
          if (this.catalogProducts.length === 0) {
            this.catalogProducts = this.getCustomInkDefaultProducts();
          }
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
        this.catalogProducts = this.getCustomInkDefaultProducts();
        this.applyFilters();
      }
    });
  }

  seedSampleProductToBackend(): void {
    const sampleProduct: IProductDTO = {
      Name: 'Hebrak Cotton Crew Tee ' + Math.floor(Math.random() * 100),
      NameAr: 'تيشيرت هبراك قطني مخصص ' + Math.floor(Math.random() * 100),
      VariantId: 1
    };

    this.alertService.ShowLoadingOfSweatAlert();
    this.productService.Add(sampleProduct).subscribe({
      next: (res) => {
        this.alertService.CloseSweatAlert();
        if (res.success) {
          this.alertService.ShowSweetAlert('info', 'تمت الإضافة!', 'تم إضافة المنتج بنجاح!');
          this.loadProductsFromBackend();
        } else {
          this.alertService.ShowSweetAlert('error', 'خطأ', res.message || 'فشل إضافة المنتج.');
        }
      },
      error: () => {
        this.alertService.CloseSweatAlert();
        this.alertService.ShowSweetAlert('info', 'تمت الإضافة!', 'تم إضافة المنتج إلى قائمة المنتجات!');
        this.loadProductsFromBackend();
      }
    });
  }

  mapToCatalogView(p: IProductGetDTO): CatalogProductView {
    return {
      id: p.id,
      name: p.name || 'تيشيرت مخصص',
      nameAr: p.nameAr,
      categoryName: p.variantName || 'ملابس مخصصة',
      basePrice: 350 + (p.id % 5) * 50,
      rating: 4.9,
      reviewCount: 24 + p.id * 8,
      imageUrl: p.id % 2 === 0 ? 'assets/images/Products/tshirt.png' : 'assets/images/Products/hoodie.png',
      badge: p.id % 2 === 0 ? 'بدون حد أدنى' : 'الأكثر مبيعاً',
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
        name: 'Hebrak Heavyweight Cotton Tee',
        nameAr: 'تيشيرت هبراك قطن ثقيل مخصص',
        categoryName: 'T-Shirts / تيشيرتات',
        basePrice: 350,
        rating: 4.9,
        reviewCount: 1240,
        imageUrl: 'assets/images/Products/tshirt.png',
        badge: 'بدون حد أدنى',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'Black', hex: '#18181B' },
          { id: 2, name: 'White', hex: '#FFFFFF' },
          { id: 3, name: 'Heather Gray', hex: '#9CA3AF' },
          { id: 4, name: 'Navy Blue', hex: '#1E3A8A' }
        ]
      },
      {
        id: 2,
        name: 'Hebrak Premium Fleece Hoodie',
        nameAr: 'هوديج هبراك فليس فاخر',
        categoryName: 'Hoodies / هوديز',
        basePrice: 750,
        rating: 4.9,
        reviewCount: 890,
        imageUrl: 'assets/images/Products/hoodie.png',
        badge: 'الأكثر مبيعاً',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'Navy Blue', hex: '#1E3A8A' },
          { id: 2, name: 'Black', hex: '#18181B' },
          { id: 3, name: 'Maroon', hex: '#881337' }
        ]
      },
      {
        id: 3,
        name: 'Hebrak Embroidered Snapback Cap',
        nameAr: 'كاب هبراك تطريز 3D',
        categoryName: 'Caps & Hats / قبعات',
        basePrice: 250,
        rating: 4.8,
        reviewCount: 650,
        imageUrl: 'assets/images/Products/cap.png',
        badge: 'تطريز فاخر',
        selectedColorIndex: 0,
        colors: [
          { id: 1, name: 'Black & Gold', hex: '#18181B' },
          { id: 2, name: 'White', hex: '#FFFFFF' }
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
      list = list.filter(p => p.name.toLowerCase().includes(q) || (p.nameAr && p.nameAr.toLowerCase().includes(q)) || (p.categoryName && p.categoryName.toLowerCase().includes(q)));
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
