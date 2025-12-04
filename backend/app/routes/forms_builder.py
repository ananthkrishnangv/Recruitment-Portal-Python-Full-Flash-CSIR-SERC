
from flask import Blueprint, request, jsonify
from app.models import FormDefinition
from app import db
from app.utils.auth import jwt_required

bp = Blueprint('forms_builder', __name__)

@bp.route('/', methods=['GET'])
@jwt_required(roles=['ADMIN','APPROVER','REVIEWER'])
def list_forms():
    items = [ { 'id': f.id, 'name': f.name, 'type': f.type, 'version': f.version } for f in FormDefinition.query.order_by(FormDefinition.type.asc(), FormDefinition.version.desc()).all() ]
    return jsonify(items)

@bp.route('/<int:id>', methods=['GET'])
@jwt_required(roles=['ADMIN','APPROVER','REVIEWER','APPLICANT'])
def get_form(id):
    f = FormDefinition.query.get_or_404(id)
    return jsonify({ 'id': f.id, 'name': f.name, 'type': f.type, 'version': f.version, 'steps': f.steps, 'requiredDocs': f.required_docs })

@bp.route('/', methods=['POST'])
@jwt_required(roles=['ADMIN'])
def create_form():
    data = request.json
    f = FormDefinition(name=data['name'], type=data['type'], version=data.get('version',1), steps=data.get('steps',{'steps':[]}), required_docs=data.get('requiredDocs',[]))
    db.session.add(f); db.session.commit(); return jsonify({ 'id': f.id })

@bp.route('/<int:id>', methods=['PUT'])
@jwt_required(roles=['ADMIN'])
def update_form(id):
    data = request.json
    f = FormDefinition.query.get_or_404(id)
    if 'name' in data: f.name = data['name']
    if 'type' in data: f.type = data['type']
    if 'steps' in data: f.steps = data['steps']
    if 'requiredDocs' in data: f.required_docs = data['requiredDocs']
    db.session.commit(); return jsonify({ 'ok': True })

@bp.route('/<int:id>', methods=['DELETE'])
@jwt_required(roles=['ADMIN'])
def delete_form(id):
    f = FormDefinition.query.get_or_404(id)
    db.session.delete(f); db.session.commit(); return jsonify({ 'ok': True })
