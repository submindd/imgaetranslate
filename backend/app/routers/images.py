import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException, Request
from fastapi.responses import FileResponse
from app.config import UPLOAD_DIR, OUTPUT_DIR, MAX_UPLOAD_COUNT, MAX_FILE_SIZE_BYTES
from app.utils.image_utils import get_image_info
from app.models.schemas import UploadResponse, ImageInfo

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
EXT_MAP = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


def _public_url(request: Request, path: str) -> str:
    """生成文件的可访问 URL"""
    base = str(request.base_url).rstrip("/")
    return f"{base}/api/v1{path}"


@router.post("/images/upload", response_model=UploadResponse)
async def upload_images(request: Request, files: list[UploadFile] = File(...)):
    if len(files) > MAX_UPLOAD_COUNT:
        raise HTTPException(400, f"最多上传 {MAX_UPLOAD_COUNT} 张图片")
    if len(files) == 0:
        raise HTTPException(400, "请选择至少一张图片")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    images = []

    for file in files:
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(400, f"不支持的文件格式: {file.content_type}，请上传 JPG/PNG/WebP")

        data = await file.read()
        if len(data) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(400, f"文件 {file.filename} 超过 {MAX_FILE_SIZE_BYTES // 1024 // 1024}MB 限制")

        image_id = uuid.uuid4().hex[:12]
        ext = EXT_MAP.get(file.content_type, ".png")
        filename = f"{image_id}{ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as f:
            f.write(data)

        info = get_image_info(file_path)
        images.append(ImageInfo(
            image_id=image_id,
            filename=file.filename or filename,
            url=_public_url(request, f"/static/uploads/{filename}"),
            width=info["width"],
            height=info["height"],
            size_bytes=len(data),
            status="uploaded",
        ))

    return UploadResponse(images=images)


@router.get("/images/{image_id}")
async def get_image(request: Request, image_id: str):
    for ext in (".png", ".jpg", ".webp"):
        file_path = os.path.join(UPLOAD_DIR, f"{image_id}{ext}")
        if os.path.exists(file_path):
            info = get_image_info(file_path)
            return ImageInfo(
                image_id=image_id,
                filename=f"{image_id}{ext}",
                url=_public_url(request, f"/static/uploads/{image_id}{ext}"),
                width=info["width"],
                height=info["height"],
                size_bytes=os.path.getsize(file_path),
                status="uploaded",
            )
    raise HTTPException(404, "图片不存在")


@router.delete("/images/{image_id}")
async def delete_image(image_id: str):
    deleted = False
    for ext in (".png", ".jpg", ".webp"):
        file_path = os.path.join(UPLOAD_DIR, f"{image_id}{ext}")
        if os.path.exists(file_path):
            os.remove(file_path)
            deleted = True
        # 同时删除 inpainted 版本
        inpainted_path = os.path.join(OUTPUT_DIR, f"{image_id}_inpainted.png")
        if os.path.exists(inpainted_path):
            os.remove(inpainted_path)
    if not deleted:
        raise HTTPException(404, "图片不存在")
    return {"message": "已删除"}
