
import pytesseract
from PIL import Image
from io import BytesIO

def ocr_image(image_bytes: bytes, lang: str = 'eng') -> str:
    img = Image.open(BytesIO(image_bytes))
    return pytesseract.image_to_string(img, lang=lang)
