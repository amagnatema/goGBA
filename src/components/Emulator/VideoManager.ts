export function captureCanvasScreenshot(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL("image/webp", 0.82);
}

export function configureCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 240;
  canvas.height = 160;
}
