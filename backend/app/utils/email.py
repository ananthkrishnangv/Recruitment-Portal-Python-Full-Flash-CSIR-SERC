
from flask_mail import Message
from app import mail

def send_mail(to: str, subject: str, body: str):
    msg = Message(subject=subject, recipients=[to], body=body)
    mail.send(msg)
