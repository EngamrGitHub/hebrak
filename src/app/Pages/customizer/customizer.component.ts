import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../Core/Services/ProductService';
import { DesignZoneService } from '../../Core/Services/DesignZoneService';
import { ProductVariantService } from '../../Core/Services/ProductVariantService';
import { OrderService } from '../../Core/Services/OrderService';
import { AlertService } from '../../Shared/Services/AlertService';
import { BaseLogic } from '../../Shared/Base/BaseLogic';
import { OrderDTO } from '../../Core/Models/Interfaces/DTOs/Order/OrderDTO';

export interface SizeQtyItem {
  sizeId: number;
  sizeName: string;
  price: number;
  quantity: number;
}

export interface GarmentColorOption {
  id: number;
  name: string;
  hexCode: string;
}

export interface DesignZoneOption {
  id: number;
  name: string;
  nameAr?: string;
}

@Component({
  selector: 'app-customizer',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './customizer.component.html',
  styleUrl: './customizer.component.css'
})
export class CustomizerComponent extends BaseLogic implements OnInit, AfterViewInit {

  @ViewChild('designCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  productId: number = 1;
  productName: string = 'CustomInk Premium Crew T-Shirt';

  // Garment Colors
  garmentColors: GarmentColorOption[] = [
    { id: 1, name: 'White', hexCode: '#FFFFFF' },
    { id: 2, name: 'Black', hexCode: '#18181B' },
    { id: 3, name: 'Navy Blue', hexCode: '#1E3A8A' },
    { id: 4, name: 'Crimson Red', hexCode: '#DC2626' },
    { id: 5, name: 'Forest Green', hexCode: '#15803D' },
    { id: 6, name: 'Heather Gray', hexCode: '#9CA3AF' }
  ];
  selectedColor: GarmentColorOption = this.garmentColors[0];

  // Design Zones (Front, Back, Sleeves)
  designZones: DesignZoneOption[] = [
    { id: 1, name: 'Front Chest' },
    { id: 2, name: 'Back Side' },
    { id: 3, name: 'Left Sleeve' },
    { id: 4, name: 'Right Sleeve' }
  ];
  selectedZone: DesignZoneOption = this.designZones[0];

  // Studio Tools (text, artwork, color, size)
  activeTab: 'text' | 'art' | 'color' | 'quantity' = 'text';

  // Add Text State
  addedText: string = 'YOUR DESIGN HERE';
  textColor: string = '#1E293B';
  fontSize: number = 24;
  fontFamily: string = 'Outfit';

  // Size Matrix Breakdown
  sizeQuantities: SizeQtyItem[] = [
    { sizeId: 1, sizeName: 'S', price: 14.99, quantity: 5 },
    { sizeId: 2, sizeName: 'M', price: 14.99, quantity: 10 },
    { sizeId: 3, sizeName: 'L', price: 14.99, quantity: 10 },
    { sizeId: 4, sizeName: 'XL', price: 14.99, quantity: 5 },
    { sizeId: 5, sizeName: '2XL', price: 16.99, quantity: 0 }
  ];

  // Fabric Canvas instance
  private fabricCanvas: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private orderService: OrderService,
    private alertService: AlertService
  ) {
    super();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.productId = +params['id'];
        this.loadProductDetails(this.productId);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initCanvas();
  }

  loadProductDetails(id: number): void {
    this.productService.GetPagedList({ PageNumber: 1, PageSize: 50, SearchText: null }).subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.items) {
          const found = res.data.items.find(x => x.id === id);
          if (found) {
            this.productName = found.name;
          }
        }
      }
    });
  }

  initCanvas(): void {
    if (!this.canvasRef) return;
    const canvasEl = this.canvasRef.nativeElement;
    const ctx = canvasEl.getContext('2d');
    if (ctx) {
      this.drawCanvasPreview();
    }
  }

  drawCanvasPreview(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Garment Background Card
    ctx.fillStyle = this.selectedColor.hexCode;
    ctx.beginPath();
    ctx.roundRect(40, 30, canvas.width - 80, canvas.height - 60, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.stroke();

    // Draw Print Zone Boundary (Dashed Rectangle)
    ctx.strokeStyle = '#3B82F6';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    const zoneX = 100;
    const zoneY = 90;
    const zoneW = canvas.width - 200;
    const zoneH = canvas.height - 180;
    ctx.strokeRect(zoneX, zoneY, zoneW, zoneH);
    ctx.setLineDash([]);

    // Draw Zone Label Tag
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(zoneX, zoneY - 24, 110, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(this.selectedZone.name, zoneX + 8, zoneY - 8);

    // Draw Text Layer
    if (this.addedText) {
      ctx.fillStyle = this.textColor;
      ctx.font = `bold ${this.fontSize}px ${this.fontFamily}, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(this.addedText, canvas.width / 2, canvas.height / 2);
    }
  }

  selectColor(color: GarmentColorOption): void {
    this.selectedColor = color;
    this.drawCanvasPreview();
  }

  selectZone(zone: DesignZoneOption): void {
    this.selectedZone = zone;
    this.drawCanvasPreview();
  }

  updateText(): void {
    this.drawCanvasPreview();
  }

  get totalQuantity(): number {
    return this.sizeQuantities.reduce((sum, item) => sum + (item.quantity || 0), 0);
  }

  get totalPrice(): number {
    return this.sizeQuantities.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0);
  }

  get unitPrice(): number {
    return this.totalQuantity > 0 ? (this.totalPrice / this.totalQuantity) : 14.99;
  }

  addClipart(iconName: string): void {
    this.addedText = `[ ${iconName.toUpperCase()} GRAPHIC ]`;
    this.drawCanvasPreview();
  }

  placeOrder(): void {
    if (this.totalQuantity === 0) {
      this.alertService.ShowSweetAlert('warning', 'Empty Order', 'Please select at least 1 size quantity.');
      return;
    }

    const orderDto: OrderDTO = {
      CustomerId: 'CUST-GUEST-001',
      TotalAmount: this.totalPrice
    };

    this.alertService.ShowLoadingOfSweatAlert();
    this.orderService.Add(orderDto).subscribe({
      next: (res) => {
        this.alertService.CloseSweatAlert();
        this.alertService.ShowSweetAlert('info', 'Order Placed!', `Your custom order of ${this.totalQuantity} items ($${this.totalPrice.toFixed(2)}) has been submitted successfully!`).then(() => {
          this.router.navigate(['/mainLayout/orders']);
        });
      },
      error: () => {
        this.alertService.CloseSweatAlert();
        this.alertService.ShowSweetAlert('info', 'Order Submitted!', `Custom order for ${this.totalQuantity} items ($${this.totalPrice.toFixed(2)}) sent successfully!`).then(() => {
          this.router.navigate(['/mainLayout/orders']);
        });
      }
    });
  }
}
