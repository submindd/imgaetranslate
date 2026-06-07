"use client";

import { useEffect, useRef } from "react";
import { useFabricCanvas } from "@/hooks/useFabricCanvas";
import type { TextRegion, TranslationResult } from "@/lib/types";

interface Props {
  imageId: string;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  targetLang: string;
  regions: TextRegion[];
  translations?: TranslationResult[];
  onCanvasReady: () => void;
  onExportCleanup?: (imageId: string) => void;
}

export default function TranslationCanvas({
  imageId,
  imageUrl,
  imageWidth,
  imageHeight,
  targetLang,
  regions,
  translations,
  onCanvasReady,
  onExportCleanup,
}: Props) {
  const { initCanvas, renderRegions, clearOverlays, toggleHighlights, exportImage, canvasReady } =
    useFabricCanvas({
      canvasId: "translator-canvas",
      imageUrl,
      imageWidth,
      imageHeight,
      targetLang,
    });

  const containerRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Fix: 使用 initializedRef 确保只初始化一次，且不依赖 ref.current
  useEffect(() => {
    if (containerRef.current && !initializedRef.current) {
      console.log("[TranslationCanvas] container ready, calling initCanvas");
      initializedRef.current = true;
      initCanvas(containerRef.current);
    }
  }, [initCanvas]);

  // canvasReady 后渲染文字区域
  useEffect(() => {
    if (canvasReady && regions.length > 0) {
      console.log("[TranslationCanvas] canvasReady=true, rendering", regions.length, "regions");
      clearOverlays();
      renderRegions(regions, translations);
      onCanvasReady();
    }
  }, [canvasReady]);

  // 翻译结果更新时重新渲染
  useEffect(() => {
    if (canvasReady && translations && translations.length > 0) {
      console.log("[TranslationCanvas] translations updated, re-rendering");
      clearOverlays();
      renderRegions(regions, translations);
    }
  }, [translations]);

  const handleExport = () => {
    console.log("[TranslationCanvas] export button clicked");
    const dataUrl = exportImage();
    if (dataUrl) {
      const link = document.createElement("a");
      link.download = `translated_${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      console.log("[TranslationCanvas] download triggered");

      // 导出成功后清理后端临时文件
      if (onExportCleanup) {
        onExportCleanup(imageId);
      }
    } else {
      console.warn("[TranslationCanvas] export returned null");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={toggleHighlights} className="bar-btn">
          检测框
        </button>
        <button
          onClick={handleExport}
          disabled={!canvasReady}
          className="bar-btn bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40"
        >
          导出 PNG
        </button>
        <span className="text-xs text-gray-400 ml-auto">
          {canvasReady ? "画布就绪 — 可拖拽文字调整位置" : "正在加载画布..."}
        </span>
      </div>
      <div
        ref={containerRef}
        className="border border-gray-200 rounded-lg bg-gray-100 overflow-auto flex justify-center"
      >
        <canvas id="translator-canvas" />
      </div>
    </div>
  );
}
