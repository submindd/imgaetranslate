import os
from dotenv import load_dotenv

load_dotenv()

BAIDU_APP_ID = os.environ["BAIDU_APP_ID"]
BAIDU_SECRET_KEY = os.environ["BAIDU_SECRET_KEY"]
BAIDU_TRANSLATE_URL = "https://fanyi-api.baidu.com/api/trans/vip/translate"

UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "./uploads")
OUTPUT_DIR = os.environ.get("OUTPUT_DIR", "./outputs")
MAX_UPLOAD_COUNT = int(os.environ.get("MAX_UPLOAD_COUNT", "5"))
MAX_FILE_SIZE_MB = int(os.environ.get("MAX_FILE_SIZE_MB", "20"))
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

MODEL_DIR = r"D:\paddleocr_models"
DET_MODEL_DIR = os.path.join(MODEL_DIR, "det")
REC_MODEL_DIR = os.path.join(MODEL_DIR, "rec")
CLS_MODEL_DIR = os.path.join(MODEL_DIR, "cls")
