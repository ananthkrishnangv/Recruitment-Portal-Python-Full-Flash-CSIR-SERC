
from app import db
from datetime import datetime

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(128), nullable=False)
    role = db.Column(db.String(20), default='APPLICANT')
    name = db.Column(db.String(100))
    mobile = db.Column(db.String(15))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Lab(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), unique=True)
    name = db.Column(db.String(120))
    address = db.Column(db.String(255))

class Department(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), unique=True)
    name = db.Column(db.String(120))

class JobPost(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(50), unique=True)
    title = db.Column(db.String(200))
    category = db.Column(db.String(50))
    lab_id = db.Column(db.Integer, db.ForeignKey('lab.id'))
    department_id = db.Column(db.Integer, db.ForeignKey('department.id'))
    status = db.Column(db.String(20), default='OPEN')
    description = db.Column(db.Text)
    open_date = db.Column(db.DateTime)
    close_date = db.Column(db.DateTime)
    crucial_date = db.Column(db.DateTime)
    eligibility_json = db.Column(db.JSON)
    form_id = db.Column(db.Integer, db.ForeignKey('form_definition.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class FormDefinition(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    version = db.Column(db.Integer, default=1)
    type = db.Column(db.String(50))
    steps = db.Column(db.JSON)
    required_docs = db.Column(db.JSON)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Application(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    application_no = db.Column(db.String(50), unique=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    job_id = db.Column(db.Integer, db.ForeignKey('job_post.id'))
    status = db.Column(db.String(20), default='DRAFT')
    data = db.Column(db.JSON)
    eligibility = db.Column(db.JSON)
    receipt_url = db.Column(db.String(255))
    submitted_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Document(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('application.id'))
    kind = db.Column(db.String(50))
    filename = db.Column(db.String(255))
    url = db.Column(db.String(255))
    ocr_text = db.Column(db.Text)
    checksum = db.Column(db.String(64))
    verified = db.Column(db.Boolean, default=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
