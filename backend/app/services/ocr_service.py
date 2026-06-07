from paddleocr import PaddleOCR
from app.config import DET_MODEL_DIR, REC_MODEL_DIR, CLS_MODEL_DIR
from app.services.inpaint_service import get_average_bg_color, detect_text_color
from app.utils.bbox_utils import estimate_font_size


_ocr_instance: PaddleOCR | None = None


_ocr_instances: dict[str, PaddleOCR] = {}


def get_ocr(lang: str = "ch") -> PaddleOCR:
    if lang not in _ocr_instances:
        _ocr_instances[lang] = PaddleOCR(
            use_angle_cls=True,
            lang=lang,
            det_model_dir=DET_MODEL_DIR,
            rec_model_dir=REC_MODEL_DIR,
            cls_model_dir=CLS_MODEL_DIR,
        )
    return _ocr_instances[lang]


def recognize_image(image_path: str, source_lang: str = "ch") -> list[dict]:
    ocr = get_ocr(source_lang)
    # PaddleOCR 检测+识别
    result = ocr.ocr(image_path, cls=True)

    regions = []
    region_idx = 0
    for line in result:
        if line is None:
            continue
        for item in line:
            bbox_raw = item[0]  # [[x1,y1], [x2,y2], [x3,y3], [x4,y4]]
            text = item[1][0]
            confidence = item[1][1]

            region_idx += 1
            bbox = [[float(p[0]), float(p[1])] for p in bbox_raw]
            font_size = estimate_font_size(bbox, text)
            text_color = detect_text_color(image_path, bbox)
            bg_color = get_average_bg_color(image_path, bbox)

            regions.append({
                "region_id": f"r{region_idx}",
                "bbox": bbox,
                "text": text,
                "confidence": round(confidence, 4),
                "font_size": round(font_size, 1),
                "text_color": text_color,
                "bg_color": bg_color,
            })

    return regions
