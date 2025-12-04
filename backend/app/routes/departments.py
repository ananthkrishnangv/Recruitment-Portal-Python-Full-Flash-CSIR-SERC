
from flask import Blueprint, request, jsonify
from app.models import Department
from app import db
from app.utils.auth import jwt_required

bp = Blueprint('departments', __name__)

@bp.route('/', methods=['GET'])
def list_depts():
    return jsonify([ { 'id': d.id, 'code': d.code, 'name': d.name } for d in Department.query.order_by(Department.name.asc()).all() ])

@bp.route('/', methods=['POST'])
@jwt_required(roles=['ADMIN'])
def create_dept():
    data = request.json
    d = Department(code=data['code'], name=data['name'])
    db.session.add(d); db.session.commit(); return jsonify({ 'id': d.id })
