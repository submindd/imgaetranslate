"use client";

import { useState, useCallback } from "react";
import { translateTexts as apiTranslate } from "@/lib/api";
import type { TranslationResult } from "@/lib/types";

export function useTranslate() {
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(
    async (
      texts: { region_id: string; text: string }[],
      sourceLang: string,
      targetLang: string
    ): Promise<TranslationResult[]> => {
      setTranslating(true);
      setError(null);
      try {
        const result = await apiTranslate(texts, sourceLang, targetLang);
        return result.translations;
      } catch (e: any) {
        const msg = e?.response?.data?.detail || e?.message || "翻译失败";
        setError(msg);
        return [];
      } finally {
        setTranslating(false);
      }
    },
    []
  );

  return { translating, error, translate, setError };
}
