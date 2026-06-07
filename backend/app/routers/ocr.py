import os
import time
from fastapi import APIRouter, HTTPException, Request
from app.config import UPLOAD_DIR
from app.services.ocr_service import recognize_image
from app.utils.language_map import get_ocr_lang
from app.models.schemas import OCRRequest, OCRResponse

router = APIRouter()


def _find_image_file(image_id: str) -> str | None:
    for ext in (".png", ".jpg", ".webp"):
        p = os.path.join(UPLOAD_DIR, f"{image_id}{ext}")
        if os.path.exists(p):
            return p
    return None


@router.post("/images/{image_id}/ocr", response_model=OCRResponse)
async def ocr_image(request: Request, image_id: str, body: OCRRequest = OCRRequest()):
    file_path = _find_image_file(image_id)
    if file_path is None:
        raise HTTPException(404, "图片不存在，请先上传")

    t0 = time.perf_counter()
    try:
        regions = recognize_image(file_path, source_lang=get_ocr_lang(body.source_lang))
    except Exception as e:
        raise HTTPException(500, f"OCR 识别失败: {str(e)}")

    elapsed = time.perf_counter() - t0

    scale_factor = 1.0  # 坐标保持原始尺寸，前端自行换算

    return OCRResponse(
        image_id=image_id,
        regions=regions,
        total_regions=len(regions),
        scale_factor=scale_factor,
    )
