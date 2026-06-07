import type { fabric } from "fabric";

/**
 * 通过二分法计算翻译文字在指定宽高内能容纳的最大字号
 */
export function calculateBestFontSize(
  canvas: fabric.Canvas,
  text: string,
  maxWidth: number,
  maxHeight: number,
  fontFamily: string = "sans-serif",
  minSize: number = 8,
  maxSize: number = 200
): number {
  let lo = minSize;
  let hi = maxSize;
  let best = minSize;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const metrics = measureText(canvas, text, mid, fontFamily, maxWidth);

    if (metrics.height <= maxHeight && metrics.width <= maxWidth * 1.1) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return best;
}

function measureText(
  canvas: fabric.Canvas,
  text: string,
  fontSize: number,
  fontFamily: string,
  maxWidth: number
): { width: number; height: number } {
  // 使用离屏 canvas 测量
  const ctx = canvas.getContext();
  if (!ctx) return { width: 0, height: 0 };

  ctx.font = `${fontSize}px ${fontFamily}`;

  // 单词换行
  const words = text.split("");
  let lines: string[] = [];
  let currentLine = "";

  for (const char of words) {
    const testLine = currentLine + char;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = char;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const lineHeight = fontSize * 1.3;
  return {
    width: Math.min(maxWidth, Math.max(...lines.map((l) => ctx.measureText(l).width))),
    height: lines.length * lineHeight,
  };
}

export function getFontFamilyForLanguage(langCode: string): string {
  const rtlLanguages = ["ar", "he"];
  const cjkLanguages = ["zh", "zh-tw", "ja", "ko"];

  if (cjkLanguages.includes(langCode)) {
    return '"Noto Sans SC", "Noto Sans JP", "Noto Sans KR", sans-serif';
  }
  if (rtlLanguages.includes(langCode)) {
    return '"Noto Sans Arabic", "Noto Sans Hebrew", sans-serif';
  }
  if (langCode === "th") return '"Noto Sans Thai", sans-serif';
  if (langCode === "hi" || langCode === "bn") return '"Noto Sans Devanagari", sans-serif';

  return "sans-serif";
}

export function isRtlLanguage(langCode: string): boolean {
  return ["ar", "he"].includes(langCode);
}
