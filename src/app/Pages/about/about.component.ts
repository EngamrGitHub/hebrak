import { AfterViewInit, Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as fabric from 'fabric'; // For v6





interface DesignZoneConfig {
  widthRatio: number;
  heightRatio: number;
  offsetYRatio: number;
  offsetXRatio:number
}



@Component({
  // standalone: true,
  selector: 'app-about',
  imports: [FormsModule],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent implements AfterViewInit {

  @ViewChild('canvasElement') canvasRef!: ElementRef<HTMLCanvasElement>;
  private canvas!: fabric.Canvas;
  private shirtImage!: fabric.FabricImage;
  private currentImagePath = '';
  private designArea!: fabric.Rect;

  //  private imageLoadVersion = 0;
  designZoneConfig: DesignZoneConfig = {
      widthRatio:0.45,
      heightRatio:0.55,
      offsetYRatio:-0.05,
      offsetXRatio:0,
  }


  constructor() {}

  async ngAfterViewInit() {

    this.initializeCanvas();
    this.ResizeCanvasContainer();
    this.ResizeCanvas();
    await this.initCanvasImageAsync();
  }


  
  initializeCanvas() {
    this.canvas = new fabric.Canvas(this.canvasRef.nativeElement, { backgroundColor: '#f5f5f5'  });
    const parent = this.canvas.getElement().parentElement!;
    const width = parent.clientWidth;
    const height = parent.clientHeight;

    this.canvas.setDimensions({ width, height });
    this.canvas.renderAll();

    this.bindCanvasEvents();
  }

  ResizeCanvasContainer() {
    const container = this.canvas.getElement().parentElement!;
    container.style.width = '100%';
    container.style.height = '100%';
  }


  async ResizeCanvas() {
   if (!this.canvas) 
    return;

    const parent = this.canvas.getElement().parentElement;
    if (!parent) return;

    const width = parent.clientWidth;
    const height = parent.clientHeight;

    this.canvas.setDimensions({ width, height });

    const newPath = this.getResponsiveImagePath(width);

    if (newPath !== this.currentImagePath) {
      await this.loadShirtImageAsync(newPath);
      return;
    }

    if (this.shirtImage) {
      this.shirtImage.set({ left: width / 2, top: height / 2 });
    }
    this.canvas.renderAll();

  }


  async initCanvasImageAsync() {
    const width = this.canvas.getWidth();
    const imagePath = this.getResponsiveImagePath(width);
    
    await this.loadShirtImageAsync(imagePath);

  }

  

  private async loadShirtImageAsync(path: string) {
    const img = await fabric.FabricImage.fromURL(path);

    if (this.shirtImage) {
      this.canvas.remove(this.shirtImage);
    }

    this.currentImagePath = path;
    this.shirtImage = img;

  const canvasWidth = this.canvas.getWidth();
  const canvasHeight = this.canvas.getHeight();

  const imgWidth = this.shirtImage.width ?? 1;
  const imgHeight = this.shirtImage.height ?? 1;

  const scale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);

  this.shirtImage.set({
    left: canvasWidth / 2,
    top: canvasHeight / 2,
    originX: 'center',
    originY: 'center',
    selectable: false,
    hasControls: false
  });

  this.shirtImage.scale(scale);

  this.canvas.add(this.shirtImage);
  this.canvas.sendObjectToBack(this.shirtImage)
  this.canvas.renderAll();

  this.ShowDesignArea(this.designZoneConfig);
  }


  private getResponsiveImagePath(width: number): string {

    if (width <= 600) {
      return '/assets/images/400X400.jpg';
    }

    if (width <= 1200) {
      return '/assets/images/800X800.jpg';
    }

      return '/assets/images/1600X1600.jpg';
  }

   @HostListener('window:resize')
    async onResize() {
      this.ResizeCanvasContainer();
      await this.ResizeCanvas();
      await this.initCanvasImageAsync();
    }

  

  Get(){
    console.log(this.canvas.getActiveObject());
  }



  ShowDesignArea(productZone: DesignZoneConfig) 
  {
    // debugger;
    if (!this.shirtImage) return;

    const shirtWidth = this.shirtImage.getScaledWidth();
    const shirtHeight = this.shirtImage.getScaledHeight();

    const areaWidth = shirtWidth * productZone.widthRatio;
    const areaHeight = shirtHeight * productZone.heightRatio;

    // const centerX = this.shirtImage.left ?? 0;
    const centerX = (this.shirtImage.left ?? 0) + shirtWidth * productZone.offsetXRatio;
    const centerY = (this.shirtImage.top ?? 0) + shirtHeight * productZone.offsetYRatio;

    if (this.designArea) {
      this.canvas.remove(this.designArea);
    }

  this.designArea = new fabric.Rect({
    left: centerX,
    top: centerY,
    originX: 'center',
    originY: 'center',
    width: areaWidth,
    height: areaHeight,
    fill: 'rgba(0,0,0,0)',
    stroke: '#00aaff',
    strokeDashArray: [6, 4],
    selectable: false,
    evented: true
  });

  this.canvas.add(this.designArea);
  this.canvas.bringObjectToFront(this.designArea);
  this.canvas.renderAll();

  // this.designArea.on('modified', () => {
  //   console.log("designArea modified");
  //   this.updateZoneFromCanvas();
  // });

}


  updateZoneFromCanvas() {
    console.log(this.designZoneConfig);
    this.ShowDesignArea(this.designZoneConfig);
  }

  //---------------------------


  private bindCanvasEvents() {

    this.canvas.on('object:moving', (e) => {
      this.keepObjectInsideDesignArea(e);
    });

    this.canvas.on('object:scaling', (e) => {
      this.keepObjectInsideDesignArea(e);
    });

  }




private keepObjectInsideDesignArea(e: any) {

  const obj = e.target as fabric.Object;

  if (!obj || !this.designArea) return;

  // Ignore shirt image + design zone itself
  if (obj === this.shirtImage || obj === this.designArea) {
    return;
  }

  obj.setCoords();

  const objBounds = obj.getBoundingRect();
  const zoneBounds = this.designArea.getBoundingRect();

  // ---------------- SCALE LIMITS ----------------

  const maxWidth = zoneBounds.width;
  const maxHeight = zoneBounds.height;

  if (obj.getScaledWidth() > maxWidth) {
    obj.scaleToWidth(maxWidth);
  }

  if (obj.getScaledHeight() > maxHeight) {
    obj.scaleToHeight(maxHeight);
  }

  obj.setCoords();

  // Recalculate after scaling
  const updatedBounds = obj.getBoundingRect();

  // ---------------- LEFT ----------------

  if (updatedBounds.left < zoneBounds.left) {
    obj.left! += zoneBounds.left - updatedBounds.left;
  }

  // ---------------- TOP ----------------

  if (updatedBounds.top < zoneBounds.top) {
    obj.top! += zoneBounds.top - updatedBounds.top;
  }

  // ---------------- RIGHT ----------------

  if (
    updatedBounds.left + updatedBounds.width >
    zoneBounds.left + zoneBounds.width
  ) {

    obj.left! -=
      (updatedBounds.left + updatedBounds.width) -
      (zoneBounds.left + zoneBounds.width);
  }

  // ---------------- BOTTOM ----------------

  if (
    updatedBounds.top + updatedBounds.height >
    zoneBounds.top + zoneBounds.height
  ) {

    obj.top! -=
      (updatedBounds.top + updatedBounds.height) -
      (zoneBounds.top + zoneBounds.height);
  }

  obj.setCoords();
  this.canvas.renderAll();
}



AddText() {
  const text = new fabric.Textbox('Ahmed', {
    left: this.designArea.left,
    top: this.designArea.top,
    fontSize: 30
  });

  this.addDeleteControl(text); // ← أضف السطر ده

  this.canvas.add(text);
  this.canvas.setActiveObject(text);
  this.canvas.requestRenderAll();
}



private addDeleteControl(obj: fabric.Object) {
    
  obj.controls['deleteControl'] = new fabric.Control({    
    x: 0.5,
    y: -0.5,
    offsetX: 16,
    offsetY: -16,
    cursorStyle: 'pointer',
    mouseUpHandler: (_eventData, transform) => {
      const target = transform.target;
      this.canvas.remove(target);
      this.canvas.requestRenderAll();
      return true;
    },
    render: (ctx, left, top, _styleOverride, fabricObject) => {
      const size = 24;
      ctx.save();

      // الدايرة الحمرا
      ctx.beginPath();
      ctx.arc(left, top, size / 2, 0, 2 * Math.PI);
      ctx.fillStyle = '#e53935';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // علامة الـ X
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left - 5, top - 5);
      ctx.lineTo(left + 5, top + 5);
      ctx.moveTo(left + 5, top - 5);
      ctx.lineTo(left - 5, top + 5);
      ctx.stroke();

      ctx.restore();
    }
  });
}

}
