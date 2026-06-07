"use client";

import { useRef, useState, useCallback } from "react";
import { fabric } from "fabric";
import type { TextRegion, TranslationResult } from "@/lib/types";
import { calculateBestFontSize, getFontFamilyForLanguage } from "@/lib/font-calculator";
import { bboxToRect } from "@/lib/canvas-utils";

export type FabricCanvas = fabric.Canvas;

interface UseFabricCanvasOptions {
  canvasId: string;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  targetLang: string;
}

export function useFabricCanvas({
  canvasId,
  imageUrl,
  imageWidth,
  imageHeight,
  targetLang,
}: UseFabricCanvasOptions) {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [displayScale, setDisplayScale] = useState(1);
  const textObjectsRef = useRef<Map<string, fabric.Textbox>>(new Map());
  const highlightRef = useRef<Map<string, fabric.Rect>>(new Map());

  const initCanvas = useCallback(
    (container: HTMLDivElement) => {
      const containerWidth = container.clientWidth;
      const viewportHeight = window.innerHeight;
      const maxDisplayWidth = containerWidth > 0 ? containerWidth : 800;
      const maxDisplayHeight = viewportHeight * 0.55;

      console.log("[Fabric] initCanvas called");
      console.log("[Fabric]   container.clientWidth:", container.clientWidth);
      console.log("[Fabric]   maxDisplay:", maxDisplayWidth, "x", maxDisplayHeight);
      console.log("[Fabric]   image native:", imageWidth, "x", imageHeight);
      console.log("[Fabric]   imageUrl:", imageUrl);

      // 计算显示缩放比（用于 CSS 缩小，canvas 保持全分辨率）
      const scaleX = maxDisplayWidth / imageWidth;
      const scaleY = maxDisplayHeight / imageHeight;
      const scale = Math.min(scaleX, scaleY, 1.0);

      console.log("[Fabric]   display scale:", scale);
      setDisplayScale(scale);

      // Canvas 内部分辨率 = 原图完整分辨率
      const canvas = new fabric.Canvas(canvasId, {
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: false,
      });

      canvas.setWidth(imageWidth);
      canvas.setHeight(imageHeight);

      // CSS 缩放到适合视口
      const canvasEl = canvas.getElement();
      canvasEl.style.width = Math.round(imageWidth * scale) + "px";
      canvasEl.style.height = Math.round(imageHeight * scale) + "px";

      // 高质量图像渲染
      const ctx = canvas.getContext();
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        (ctx as any).imageSmoothingQuality = "high";
      }

      console.log("[Fabric]   canvas internal:", canvas.getWidth(), "x", canvas.getHeight());
      console.log("[Fabric]   canvas CSS:", canvasEl.style.width, "x", canvasEl.style.height);

      canvasRef.current = canvas;

      // 加载背景图（不需要缩放——canvas 已设为原图分辨率）
      fabric.Image.fromURL(
        imageUrl,
        (img) => {
          if (!img || !img.width || !img.height) {
            console.error("[Fabric]   FAILED to load image:", imageUrl);
            setCanvasReady(true);
            return;
          }

          console.log("[Fabric]   background loaded:", img.width, "x", img.height);

          img.set({
            left: 0,
            top: 0,
            scaleX: 1,
            scaleY: 1,
            selectable: false,
            evented: false,
          });

          canvas.backgroundImage = img;
          canvas.renderAll();

          console.log("[Fabric]   backgroundImage:", !!canvas.backgroundImage);
          setCanvasReady(true);
        },
        { crossOrigin: "anonymous" }
      );

      return () => {
        console.log("[Fabric]   disposing canvas");
        canvas.dispose();
        canvasRef.current = null;
        setCanvasReady(false);
      };
    },
    [canvasId, imageUrl, imageWidth, imageHeight]
  );

  const renderRegions = useCallback(
    (regions: TextRegion[], translations?: TranslationResult[]) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        console.warn("[Fabric] renderRegions skipped — no canvas");
        return;
      }

      console.log("[Fabric] renderRegions:", regions.length, "regions, canvas:", canvas.getWidth(), "x", canvas.getHeight());

      const transMap = new Map<string, string>();
      if (translations) {
        translations.forEach((t) => transMap.set(t.region_id, t.translated));
      }

      const fontFamily = getFontFamilyForLanguage(targetLang);

      regions.forEach((region) => {
        // 坐标已在原图分辨率，不需要缩放
        const rect = bboxToRect(region.bbox, 1.0);

        console.log("[Fabric]   region", region.region_id, "rect:", rect, "text:", region.text);

        // 高亮框（仅用于辅助可视化，导出前隐藏）
        const highlight = new fabric.Rect({
          left: rect.x,
          top: rect.y,
          width: rect.width,
          height: rect.height,
          fill: "rgba(255, 200, 0, 0.12)",
          stroke: "rgba(255, 180, 0, 0.5)",
          strokeWidth: 1,
          selectable: false,
          evented: false,
        });
        canvas.add(highlight);
        highlightRef.current.set(region.region_id, highlight);

        const displayText = transMap.get(region.region_id) || region.text;

        // 在原图分辨率下计算字号
        const fontSize = calculateBestFontSize(
          canvas,
          displayText,
          rect.width - 4,
          rect.height - 4,
          fontFamily
        );

        console.log("[Fabric]   fontSize for", displayText, ":", fontSize);

        // 确保颜色完全不透明（无 alpha）
        const fillColor = (region.text_color && region.text_color !== "#333333")
          ? region.text_color
          : "#000000";

        const textbox = new fabric.Textbox(displayText, {
          left: rect.x + 2,
          top: rect.y + 2,
          width: rect.width - 4,
          fontSize: fontSize,
          fontFamily: fontFamily,
          fill: fillColor,
          opacity: 1,
          textAlign: "center",
          editable: true,
          hasControls: true,
          lockUniScaling: false,
          paintFirst: "stroke",
        });

        canvas.add(textbox);
        textObjectsRef.current.set(region.region_id, textbox);
      });

      canvas.renderAll();
      console.log("[Fabric] renderRegions done, objects:", canvas.getObjects().length);
    },
    [targetLang]
  );

  const clearOverlays = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    textObjectsRef.current.forEach((obj) => canvas.remove(obj));
    highlightRef.current.forEach((obj) => canvas.remove(obj));
    textObjectsRef.current.clear();
    highlightRef.current.clear();
    canvas.renderAll();
  }, []);

  const toggleHighlights = useCallback(() => {
    highlightRef.current.forEach((rect) => {
      rect.set("visible", !rect.visible);
    });
    canvasRef.current?.renderAll();
  }, []);

  const exportImage = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.warn("[Fabric] exportImage: canvas is null");
      return null;
    }

    console.log("[Fabric] exportImage: canvas =", canvas.getWidth(), "x", canvas.getHeight());
    console.log("[Fabric] exportImage: objects =", canvas.getObjects().length);

    // 隐藏辅助框
    highlightRef.current.forEach((rect) => rect.set("visible", false));
    canvas.discardActiveObject();
    canvas.renderAll();

    // Canvas 内部是原图分辨率，multiplier=1 即导出原图尺寸
    const dataUrl = canvas.toDataURL({
      format: "png",
      multiplier: 1,
    });

    console.log("[Fabric] exportImage: dataUrl length =", dataUrl.length);

    // 恢复辅助框
    highlightRef.current.forEach((rect) => rect.set("visible", true));
    canvas.renderAll();

    return dataUrl;
  }, []);

  return {
    canvasRef,
    canvasReady,
    displayScale,
    initCanvas,
    renderRegions,
    clearOverlays,
    toggleHighlights,
    exportImage,
  };
}
