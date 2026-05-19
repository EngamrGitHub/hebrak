import { Injectable } from '@angular/core';
import * as fabric from 'fabric';

@Injectable({
  providedIn: 'root'
})
export class FabricService {

  private canvas!: fabric.Canvas;

  initCanvas(canvasElement: HTMLCanvasElement): fabric.Canvas {
    this.canvas = new fabric.Canvas(canvasElement, {
      backgroundColor: '#e7eb',
    });

    this.fixCanvasContainer();
    this.resizeCanvas();
    return this.canvas;
  }

  private fixCanvasContainer() {
    const container = this.canvas.getElement().parentElement!;
    container.style.width = '100%';
    container.style.height = '100%';
}

  resizeCanvas() {
    if (!this.canvas) return;

    const parent = this.canvas.getElement().parentElement!;
    const width = parent.clientWidth;
    const height = parent.clientHeight;

    this.canvas.setDimensions({ width, height });
    this.canvas.renderAll();
  }

  getCanvas(): fabric.Canvas {
    return this.canvas;
  }

  destroyCanvas() {
    if (this.canvas) {
      this.canvas.dispose();
    }
  }
}