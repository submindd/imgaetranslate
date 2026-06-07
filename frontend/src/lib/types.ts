export interface TextRegion {
  region_id: string;
  bbox: number[][]; // [[x1,y1], [x2,y2], [x3,y3], [x4,y4]]
  text: string;
  confidence: number;
  font_size: number;
  text_color: string;
  bg_color: string;
}

export interface ImageRecord {
  image_id: string;
  filename: string;
  url: string;
  width: number;
  height: number;
  size_bytes: number;
  status: "uploaded" | "ocr_done" | "translated" | "inpainted" | "error";
  regions?: TextRegion[];
  translations?: TranslationResult[];
  inpainted_url?: string;
}

export interface TranslationResult {
  region_id: string;
  original: string;
  translated: string;
}

export interface Language {
  code: string;
  name: string;
  baidu_code: string;
  ocr_code: string;
}

export type ProcessStep = "upload" | "ocr" | "translate" | "edit" | "export";
