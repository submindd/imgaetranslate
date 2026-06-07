from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.routers import images, ocr, translate, inpaint
from app.config import UPLOAD_DIR, OUTPUT_DIR
import os

app = FastAPI(title="Image Translator API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 静态文件服务
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

app.mount("/api/v1/static/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/api/v1/static/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

# 路由注册
app.include_router(images.router, prefix="/api/v1", tags=["images"])
app.include_router(ocr.router, prefix="/api/v1", tags=["ocr"])
app.include_router(translate.router, prefix="/api/v1", tags=["translate"])
app.include_router(inpaint.router, prefix="/api/v1", tags=["inpaint"])


@app.get("/api/v1/health")
async def health():
    return {"status": "ok"}
