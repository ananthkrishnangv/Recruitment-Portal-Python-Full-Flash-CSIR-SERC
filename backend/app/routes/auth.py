
from flask import Blueprint, request, jsonify
from app.models import User
from app import db
from werkzeug.security import generate_password_hash, check_password_hash
import jwt, os
from datetime import datetime, timedelta

bp = Blueprint('auth', __name__)

@bp.route('/register', methods=['POST'])
def register():
    data = request.json
    user = User(email=data['email'], password=generate_password_hash(data['password']), name=data.get('name'))
    db.session.add(user)
    db.session.commit()
    return jsonify({ 'id': user.id })

@bp.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if not user or not check_password_hash(user.password, data['password']):
        return jsonify({ 'error':'Invalid credentials' }), 401
    token = jwt.encode({ 'id': user.id, 'role': user.role, 'exp': datetime.utcnow() + timedelta(hours=8) }, os.environ.get('JWT_SECRET','devsecret'), algorithm='HS256')
    return jsonify({ 'token': token, 'role': user.role, 'name': user.name })
