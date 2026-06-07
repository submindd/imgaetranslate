/**
 * Canvas 坐标工具函数
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 将四点 bbox 转换为最小外接矩形（Canvas 坐标系）
 */
export function bboxToRect(bbox: number[][], scale: number = 1): Rect {
  const xs = bbox.map((p) => p[0] * scale);
  const ys = bbox.map((p) => p[1] * scale);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

/**
 * 计算图片在画布中的显示缩放比例
 */
export function calculateScale(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number
): number {
  const scaleX = canvasWidth / imageWidth;
  const scaleY = canvasHeight / imageHeight;
  return Math.min(scaleX, scaleY);
}
