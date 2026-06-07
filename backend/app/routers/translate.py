import time
from fastapi import APIRouter, HTTPException
from app.services.translate_service import translate_batch
from app.utils.language_map import get_baidu_lang, get_all_languages
from app.models.schemas import (
    TranslateRequest, TranslateResponse, TranslateResult,
    LanguagesResponse, Language,
)

router = APIRouter()


@router.get("/languages", response_model=LanguagesResponse)
async def list_languages():
    langs = get_all_languages()
    return LanguagesResponse(languages=[
        Language(
            code=l["code"],
            name=l["name"],
            baidu_code=l["baidu_code"],
            ocr_code=l["ocr_code"],
        )
        for l in langs
    ])


@router.post("/translate", response_model=TranslateResponse)
async def translate_texts(body: TranslateRequest):
    if not body.texts:
        raise HTTPException(400, "翻译文本不能为空")

    source_baidu = get_baidu_lang(body.source_lang)
    target_baidu = get_baidu_lang(body.target_lang)

    original_texts = [item.text for item in body.texts]
    t0 = time.perf_counter()

    try:
        translated = translate_batch(original_texts, source_baidu, target_baidu)
    except Exception as e:
        raise HTTPException(500, f"翻译失败: {str(e)}")

    elapsed = time.perf_counter() - t0

    results = []
    for item, trans in zip(body.texts, translated):
        results.append(TranslateResult(
            region_id=item.region_id,
            original=item.text,
            translated=trans,
        ))

    return TranslateResponse(
        translations=results,
        source_lang=body.source_lang,
        target_lang=body.target_lang,
    )
