from PIL import Image
import io


def get_image_info(file_path: str) -> dict:
    with Image.open(file_path) as img:
        width, height = img.size
        return {"width": width, "height": height}


def resize_image_if_needed(file_path: str, max_dimension: int = 2000) -> str:
    """如果图片长边超过 max_dimension，等比缩放到合理尺寸返回新路径，否则返回原路径"""
    img = Image.open(file_path)
    width, height = img.size
    if max(width, height) <= max_dimension:
        return file_path

    if width >= height:
        new_width = max_dimension
        new_height = int(height * max_dimension / width)
    else:
        new_height = max_dimension
        new_width = int(width * max_dimension / height)

    img = img.resize((new_width, new_height), Image.LANCZOS)
    resized_path = file_path.replace(".", "_resized.")
    img.save(resized_path)
    return resized_path


def image_to_bytes(img: Image.Image, format: str = "PNG") -> bytes:
    buf = io.BytesIO()
    img.save(buf, format=format)
    buf.seek(0)
    return buf.getvalue()
