import os
from fastapi import APIRouter, HTTPException, Request
from app.config import UPLOAD_DIR, OUTPUT_DIR
from app.services.inpaint_service import inpaint_regions
from app.utils.image_utils import get_image_info
from app.models.schemas import InpaintRequest, InpaintResponse

router = APIRouter()


def _find_image_file(image_id: str) -> str | None:
    for ext in (".png", ".jpg", ".webp"):
        p = os.path.join(UPLOAD_DIR, f"{image_id}{ext}")
        if os.path.exists(p):
            return p
    return None


@router.post("/images/{image_id}/inpaint", response_model=InpaintResponse)
async def inpaint_image(request: Request, image_id: str, body: InpaintRequest = InpaintRequest()):
    file_path = _find_image_file(image_id)
    if file_path is None:
        raise HTTPException(404, "图片不存在，请先上传")

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    output_filename = f"{image_id}_inpainted.png"
    output_path = os.path.join(OUTPUT_DIR, output_filename)

    regions_raw = body.regions or []
    regions = [r.bbox for r in regions_raw]
    try:
        inpaint_regions(file_path, output_path, regions, inpaint_radius=5)
    except Exception as e:
        raise HTTPException(500, f"文字抹除失败: {str(e)}")

    info = get_image_info(output_path)
    base = str(request.base_url).rstrip("/")

    return InpaintResponse(
        image_id=image_id,
        inpainted_url=f"{base}/api/v1/static/outputs/{output_filename}",
        width=info["width"],
        height=info["height"],
    )
