"use client";

import { useState, useCallback } from "react";
import { uploadImages as apiUpload, deleteImage as apiDelete } from "@/lib/api";
import type { ImageRecord } from "@/lib/types";

export function useImageUpload() {
  const [images, setImages] = useState<ImageRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (files: File[]) => {
    setUploading(true);
    setError(null);
    try {
      const result = await apiUpload(files);
      setImages((prev) => [...prev, ...result].slice(0, 5));
    } catch (e: any) {
      const msg = e?.response?.data?.detail || e?.message || "上传失败";
      setError(msg);
    } finally {
      setUploading(false);
    }
  }, []);

  const remove = useCallback(async (imageId: string) => {
    try {
      await apiDelete(imageId);
    } catch {
      // 即使后端删除失败也从前端列表移除
    }
    setImages((prev) => prev.filter((img) => img.image_id !== imageId));
  }, []);

  const updateImage = useCallback((imageId: string, updates: Partial<ImageRecord>) => {
    setImages((prev) =>
      prev.map((img) => (img.image_id === imageId ? { ...img, ...updates } : img))
    );
  }, []);

  return { images, uploading, error, upload, remove, updateImage, setError };
}
