import math


def bbox_area(bbox: list[list[float]]) -> float:
    """计算四点 bbox 的面积（使用 Shoelace 公式）"""
    n = len(bbox)
    area = 0.0
    for i in range(n):
        x1, y1 = bbox[i]
        x2, y2 = bbox[(i + 1) % n]
        area += x1 * y2 - x2 * y1
    return abs(area) / 2.0


def bbox_to_min_rect(bbox: list[list[float]]) -> tuple[float, float, float, float]:
    """将四点 bbox 转换为最小外接矩形 (x, y, width, height)"""
    xs = [p[0] for p in bbox]
    ys = [p[1] for p in bbox]
    x = min(xs)
    y = min(ys)
    w = max(xs) - x
    h = max(ys) - y
    return x, y, w, h


def bbox_scale(bbox: list[list[float]], scale: float) -> list[list[float]]:
    """将 bbox 坐标按 scale 缩放"""
    return [[p[0] * scale, p[1] * scale] for p in bbox]


def estimate_font_size(bbox: list[list[float]], text: str) -> float:
    """根据 bbox 高度估算原始字号"""
    _, _, _, h = bbox_to_min_rect(bbox)
    return h * 0.7
