import hashlib
import random
import time
import requests
from app.config import BAIDU_APP_ID, BAIDU_SECRET_KEY, BAIDU_TRANSLATE_URL


def _make_sign(q: str, salt: str) -> str:
    sign_str = BAIDU_APP_ID + q + salt + BAIDU_SECRET_KEY
    return hashlib.md5(sign_str.encode()).hexdigest()


def translate_text(text: str, source_lang: str, target_lang: str) -> str:
    salt = str(random.randint(32768, 65536))
    sign = _make_sign(text, salt)

    params = {
        "q": text,
        "from": source_lang,
        "to": target_lang,
        "appid": BAIDU_APP_ID,
        "salt": salt,
        "sign": sign,
    }

    resp = requests.get(BAIDU_TRANSLATE_URL, params=params, timeout=15)
    data = resp.json()

    if "error_code" in data:
        raise RuntimeError(f"Baidu Translate error {data['error_code']}: {data.get('error_msg', '')}")

    results = data.get("trans_result", [])
    if results:
        return results[0]["dst"]
    return text


def translate_batch(texts: list[str], source_lang: str, target_lang: str) -> list[str]:
    """百度翻译 API 按换行符分隔批量翻译"""
    if not texts:
        return []

    joined = "\n".join(texts)
    salt = str(random.randint(32768, 65536))
    sign = _make_sign(joined, salt)

    params = {
        "q": joined,
        "from": source_lang,
        "to": target_lang,
        "appid": BAIDU_APP_ID,
        "salt": salt,
        "sign": sign,
    }

    resp = requests.get(BAIDU_TRANSLATE_URL, params=params, timeout=30)
    data = resp.json()

    if "error_code" in data:
        raise RuntimeError(f"Baidu Translate error {data['error_code']}: {data.get('error_msg', '')}")

    results = data.get("trans_result", [])
    translations = [r["dst"] for r in results]

    # 确保返回数量与请求一致
    while len(translations) < len(texts):
        translations.append(texts[len(translations)])

    return translations


def validate_baidu_credentials() -> bool:
    try:
        translate_text("test", "en", "zh")
        return True
    except Exception:
        return False
