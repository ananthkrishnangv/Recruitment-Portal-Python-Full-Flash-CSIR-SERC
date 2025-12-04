
import os, jwt
from functools import wraps
from flask import request, jsonify, g

SECRET = os.environ.get('JWT_SECRET','devsecret')

def jwt_required(roles=None):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            auth = request.headers.get('Authorization','')
            if not auth.startswith('Bearer '):
                return jsonify({'error':'Unauthorized'}), 401
            token = auth.split(' ',1)[1]
            try:
                payload = jwt.decode(token, SECRET, algorithms=['HS256'])
            except Exception:
                return jsonify({'error':'Invalid token'}), 401
            g.user = payload
            if roles and payload.get('role') not in roles:
                return jsonify({'error':'Forbidden'}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator
