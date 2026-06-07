# Image Translator — 图片翻译工具

适合中文用户的智能图片翻译网站，支持 **OCR 识别 → 机器翻译 → 文字抹除 → 画布编辑** 的完整工作流，保持原始排版风格。

## ✨ 功能特性

- **🔍 高精度 OCR 识别** — 基于 PaddleOCR，支持中英文及 30+ 语言的文字检测与识别，精准定位文本区域
- **🌐 百度翻译引擎** — 批量翻译文本内容，支持 30+ 语言互译，保留换行与段落结构
- **🧹 智能文字抹除** — OpenCV Telea Inpainting 算法擦除原文，保留背景纹理，不产生白膜伪影
- **🎨 画布编辑** — 基于 Fabric.js 的可拖拽画布，自由调整翻译文字的位置、大小与样式
- **🎯 智能样式匹配** — 自动检测原文字体大小、文字颜色与背景色，翻译结果保持视觉一致性
- **📦 批量处理** — 一次上传最多 5 张图片，缩略图切换管理

## 🖥️ 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | Next.js 16 · React 19 · TypeScript · Fabric.js 5 · Tailwind CSS 4 · Axios |
| **后端** | FastAPI · Python 3.10 · Uvicorn |
| **OCR** | PaddleOCR 2.7 · PaddlePaddle 2.6 |
| **翻译** | 百度翻译 API |
| **图像处理** | OpenCV 4.8 · Pillow 10 · NumPy |

## 📁 项目结构

```
imagetranslator/
├── backend/                    # FastAPI 后端
│   ├── app/
│   │   ├── main.py            # 应用入口，路由注册，CORS 配置
│   │   ├── config.py          # 环境变量与模型路径配置
│   │   ├── routers/           # API 路由
│   │   │   ├── images.py      # 图片上传 / 管理
│   │   │   ├── ocr.py         # OCR 识别接口
│   │   │   ├── translate.py   # 翻译接口
│   │   │   └── inpaint.py     # 文字抹除接口
│   │   ├── services/          # 业务逻辑
│   │   │   ├── ocr_service.py       # PaddleOCR 封装
│   │   │   ├── translate_service.py # 百度翻译 API 封装
│   │   │   └── inpaint_service.py   # OpenCV Inpainting + 颜色检测
│   │   └── utils/             # 工具函数
│   ├── uploads/               # 上传图片存储
│   ├── outputs/               # 处理结果输出
│   └── requirements.txt       # Python 依赖
├── frontend/                  # Next.js 前端
│   ├── src/
│   │   ├── app/               # 页面与布局
│   │   ├── components/
│   │   │   ├── canvas/        # Fabric.js 画布编辑器
│   │   │   ├── translation/   # 语言选择器
│   │   │   └── upload/        # 图片上传与缩略图
│   │   ├── hooks/             # React Hooks
│   │   └── lib/               # API 封装 & 工具函数
│   └── package.json
└── test.py                    # PaddleOCR 测试脚本
```

## 🚀 快速开始

### 环境要求

- Python 3.10+
- Node.js 18+
- PaddleOCR 模型文件（放置于配置的模型目录）

### 1. 后端配置

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

pip install -r requirements.txt
```

创建 `backend/.env` 文件：

```env
BAIDU_APP_ID=your_baidu_app_id
BAIDU_SECRET_KEY=your_baidu_secret_key
UPLOAD_DIR=./uploads
OUTPUT_DIR=./outputs
MAX_UPLOAD_COUNT=5
MAX_FILE_SIZE_MB=20
```

启动后端：

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### 2. 前端配置

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000 即可使用。

### 3. 百度翻译 API

前往 [百度翻译开放平台](https://fanyi-api.baidu.com/) 注册账号，获取 APP ID 和密钥，填入 `.env` 文件。

### 4. PaddleOCR 模型

从 [PaddleOCR GitHub](https://github.com/PaddlePaddle/PaddleOCR) 下载所需的检测、识别和分类模型，放置到本地目录，并在 `backend/app/config.py` 中配置路径。

## 📡 API 概览

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/v1/health` | 健康检查 |
| `GET` | `/api/v1/languages` | 支持的语言列表 |
| `POST` | `/api/v1/images/upload` | 上传图片（multipart） |
| `DELETE` | `/api/v1/images/{id}` | 删除图片 |
| `POST` | `/api/v1/ocr/recognize` | OCR 文字识别 |
| `POST` | `/api/v1/translate` | 文本翻译 |
| `POST` | `/api/v1/inpaint/erase` | 文字区域抹除 |

## 🎯 工作流程

```
上传图片 → OCR 识别文字区域 → 百度翻译 → OpenCV 抹除原文 → Fabric.js 画布编辑 → 导出
```

1. **上传** — 拖拽或点击上传图片（最多 5 张）
2. **识别** — PaddleOCR 检测文字位置、内容、字体大小与颜色
3. **翻译** — 百度翻译 API 批量翻译所有文本
4. **抹除** — Telea Inpainting 擦除原文，保持背景干净
5. **编辑** — 画布上拖拽翻译结果，调整位置和样式
6. **导出** — 在画布上完成最终调整后导出

## ⚠️ 注意事项

- 百度翻译 API 有免费额度限制，超出后需付费
- PaddleOCR 模型首次加载需要一定时间
- `.env` 文件包含敏感信息，请勿提交到版本控制
- 当前版本针对 Windows 本地部署，模型路径为硬编码（见 `config.py`）

## 📄 License

MIT
