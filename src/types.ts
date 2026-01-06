export interface CanvasItem {
    id: string;
    type: 'image' | 'text';
    content: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
    fontFamily?: string;
    cropX?: number;
    cropY?: number;
}
