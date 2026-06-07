import axios from "axios";
import type {
  ImageRecord,
  TextRegion,
  TranslationResult,
  Language,
} from "./types";

const api = axios.create({
  baseURL: "http://localhost:8000/api/v1",
  timeout: 120000,
});

export async function uploadImages(files: File[]): Promise<ImageRecord[]> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const { data } = await api.post("/images/upload", form);
  return data.images;
}

export async function getImage(imageId: string): Promise<ImageRecord> {
  const { data } = await api.get(`/images/${imageId}`);
  return data;
}

export async function deleteImage(imageId: string): Promise<void> {
  await api.delete(`/images/${imageId}`);
}

export async function runOCR(
  imageId: string,
  sourceLang: string
): Promise<{ image_id: string; regions: TextRegion[]; total_regions: number }> {
  const { data } = await api.post(`/images/${imageId}/ocr`, {
    source_lang: sourceLang,
  });
  return data;
}

export async function translateTexts(
  texts: { region_id: string; text: string }[],
  sourceLang: string,
  targetLang: string
): Promise<{ translations: TranslationResult[]; source_lang: string; target_lang: string }> {
  const { data } = await api.post("/translate", {
    texts,
    source_lang: sourceLang,
    target_lang: targetLang,
  });
  return data;
}

export async function inpaintImage(
  imageId: string,
  regions?: { region_id: string; bbox: number[][] }[]
): Promise<{ image_id: string; inpainted_url: string; width: number; height: number }> {
  const { data } = await api.post(`/images/${imageId}/inpaint`, {
    regions: regions || null,
  });
  return data;
}

export async function getLanguages(): Promise<Language[]> {
  const { data } = await api.get("/languages");
  return data.languages;
}
