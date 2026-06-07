"use client";

import { useState, useEffect, useCallback } from "react";
import ImageUploader from "@/components/upload/ImageUploader";
import BatchThumbnail from "@/components/upload/BatchThumbnail";
import LanguageSelector from "@/components/translation/LanguageSelector";
import TranslationCanvas from "@/components/canvas/TranslationCanvas";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useOCR } from "@/hooks/useOCR";
import { useTranslate } from "@/hooks/useTranslate";
import { getLanguages, inpaintImage, deleteImage } from "@/lib/api";
import type { Language } from "@/lib/types";

type Step = "upload" | "processing" | "edit";

export default function Home() {
  const { images, uploading, error: uploadError, upload, remove, updateImage } = useImageUpload();
  const { recognizing, error: ocrError, recognize } = useOCR();
  const { translating, error: transError, translate } = useTranslate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [sourceLang, setSourceLang] = useState("zh");
  const [targetLang, setTargetLang] = useState("en");
  const [step, setStep] = useState<Step>("upload");
  const [ocrDone, setOcrDone] = useState(false);
  const [transDone, setTransDone] = useState(false);
  const [inpaintDone, setInpaintDone] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  useEffect(() => {
    getLanguages().then(setLanguages).catch(console.error);
  }, []);

  const currentImage = images[currentIndex];

  const handleUpload = useCallback(
    (files: File[]) => {
      upload(files);
    },
    [upload]
  );

  const handleFullPipeline = useCallback(async () => {
    if (!currentImage) return;
    setStep("processing");
    setOcrDone(false);
    setTransDone(false);
    setInpaintDone(false);

    // Step 1: OCR
    const regions = await recognize(currentImage.image_id, sourceLang);
    if (regions.length === 0) {
      setStep("edit");
      return;
    }
    updateImage(currentImage.image_id, { status: "ocr_done", regions });
    setOcrDone(true);

    // Step 2: Translate
    const texts = regions.map((r) => ({ region_id: r.region_id, text: r.text }));
    const translations = await translate(texts, sourceLang, targetLang);
    if (translations.length > 0) {
      updateImage(currentImage.image_id, { status: "translated", translations });
    }
    setTransDone(true);

    // Step 3: Inpaint
    const regionData = regions.map((r) => ({ region_id: r.region_id, bbox: r.bbox }));
    try {
      const result = await inpaintImage(currentImage.image_id, regionData);
      updateImage(currentImage.image_id, {
        status: "inpainted",
        inpainted_url: result.inpainted_url,
      });
    } catch (e) {
      console.error("Inpaint failed, using original image as background:", e);
    }
    setInpaintDone(true);
    setStep("edit");
    setCanvasKey((k) => k + 1);
  }, [currentImage, sourceLang, targetLang, recognize, translate, updateImage]);

  const handleExportCleanup = useCallback(
    async (imageId: string) => {
      await deleteImage(imageId);
      remove(imageId);
    },
    [remove]
  );

  const displayImageUrl = currentImage?.inpainted_url || currentImage?.url || "";
  const error = uploadError || ocrError || transError;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Image Translator</h1>
            <p className="text-sm text-gray-500">图片翻译工具 — 识别 · 翻译 · 编辑</p>
          </div>

          {images.length > 0 && (
            <div className="flex items-center gap-4 flex-wrap">
              <LanguageSelector
                languages={languages}
                sourceLang={sourceLang}
                targetLang={targetLang}
                onSourceChange={setSourceLang}
                onTargetChange={setTargetLang}
                onSwap={() => { setSourceLang(targetLang); setTargetLang(sourceLang); }}
                disabled={step === "processing"}
              />

              <button
                onClick={handleFullPipeline}
                disabled={step === "processing" || !currentImage}
                className="px-5 py-2 bg-blue-500 text-white rounded-lg font-medium
                           hover:bg-blue-600 disabled:opacity-40 transition-colors text-sm"
              >
                {step === "processing" ? "处理中..." : "一键翻译"}
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Progress indicator */}
        {step === "processing" && (
          <div className="mb-4 p-4 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center gap-4 flex-wrap">
              <StepDot label="OCR 识别" done={ocrDone} active={true} />
              <StepDot label="翻译" done={transDone} active={ocrDone} />
              <StepDot label="文字抹除" done={inpaintDone} active={transDone} />
            </div>
          </div>
        )}

        {/* Upload area */}
        <ImageUploader
          onUpload={handleUpload}
          uploading={uploading}
          imageCount={images.length}
          maxCount={5}
        />

        {/* Batch thumbnails */}
        <div className="mt-4">
          <BatchThumbnail
            images={images}
            currentIndex={currentIndex}
            onSelect={(idx) => { setCurrentIndex(idx); setStep("upload"); setOcrDone(false); setTransDone(false); setInpaintDone(false); }}
            onRemove={remove}
          />
        </div>

        {/* Canvas Editor */}
        {currentImage && inpaintDone && (
          <div className="mt-6" key={canvasKey}>
            <TranslationCanvas
              imageId={currentImage.image_id}
              imageUrl={displayImageUrl}
              imageWidth={currentImage.width}
              imageHeight={currentImage.height}
              targetLang={targetLang}
              regions={currentImage.regions || []}
              translations={currentImage.translations}
              onCanvasReady={() => {}}
              onExportCleanup={handleExportCleanup}
            />
          </div>
        )}

        {/* Empty state */}
        {!currentImage && !uploading && (
          <div className="mt-12 text-center text-gray-400">
            <p className="text-lg">上传图片以开始翻译</p>
            <p className="text-sm mt-1">支持 30+ 语言互相翻译，保持原始排版</p>
          </div>
        )}
      </div>
    </main>
  );
}

function StepDot({ label, done, active }: { label: string; done: boolean; active: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
          ${done ? "bg-green-500 text-white" : active ? "bg-blue-500 text-white animate-pulse" : "bg-gray-200 text-gray-400"}`}
      >
        {done ? "✓" : active ? "●" : "○"}
      </div>
      <span className={`text-sm ${done ? "text-green-600" : active ? "text-blue-600" : "text-gray-400"}`}>
        {label}
      </span>
      {label !== "文字抹除" && <span className="text-gray-300 mx-1">→</span>}
    </div>
  );
}
