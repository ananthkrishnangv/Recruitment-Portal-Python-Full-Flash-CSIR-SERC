
from flask import Blueprint, request, jsonify
from app.models import User
from app import db
from app.utils.auth import jwt_required
from flask import g

bp = Blueprint('profile', __name__)

@bp.route('/', methods=['GET'])
@jwt_required()
def me():
    user = User.query.get(g.user.get('id'))
    return jsonify({ 'id': user.id, 'email': user.email, 'name': user.name, 'mobile': user.mobile })

@bp.route('/', methods=['PUT'])
@jwt_required()
def update():
    data = request.json
    user = User.query.get(g.user.get('id'))
    user.name = data.get('name', user.name)
    user.mobile = data.get('mobile', user.mobile)
    db.session.commit(); return jsonify({ 'ok': True })
