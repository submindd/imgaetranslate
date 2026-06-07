from pydantic import BaseModel
from typing import Optional


class TextRegion(BaseModel):
    region_id: str
    bbox: list[list[float]]  # [[x1,y1], [x2,y2], [x3,y3], [x4,y4]]
    text: str
    confidence: float
    font_size: float
    text_color: str
    bg_color: str


class ImageInfo(BaseModel):
    image_id: str
    filename: str
    url: str
    width: int
    height: int
    size_bytes: int
    status: str  # uploaded | ocr_done | translated | inpainted | error


class UploadResponse(BaseModel):
    images: list[ImageInfo]


class OCRRequest(BaseModel):
    source_lang: str = "ch"


class OCRResponse(BaseModel):
    image_id: str
    regions: list[TextRegion]
    total_regions: int
    scale_factor: float


class TranslateItem(BaseModel):
    region_id: str
    text: str


class TranslateRequest(BaseModel):
    texts: list[TranslateItem]
    source_lang: str
    target_lang: str


class TranslateResult(BaseModel):
    region_id: str
    original: str
    translated: str


class TranslateResponse(BaseModel):
    translations: list[TranslateResult]
    source_lang: str
    target_lang: str


class InpaintRegion(BaseModel):
    region_id: str
    bbox: list[list[float]]


class InpaintRequest(BaseModel):
    regions: Optional[list[InpaintRegion]] = None


class InpaintResponse(BaseModel):
    image_id: str
    inpainted_url: str
    width: int
    height: int


class Language(BaseModel):
    code: str
    name: str
    baidu_code: str
    ocr_code: str


class LanguagesResponse(BaseModel):
    languages: list[Language]


class ErrorResponse(BaseModel):
    detail: str
    error_code: str | None = None
