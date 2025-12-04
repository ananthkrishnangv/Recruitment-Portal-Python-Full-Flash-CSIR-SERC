
from flask import Blueprint, request, jsonify
from app.models import Lab
from app import db
from app.utils.auth import jwt_required

bp = Blueprint('labs', __name__)

@bp.route('/', methods=['GET'])
def list_labs():
    return jsonify([ { 'id': l.id, 'code': l.code, 'name': l.name } for l in Lab.query.order_by(Lab.name.asc()).all() ])

@bp.route('/', methods=['POST'])
@jwt_required(roles=['ADMIN'])
def create_lab():
    data = request.json
    l = Lab(code=data['code'], name=data['name'], address=data.get('address'))
    db.session.add(l); db.session.commit(); return jsonify({ 'id': l.id })
