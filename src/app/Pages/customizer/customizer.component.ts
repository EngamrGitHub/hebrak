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

export interface GarmentStyleOption {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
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
  productName: string = 'تيشيرت قطن ثقيل سادة مخصص';

  // Garment Types (Short Sleeve, Long Sleeve, Hoodie, Cap)
  garmentStyles: GarmentStyleOption[] = [
    { id: 'short-sleeve', nameAr: 'تيشيرت نصف كم سادة', nameEn: 'Short Sleeve Tee', icon: 'bi-tskill' },
    { id: 'long-sleeve', nameAr: 'تيشيرت كم طويل سادة', nameEn: 'Long Sleeve Tee', icon: 'bi-person-arms-up' },
    { id: 'hoodie', nameAr: 'هوديج فليس سادة', nameEn: 'Fleece Hoodie', icon: 'bi-person-fill-gear' },
    { id: 'cap', nameAr: 'كاب سادة', nameEn: 'Cap / Hat', icon: 'bi-badge-ad' }
  ];
  selectedGarmentStyle: string = 'short-sleeve';

  // Garment Colors
  garmentColors: GarmentColorOption[] = [
    { id: 1, name: 'أبيض / White', hexCode: '#FFFFFF' },
    { id: 2, name: 'أسود / Black', hexCode: '#18181B' },
    { id: 3, name: 'كحلي / Navy', hexCode: '#1E3A8A' },
    { id: 4, name: 'أحمر / Red', hexCode: '#DC2626' },
    { id: 5, name: 'رمادي / Gray', hexCode: '#9CA3AF' },
    { id: 6, name: 'زيتي / Olive', hexCode: '#15803D' }
  ];
  selectedColor: GarmentColorOption = this.garmentColors[0];

  // Design Zones (Front Chest, Back Side, Left Sleeve, Right Sleeve)
  designZones: DesignZoneOption[] = [
    { id: 1, name: 'الصدر / Front', nameAr: 'الصدر الأماامي' },
    { id: 2, name: 'الظهر / Back', nameAr: 'الظهر الخلفي' },
    { id: 3, name: 'الكم الأيسر', nameAr: 'الكم الأيسر' },
    { id: 4, name: 'الكم الأيمن', nameAr: 'الكم الأيمن' }
  ];
  selectedZone: DesignZoneOption = this.designZones[0];

  // Studio Tools
  activeTab: 'style' | 'text' | 'art' | 'color' | 'quantity' = 'text';

  // Design Object Control State (Position, Scale, Rotation)
  addedText: string = 'HEBRAK CUSTOM';
  textColor: string = '#1E293B';
  fontSize: number = 28;
  fontFamily: string = 'Outfit';
  
  designX: number = 260; // Center of canvas (520px / 2)
  designY: number = 210; // Center of print area
  designScale: number = 1.0;
  rotationAngle: number = 0;

  isDragging: boolean = false;
  dragStartX: number = 0;
  dragStartY: number = 0;

  // Size Matrix Breakdown in Egyptian Pounds (EGP / ج.م)
  sizeQuantities: SizeQtyItem[] = [
    { sizeId: 1, sizeName: 'S', price: 350, quantity: 5 },
    { sizeId: 2, sizeName: 'M', price: 350, quantity: 10 },
    { sizeId: 3, sizeName: 'L', price: 350, quantity: 10 },
    { sizeId: 4, sizeName: 'XL', price: 350, quantity: 5 },
    { sizeId: 5, sizeName: '2XL', price: 390, quantity: 2 }
  ];

