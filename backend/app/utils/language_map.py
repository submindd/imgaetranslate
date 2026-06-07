# 语言映射表：界面语言代码 → 百度翻译代码 + PaddleOCR 代码
# PaddleOCR 支持: ch, en, korean, japan, french, german, spanish, arabic, russian

LANGUAGE_MAP: dict[str, dict[str, str]] = {
    "zh":      {"name": "中文(简体)",  "baidu": "zh",      "ocr": "ch"},
    "zh-tw":   {"name": "中文(繁体)",  "baidu": "cht",     "ocr": "ch"},
    "en":      {"name": "英语",        "baidu": "en",      "ocr": "en"},
    "ja":      {"name": "日语",        "baidu": "jp",      "ocr": "japan"},
    "ko":      {"name": "韩语",        "baidu": "kor",     "ocr": "korean"},
    "fr":      {"name": "法语",        "baidu": "fra",     "ocr": "french"},
    "de":      {"name": "德语",        "baidu": "de",      "ocr": "german"},
    "es":      {"name": "西班牙语",    "baidu": "spa",     "ocr": "spanish"},
    "ar":      {"name": "阿拉伯语",    "baidu": "ara",     "ocr": "arabic"},
    "ru":      {"name": "俄语",        "baidu": "ru",      "ocr": "russian"},
    "pt":      {"name": "葡萄牙语",    "baidu": "pt",      "ocr": "en"},
    "it":      {"name": "意大利语",    "baidu": "it",      "ocr": "en"},
    "th":      {"name": "泰语",        "baidu": "th",      "ocr": "en"},
    "vi":      {"name": "越南语",      "baidu": "vie",     "ocr": "en"},
    "id":      {"name": "印尼语",      "baidu": "id",      "ocr": "en"},
    "ms":      {"name": "马来语",      "baidu": "msa",     "ocr": "en"},
    "tl":      {"name": "菲律宾语",    "baidu": "tl",      "ocr": "en"},
    "pl":      {"name": "波兰语",      "baidu": "pl",      "ocr": "en"},
    "nl":      {"name": "荷兰语",      "baidu": "nl",      "ocr": "en"},
    "sv":      {"name": "瑞典语",      "baidu": "swe",     "ocr": "en"},
    "da":      {"name": "丹麦语",      "baidu": "dan",     "ocr": "en"},
    "fi":      {"name": "芬兰语",      "baidu": "fin",     "ocr": "en"},
    "tr":      {"name": "土耳其语",    "baidu": "tr",      "ocr": "en"},
    "hu":      {"name": "匈牙利语",    "baidu": "hu",      "ocr": "en"},
    "cs":      {"name": "捷克语",      "baidu": "cs",      "ocr": "en"},
    "el":      {"name": "希腊语",      "baidu": "el",      "ocr": "en"},
    "ro":      {"name": "罗马尼亚语",  "baidu": "rom",     "ocr": "en"},
    "bg":      {"name": "保加利亚语",  "baidu": "bg",      "ocr": "en"},
    "uk":      {"name": "乌克兰语",    "baidu": "uk",      "ocr": "en"},
    "he":      {"name": "希伯来语",    "baidu": "he",      "ocr": "en"},
    "hi":      {"name": "印地语",      "baidu": "hi",      "ocr": "en"},
    "bn":      {"name": "孟加拉语",    "baidu": "bn",      "ocr": "en"},
}


def get_baidu_lang(code: str) -> str:
    return LANGUAGE_MAP[code]["baidu"]


def get_ocr_lang(code: str) -> str:
    return LANGUAGE_MAP[code]["ocr"]


def get_language_name(code: str) -> str:
    return LANGUAGE_MAP[code]["name"]


def get_all_languages() -> list[dict]:
    return [
        {"code": code, "name": info["name"], "baidu_code": info["baidu"], "ocr_code": info["ocr"]}
        for code, info in LANGUAGE_MAP.items()
    ]


def is_rtl_language(code: str) -> bool:
    return code in ("ar", "he")
