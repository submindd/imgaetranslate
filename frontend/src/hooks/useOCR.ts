"use client";

import { useState, useCallback } from "react";
import { runOCR } from "@/lib/api";
import type { TextRegion } from "@/lib/types";

export function useOCR() {
  const [recognizing, setRecognizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognize = useCallback(
    async (imageId: string, sourceLang: string): Promise<TextRegion[]> => {
      setRecognizing(true);
      setError(null);
      try {
        const result = await runOCR(imageId, sourceLang);
        return result.regions;
      } catch (e: any) {
        const msg = e?.response?.data?.detail || e?.message || "OCR 识别失败";
        setError(msg);
        return [];
      } finally {
        setRecognizing(false);
      }
    },
    []
  );

  return { recognizing, error, recognize, setError };
}
