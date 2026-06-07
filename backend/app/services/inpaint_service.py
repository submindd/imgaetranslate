import cv2
import numpy as np
from collections import Counter


def inpaint_regions(
    image_path: str,
    output_path: str,
    regions: list[list[list[float]]],
    inpaint_radius: int = 2,
) -> str:
    """使用 OpenCV Telea inpainting 精准抹除文字区域（不扩展 mask，避免白膜）"""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Cannot read image: {image_path}")

    h, w = img.shape[:2]
    mask = np.zeros((h, w), dtype=np.uint8)

    for bbox in regions:
        pts = np.array([[int(p[0]), int(p[1])] for p in bbox], dtype=np.int32)
        # 不扩展——只抹除文字本身的像素，保留背景纹理
        cv2.fillPoly(mask, [pts], 255)

    # Telea 算法：比 Navier-Stokes 更快、边缘更锐利、对小区域不产生雾化
    inpainted = cv2.inpaint(img, mask, inpaint_radius, cv2.INPAINT_TELEA)

    cv2.imwrite(output_path, inpainted)
    return output_path


def get_average_bg_color(image_path: str, bbox: list[list[float]], margin: int = 5) -> str:
    """获取文字区域周围的平均背景色"""
    img = cv2.imread(image_path)
    if img is None:
        return "#FFFFFF"

    h, w = img.shape[:2]
    x, y, bw, bh = cv2.boundingRect(
        np.array([[int(p[0]), int(p[1])] for p in bbox], dtype=np.int32)
    )

    samples = []
    # 上方
    if y >= margin:
        samples.append(img[y - margin:y, x:x + bw])
    # 下方
    if y + bh + margin <= h:
        samples.append(img[y + bh:y + bh + margin, x:x + bw])
    # 左方
    if x >= margin:
        samples.append(img[y:y + bh, x - margin:x])
    # 右方
    if x + bw + margin <= w:
        samples.append(img[y:y + bh, x + bw:x + bw + margin])

    if samples:
        all_pixels = np.vstack([s.reshape(-1, 3) for s in samples])
        avg_color = all_pixels.mean(axis=0)
        return "#{:02x}{:02x}{:02x}".format(
            int(avg_color[2]), int(avg_color[1]), int(avg_color[0])
        )

    return "#FFFFFF"


def detect_text_color(image_path: str, bbox: list[list[float]]) -> str:
    """检测文字主颜色——深色文字强制给纯黑/近黑，杜绝灰色"""
    img = cv2.imread(image_path)
    if img is None:
        return "#000000"

    pts = np.array([[int(p[0]), int(p[1])] for p in bbox], dtype=np.int32)
    mask = np.zeros(img.shape[:2], dtype=np.uint8)
    cv2.fillPoly(mask, [pts], 255)

    region = img[mask == 255]
    if len(region) < 4:
        return "#000000"

    # Otsu 分离文字（暗）和背景（亮）
    gray = cv2.cvtColor(region.reshape(1, -1, 3), cv2.COLOR_BGR2GRAY)[0]
    otsu_thresh, _ = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # 严格阈值取文字核心像素，排除抗锯齿边缘
    strict = otsu_thresh * 0.8
    text_pixels = region[gray < strict]

    if len(text_pixels) == 0:
        cutoff = np.percentile(gray, 25)
        text_pixels = region[gray < cutoff]
    if len(text_pixels) == 0:
        text_pixels = region

    # 取中位数色（抗离群）
    median_color = np.median(text_pixels, axis=0)

    # 亮度计算（BT.601）
    luminance = 0.299 * median_color[2] + 0.587 * median_color[1] + 0.114 * median_color[0]

    if luminance < 50:
        # 深色文字 → 纯黑
        return "#000000"
    elif luminance < 100:
        # 中深色 → 压暗到 #111
        return "#111111"
    else:
        # 浅色文字（白色/彩色）→ 保持原色但增强饱和度
        r, g, b = int(np.clip(median_color[2], 0, 255)), int(np.clip(median_color[1], 0, 255)), int(np.clip(median_color[0], 0, 255))
        return "#{:02x}{:02x}{:02x}".format(r, g, b)
