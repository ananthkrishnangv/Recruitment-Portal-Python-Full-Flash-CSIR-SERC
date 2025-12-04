
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from io import BytesIO
import qrcode

def build_receipt(application_no: str, applicant: str, post_title: str, post_code: str):
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4

    c.setFont('Helvetica-Bold', 16)
    c.drawString(30*mm, height - 30*mm, 'CSIR-SERC Recruitment - Application Receipt')

    c.setFont('Helvetica', 12)
    c.drawString(30*mm, height - 45*mm, f'Application No: {application_no}')
    c.drawString(30*mm, height - 55*mm, f'Applicant: {applicant}')
    c.drawString(30*mm, height - 65*mm, f'Post: {post_title} [{post_code}]')

    qr_data = f'serc-app:{application_no}'
    qr_img = qrcode.make(qr_data)
    tmp = BytesIO()
    qr_img.save(tmp, format='PNG')
    tmp.seek(0)
    c.drawImage(tmp, width - 60*mm, height - 80*mm, 40*mm, 40*mm)

    c.showPage()
    c.save()
    buf.seek(0)
    return buf.getvalue()