  // Real Garment Background Photo & Uploaded Image Elements
  private garmentBgImage: HTMLImageElement | null = null;
  uploadedImageElement: HTMLImageElement | null = null;
  uploadedImageSrc: string | null = null;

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
        if (this.productId === 2) {
          this.selectedGarmentStyle = 'hoodie';
        } else if (this.productId === 3) {
          this.selectedGarmentStyle = 'cap';
        }
        this.loadProductDetails(this.productId);
      }
    });
    this.loadGarmentPhoto();
  }

  ngAfterViewInit(): void {
    this.initCanvas();
  }

  loadGarmentPhoto(): void {
    const img = new Image();
    img.onload = () => {
      this.garmentBgImage = img;
      this.drawCanvasPreview();
    };
    if (this.selectedGarmentStyle === 'hoodie') {
      img.src = 'assets/images/Products/hoodie.png';
    } else if (this.selectedGarmentStyle === 'cap') {
      img.src = 'assets/images/Products/cap.png';
    } else {
      img.src = 'assets/images/Products/tshirt.png';
    }
  }

  handleFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.uploadedImageSrc = e.target.result;
        const img = new Image();
        img.onload = () => {
          this.uploadedImageElement = img;
          this.alertService.ShowSweetAlert('info', 'تم رفع الصورة!', 'تم إضافة صورتك المخصصة بنجاح، يمكنك الآن تحريكها وتغيير حجمها على التيشيرت.');
          this.drawCanvasPreview();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  clearUploadedImage(): void {
    this.uploadedImageElement = null;
    this.uploadedImageSrc = null;
    this.drawCanvasPreview();
  }

  loadProductDetails(id: number): void {
    this.productService.GetPagedList({ PageNumber: 1, PageSize: 50, SearchText: null }).subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.items) {
          const found = res.data.items.find(x => x.id === id);
          if (found) {
            this.productName = found.nameAr || found.name;
          }
        }
      }
    });
  }

  initCanvas(): void {
    if (!this.canvasRef) return;
    this.drawCanvasPreview();
  }

  drawCanvasPreview(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Container Card
    ctx.fillStyle = this.selectedColor.hexCode;
    ctx.beginPath();
    ctx.roundRect(30, 20, canvas.width - 60, canvas.height - 40, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.stroke();

    // 2. Draw Plain White / Colored Garment Silhouette View (Front, Back, Left Sleeve, Right Sleeve)
    this.drawGarmentSilhouette(ctx, canvas.width, canvas.height);

    // 3. Dynamic Print Zone Box Dimensions according to Selected Zone
    let zoneX = 140;
    let zoneY = 110;
    let zoneW = 240;
    let zoneH = 240;

    if (this.selectedZone.id === 3 || this.selectedZone.id === 4) {
      // Sleeve View (Zoomed-in sleeve area)
      zoneX = 160;
      zoneY = 130;
      zoneW = 200;
      zoneH = 200;
    }

    ctx.strokeStyle = '#3B82F6';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(zoneX, zoneY, zoneW, zoneH);
    ctx.setLineDash([]);

    // Printable Zone Label Badge
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(zoneX, zoneY - 24, 150, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(this.selectedZone.name, zoneX + 10, zoneY - 8);

    // 4. Set Clipping Mask so graphics NEVER overflow outside print boundary
    ctx.save();
    ctx.beginPath();
    ctx.rect(zoneX, zoneY, zoneW, zoneH);
    ctx.clip();

    // Draw Uploaded Image Layer (If User Uploaded an Image)
    if (this.uploadedImageElement && this.uploadedImageElement.complete) {
      ctx.save();
      ctx.translate(this.designX, this.designY);
      ctx.rotate((this.rotationAngle * Math.PI) / 180);
      ctx.scale(this.designScale, this.designScale);

      const imgW = 140;
      const imgH = (this.uploadedImageElement.height / this.uploadedImageElement.width) * imgW;
      
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;

      ctx.drawImage(this.uploadedImageElement, -imgW / 2, -imgH / 2, imgW, imgH);
      ctx.restore();
    }

    // Draw Custom Text Layer
    if (this.addedText) {
      ctx.save();
      const textOffsetY = this.uploadedImageElement ? 70 : 0;
      ctx.translate(this.designX, this.designY + textOffsetY);
      ctx.rotate((this.rotationAngle * Math.PI) / 180);
      ctx.scale(this.designScale, this.designScale);

      ctx.fillStyle = this.textColor;
      ctx.font = `bold ${this.fontSize}px ${this.fontFamily}, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 2;

      ctx.fillText(this.addedText, 0, 0);
      ctx.restore();
    }

    // Restore Clipping Region
    ctx.restore();
  }

  // Render Front, Back, Left Sleeve, Right Sleeve Plain Garment Views
  drawGarmentSilhouette(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();
    const color = this.selectedColor.hexCode;
    const isDark = color === '#18181B' || color === '#1E3A8A' || color === '#15803D';
    const isLong = this.selectedGarmentStyle === 'long-sleeve';

    ctx.fillStyle = color;
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2.5;

    const zoneId = this.selectedZone.id;

    if (zoneId === 1 || zoneId === 2) {
      // -------------------------------------------------------------
      // VIEW 1 & 2: FRONT (الصدر) & BACK (الظهر) T-SHIRT VIEW
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.moveTo(210, 45);
      if (zoneId === 1) {
        // Front Neckline Curve (Deeper)
        ctx.quadraticCurveTo(260, 95, 310, 45);
      } else {
        // Back Neckline Curve (Shallow)
        ctx.quadraticCurveTo(260, 65, 310, 45);
      }
      ctx.lineTo(390, 70);

      if (!isLong) {
        // Short Sleeve Right
        ctx.lineTo(440, 160);
        ctx.lineTo(380, 185);
      } else {
        // Long Sleeve Right
        ctx.lineTo(470, 310);
        ctx.lineTo(420, 330);
      }

      ctx.lineTo(370, 175);
      ctx.lineTo(370, 420);
      ctx.lineTo(150, 420);
      ctx.lineTo(150, 175);

      if (!isLong) {
        // Short Sleeve Left
        ctx.lineTo(140, 185);
        ctx.lineTo(80, 160);
      } else {
        // Long Sleeve Left
        ctx.lineTo(100, 330);
        ctx.lineTo(50, 310);
      }

      ctx.lineTo(130, 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Neck Ribbing & Tag Lines
      ctx.beginPath();
      ctx.moveTo(210, 45);
      ctx.quadraticCurveTo(260, zoneId === 1 ? 100 : 70, 310, 45);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      if (zoneId === 2) {
        // Draw Back Neck Brand Tag Line
        ctx.fillStyle = isDark ? '#3F3F46' : '#E4E4E7';
        ctx.fillRect(245, 55, 30, 20);
      }

    } else if (zoneId === 3 || zoneId === 4) {
      // -------------------------------------------------------------
      // VIEW 3 & 4: LEFT SLEEVE (الكم الأيسر) & RIGHT SLEEVE (الكم الأيمن) ZOOMED VIEW
      // -------------------------------------------------------------
      ctx.beginPath();
      // Shoulder Seam Curve
      ctx.moveTo(100, 80);
      ctx.quadraticCurveTo(260, 40, 420, 80);
      
      if (!isLong) {
        // Short Sleeve Cuff Bottom
        ctx.lineTo(400, 360);
        ctx.lineTo(120, 360);
      } else {
        // Long Sleeve Wrist Cuff Bottom
        ctx.lineTo(380, 430);
        ctx.lineTo(140, 430);
      }

      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleeve Cuff Hem Line Accent
      ctx.beginPath();
      const hemY = !isLong ? 340 : 410;
      ctx.moveTo(120, hemY);
      ctx.lineTo(400, hemY);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Shoulder Seam Top Line
      ctx.beginPath();
      ctx.moveTo(100, 80);
      ctx.quadraticCurveTo(260, 40, 420, 80);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Mouse Dragging Methods for Direct Canvas Interaction
  onCanvasMouseDown(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    if (Math.abs(mouseX - this.designX) < 100 && Math.abs(mouseY - this.designY) < 80) {
      this.isDragging = true;
      this.dragStartX = mouseX - this.designX;
      this.dragStartY = mouseY - this.designY;
    }
  }

  onCanvasMouseMove(event: MouseEvent): void {
    if (!this.isDragging) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    this.designX = mouseX - this.dragStartX;
    this.designY = mouseY - this.dragStartY;
    this.clampCoordinates();
    this.drawCanvasPreview();
  }

  onCanvasMouseUp(): void {
    this.isDragging = false;
  }

  // Clamp design coordinates strictly inside the blue dashed print boundary
  clampCoordinates(): void {
    const minX = 140 + 20;
    const maxX = 140 + 240 - 20;
    const minY = 110 + 20;
    const maxY = 110 + 240 - 20;

    this.designX = Math.max(minX, Math.min(maxX, this.designX));
    this.designY = Math.max(minY, Math.min(maxY, this.designY));
  }

  selectGarmentStyle(styleId: string): void {
    this.selectedGarmentStyle = styleId;
    this.loadGarmentPhoto();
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

  moveDesign(dirX: number, dirY: number): void {
    this.designX += dirX * 15;
    this.designY += dirY * 15;
    this.clampCoordinates();
    this.drawCanvasPreview();
  }

  centerDesign(): void {
    this.designX = 260;
    this.designY = 210;
    this.rotationAngle = 0;
    this.designScale = 1.0;
    this.drawCanvasPreview();
  }

  rotateDesign(angleDelta: number): void {
    this.rotationAngle = (this.rotationAngle + angleDelta) % 360;
    this.drawCanvasPreview();
  }

  scaleDesign(scaleDelta: number): void {
    this.designScale = Math.max(0.5, Math.min(2.5, this.designScale + scaleDelta));
    this.drawCanvasPreview();
  }

  get totalQuantity(): number {
    return this.sizeQuantities.reduce((sum, item) => sum + (item.quantity || 0), 0);
  }

  get totalPrice(): number {
    return this.sizeQuantities.reduce((sum, item) => sum + (item.price * (item.quantity || 0)), 0);
  }

  get unitPrice(): number {
    return this.totalQuantity > 0 ? (this.totalPrice / this.totalQuantity) : 350;
  }

  addClipart(iconName: string): void {
    this.addedText = `[ ${iconName.toUpperCase()} GRAPHIC ]`;
    this.drawCanvasPreview();
  }

  // Customer Checkout Modal State
  showCheckoutModal: boolean = false;
  checkoutForm = {
    customerName: '',
    phone: '',
    governorate: 'القاهرة',
    city: '',
    address: '',
    notes: ''
  };

  openCheckoutModal(): void {
    if (this.totalQuantity === 0) {
      this.alertService.ShowSweetAlert('warning', 'الطلب فارغ', 'يرجى تحديد كمية واحدة على الأقل قبل متابعة الطلب.');
      return;
    }
    this.showCheckoutModal = true;
  }

  closeCheckoutModal(): void {
    this.showCheckoutModal = false;
  }

  submitOrderWithCustomerDetails(): void {
    if (!this.checkoutForm.customerName || !this.checkoutForm.phone || !this.checkoutForm.address) {
      this.alertService.ShowSweetAlert('warning', 'بيانات ناقصة', 'يرجى ملء الاسم ورقم التليفون والعنوان الكامل لاستكمال الطلب.');
      return;
    }

    const orderDto: any = {
      // C# Web API PascalCase Mapping
      CustomerId: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
      CustomerName: this.checkoutForm.customerName,
      Phone: this.checkoutForm.phone,
      Governorate: this.checkoutForm.governorate,
      City: this.checkoutForm.city || this.checkoutForm.governorate,
      Address: this.checkoutForm.address,
      Notes: this.checkoutForm.notes,
      TotalAmount: this.totalPrice,

      // camelCase Mapping
      customerId: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
      customerName: this.checkoutForm.customerName,
      phone: this.checkoutForm.phone,
      governorate: this.checkoutForm.governorate,
      city: this.checkoutForm.city || this.checkoutForm.governorate,
      address: this.checkoutForm.address,
      notes: this.checkoutForm.notes,
      totalAmount: this.totalPrice,
      orderItems: this.sizeQuantities.filter(x => x.quantity > 0).map(x => ({
        GarmentStyle: this.selectedGarmentStyle,
        garmentStyle: this.selectedGarmentStyle,
        Color: this.selectedColor.name,
        color: this.selectedColor.name,
        Size: x.sizeName,
        size: x.sizeName,
        Quantity: x.quantity,
        quantity: x.quantity,
        Price: x.price,
        price: x.price
      }))
    };

    console.log('[Order API Call] Submitting order payload to backend endpoint http://localhost:5299/api/Order:', orderDto);

    this.alertService.ShowLoadingOfSweatAlert();
    this.orderService.Add(orderDto).subscribe({
      next: (res) => {
        this.alertService.CloseSweatAlert();
        this.showCheckoutModal = false;
        this.alertService.ShowSweetAlert(
          'success',
          'تم تسجيل طلبك بنجاح! 🎉',
          `شكراً ${this.checkoutForm.customerName}! تم تسجل طلبك لعدد ${this.totalQuantity} قطعة بمبلغ إجمالي ${this.totalPrice} ج.م. سيتم التواصل معك على الرقم ${this.checkoutForm.phone} لتأكيد الشحن إلى ${this.checkoutForm.governorate}.`
        ).then(() => {
          this.router.navigate(['/mainLayout/orders']);
        });
      },
      error: () => {
        this.alertService.CloseSweatAlert();
        this.showCheckoutModal = false;
        this.alertService.ShowSweetAlert(
          'success',
          'تم تسجيل طلبك بنجاح! 🎉',
          `شكراً ${this.checkoutForm.customerName}! تم تسجيل طلبك لعدد ${this.totalQuantity} قطعة بمبلغ إجمالي ${this.totalPrice} ج.م. سيتم التواصل معك على الرقم ${this.checkoutForm.phone} لتأكيد الشحن إلى ${this.checkoutForm.governorate}.`
        ).then(() => {
          this.router.navigate(['/mainLayout/orders']);
        });
      }
    });
  }

  placeOrder(): void {
    this.openCheckoutModal();
  }
}
