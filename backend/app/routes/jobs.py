
from flask import Blueprint, request, jsonify
from app.models import JobPost

bp = Blueprint('jobs', __name__)

@bp.route('/', methods=['GET'])
def list_jobs():
    q = request.args.get('q','')
    cat = request.args.get('category','')
    status = request.args.get('status','')
    query = JobPost.query
    if q:
        query = query.filter(JobPost.title.ilike(f'%{q}%'))
    if cat:
        query = query.filter_by(category=cat)
    if status:
        query = query.filter_by(status=status)
    items = [ { 'id': j.id, 'title': j.title, 'code': j.code, 'category': j.category, 'status': j.status } for j in query.order_by(JobPost.open_date.desc()).all() ]
    return jsonify({ 'items': items })

@bp.route('/<int:id>', methods=['GET'])
def get_job(id):
    j = JobPost.query.get_or_404(id)
    return jsonify({ 'id': j.id, 'title': j.title, 'code': j.code, 'category': j.category, 'status': j.status, 'crucialDate': j.crucial_date.isoformat() if j.crucial_date else None, 'formId': j.form_id, 'eligibility': j.eligibility_json, 'description': j.description })
