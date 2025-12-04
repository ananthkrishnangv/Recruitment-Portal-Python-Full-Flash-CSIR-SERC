
from flask import Blueprint, request, jsonify
from app.models import Application, JobPost, User, Document
from app import db
from datetime import datetime
from app.utils.storage import Storage
from app.utils.ocr import ocr_image
from app.utils.pdf import build_receipt
from app.utils.eligibility import check as elig_check
from app.utils.auth import jwt_required
from flask import g

bp = Blueprint('applications', __name__)

@bp.route('/', methods=['POST'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def create_or_resume():
    data = request.json
    user_id = g.user.get('id')
    job_id = data['jobId']
    existing = Application.query.filter_by(user_id=user_id, job_id=job_id).first()
    if existing: return jsonify({ 'id': existing.id, 'applicationNo': existing.application_no, 'status': existing.status })
    count = Application.query.filter_by(user_id=user_id).count()
    app_no = f"{datetime.utcnow().year}-{count+1:05d}"
    appx = Application(application_no=app_no, user_id=user_id, job_id=job_id)
    db.session.add(appx)
    db.session.commit()
    return jsonify({ 'id': appx.id, 'applicationNo': appx.application_no, 'status': appx.status })

@bp.route('/<int:id>', methods=['PUT'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def save(id):
    data = request.json
    appx = Application.query.get_or_404(id)
    appx.data = data.get('data')
    db.session.commit()
    return jsonify({ 'ok': True })

@bp.route('/<int:id>/upload', methods=['POST'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def upload(id):
    appx = Application.query.get_or_404(id)
    kind = request.form.get('kind','OTHER')
    file = request.files['file']
    body = file.read()
    content_type = file.mimetype
    key = f"applications/{id}/{int(datetime.utcnow().timestamp())}-{file.filename}"
    st = Storage().put(key, body, content_type)
    ocr_text = ''
    if request.form.get('ocr') == 'true' and content_type.startswith('image/'):
        try:
            ocr_text = ocr_image(body)
        except Exception:
            ocr_text = ''
    doc = Document(application_id=id, kind=kind, filename=file.filename, url=st['url'], ocr_text=ocr_text, checksum=st['checksum'])
    db.session.add(doc)
    db.session.commit()
    return jsonify({ 'url': st['url'] })

@bp.route('/<int:id>/eligibility', methods=['POST'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def eligibility(id):
    appx = Application.query.get_or_404(id)
    job = JobPost.query.get_or_404(appx.job_id)
    payload = request.json
    dob = payload.get('dob')
    category = payload.get('category','UR')
    crucial = job.crucial_date.isoformat() if job.crucial_date else datetime.utcnow().isoformat()
    res = elig_check(dob, category, crucial, job.eligibility_json or {})
    appx.eligibility = res
    db.session.commit()
    return jsonify(res)

@bp.route('/<int:id>/submit', methods=['POST'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def submit(id):
    appx = Application.query.get_or_404(id)
    job = JobPost.query.get_or_404(appx.job_id)
    user = User.query.get_or_404(appx.user_id)
    pdf_bytes = build_receipt(appx.application_no, user.name or user.email, job.title, job.code)
    key = f"receipts/{appx.id}.pdf"
    st = Storage().put(key, pdf_bytes, 'application/pdf')
    appx.receipt_url = st['url']
    appx.status = 'SUBMITTED'
    appx.submitted_at = datetime.utcnow()
    db.session.commit()
    return jsonify({ 'ok': True, 'url': st['url'] })

@bp.route('/mine', methods=['GET'])
@jwt_required(roles=['APPLICANT','ADMIN'])
def mine():
    user_id = g.user.get('id')
    items = []
    for a in Application.query.filter_by(user_id=user_id).order_by(Application.created_at.desc()).all():
        items.append({ 'id': a.id, 'applicationNo': a.application_no, 'status': a.status, 'jobId': a.job_id, 'submittedAt': a.submitted_at.isoformat() if a.submitted_at else None })
    return jsonify(items)
