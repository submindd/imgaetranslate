from paddleocr import PaddleOCR

# 初始化 OCR
ocr = PaddleOCR(
    use_angle_cls=True,
    lang='ch',
    det_model_dir=r'D:\paddleocr_models\det',
    rec_model_dir=r'D:\paddleocr_models\rec',
    cls_model_dir=r'D:\paddleocr_models\cls'
)

# 图片路径
img_path = 'test.png'

# OCR识别
result = ocr.ocr(img_path, cls=True)

# 打印结果
for line in result:
    for item in line:
        print(item[1][0])