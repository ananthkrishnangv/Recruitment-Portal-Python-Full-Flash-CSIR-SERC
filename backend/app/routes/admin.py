
from flask import Blueprint, request, jsonify, Response
from app.models import JobPost, Application, User, Document
from app import db
from datetime import datetime
from app.utils.auth import jwt_required
from sqlalchemy import or_
import csv
from io import StringIO

bp = Blueprint('admin', __name__)

@bp.route('/jobs', methods=['POST'])
@jwt_required(roles=['ADMIN'])
def upsert_job():
    data = request.json
    jid = data.get('id')
    if jid:
        job = JobPost.query.get_or_404(jid)
        for k in ['title','category','lab_id','department_id','form_id','description','code']:
            if k in data: setattr(job, k, data[k])
        for k in ['open_date','close_date','crucial_date']:
            if data.get(k): setattr(job, k, datetime.fromisoformat(data[k]))
        job.eligibility_json = data.get('eligibility', job.eligibility_json)
        db.session.commit()
    else:
        job = JobPost(
            code=data.get('code'), title=data.get('title'), category=data.get('category'),
            lab_id=data.get('lab_id'), department_id=data.get('department_id'), form_id=data.get('form_id'),
            description=data.get('description'), status='OPEN',
            open_date=datetime.fromisoformat(data['open_date']) if data.get('open_date') else None,
            close_date=datetime.fromisoformat(data['close_date']) if data.get('close_date') else None,
            crucial_date=datetime.fromisoformat(data['crucial_date']) if data.get('crucial_date') else None,
            eligibility_json=data.get('eligibility'))
        db.session.add(job)
        db.session.commit()
    return jsonify({ 'id': job.id })

@bp.route('/applications', methods=['GET'])
@jwt_required(roles=['ADMIN'])
def list_applications():
    q = request.args.get('q', '')
    status = request.args.get('status', '')
    job_id = request.args.get('jobId', '')
    query = Application.query
    if status:
        query = query.filter_by(status=status)
    if job_id:
        query = query.filter_by(job_id=int(job_id))
    if q:
        query = query.join(User, Application.user_id == User.id)                      .join(JobPost, Application.job_id == JobPost.id)                      .filter(or_(
                         Application.application_no.ilike(f'%{q}%'),
                         User.email.ilike(f'%{q}%'),
                         JobPost.title.ilike(f'%{q}%')
                     ))
    items = []
    for a in query.order_by(Application.created_at.desc()).limit(1000).all():
        u = User.query.get(a.user_id)
        j = JobPost.query.get(a.job_id)
        items.append({
            'id': a.id,
            'applicationNo': a.application_no,
            'status': a.status,
            'jobId': a.job_id,
            'jobTitle': j.title if j else None,
            'userEmail': u.email if u else None,
            'submittedAt': a.submitted_at.isoformat() if a.submitted_at else None
        })
    return jsonify({ 'items': items })

@bp.route('/applications/<int:id>', methods=['GET'])
@jwt_required(roles=['ADMIN'])
def get_application(id):
    a = Application.query.get_or_404(id)
    u = User.query.get(a.user_id)
    j = JobPost.query.get(a.job_id)
    docs = Document.query.filter_by(application_id=id).order_by(Document.uploaded_at.asc()).all()
    return jsonify({
        'id': a.id,
        'applicationNo': a.application_no,
        'status': a.status,
        'data': a.data,
        'eligibility': a.eligibility,
        'receiptUrl': a.receipt_url,
        'submittedAt': a.submitted_at.isoformat() if a.submitted_at else None,
        'user': {
            'id': u.id, 'email': u.email, 'name': u.name, 'mobile': u.mobile
        } if u else None,
        'job': {
            'id': j.id, 'title': j.title, 'code': j.code, 'category': j.category,
            'crucialDate': j.crucial_date.isoformat() if j and j.crucial_date else None,
            'eligibility': j.eligibility_json
        } if j else None,
        'documents': [{
            'id': d.id, 'kind': d.kind, 'filename': d.filename, 'url': d.url,
            'verified': d.verified, 'checksum': d.checksum,
            'ocrText': d.ocr_text, 'uploadedAt': d.uploaded_at.isoformat()
        } for d in docs]
    })

@bp.route('/applications/<int:id>/status', methods=['PUT'])
@jwt_required(roles=['ADMIN'])
def set_status(id):
    a = Application.query.get_or_404(id)
    status = request.json.get('status')
    if status not in ['UNDER_REVIEW','SELECTED','REJECTED']:
        return jsonify({ 'error':'invalid status' }), 400
    a.status = status
    db.session.commit()
    return jsonify({ 'ok': True, 'status': a.status })

@bp.route('/applications/<int:id>/doc/<int:doc_id>/verify', methods=['PUT'])
@jwt_required(roles=['ADMIN'])
def verify_doc(id, doc_id):
    doc = Document.query.filter_by(application_id=id, id=doc_id).first_or_404()
    doc.verified = bool(request.json.get('verified', True))
    db.session.commit()
    return jsonify({ 'ok': True, 'docId': doc.id, 'verified': doc.verified })

@bp.route('/applications/export.csv', methods=['GET'])
@jwt_required(roles=['ADMIN'])
def export_csv():
    """Export filtered applications to CSV"""
    q = request.args.get('q', '')
    status = request.args.get('status', '')
    job_id = request.args.get('jobId', '')
    query = Application.query
    if status:
        query = query.filter_by(status=status)
    if job_id:
        query = query.filter_by(job_id=int(job_id))
    if q:
        query = query.join(User, Application.user_id == User.id)                      .join(JobPost, Application.job_id == JobPost.id)                      .filter(or_(
                         Application.application_no.ilike(f'%{q}%'),
                         User.email.ilike(f'%{q}%'),
                         JobPost.title.ilike(f'%{q}%')
                     ))

    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(['ApplicationNo','Status','JobId','JobTitle','UserEmail','SubmittedAt'])
    for a in query.order_by(Application.created_at.desc()).all():
        u = User.query.get(a.user_id)
        j = JobPost.query.get(a.job_id)
        writer.writerow([
            a.application_no,
            a.status,
            a.job_id,
            j.title if j else '',
            u.email if u else '',
            a.submitted_at.isoformat() if a.submitted_at else ''
        ])

    csv_data = output.getvalue()
    return Response(
        csv_data,
        headers={
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="applications-export.csv"'
        }
    )
