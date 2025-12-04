
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_mail import Mail
from flask_cors import CORS
import os

db = SQLAlchemy()
migrate = Migrate()
mail = Mail()


def create_app():
    app = Flask(__name__)
    app.config.from_object('app.config.Config')

    CORS(app, resources={r"/api/*": {"origins": os.environ.get('WEB_ORIGIN', '*')}})

    db.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)

    # Register blueprints
    from app.routes.auth import bp as auth_bp
    from app.routes.jobs import bp as jobs_bp
    from app.routes.applications import bp as applications_bp
    from app.routes.admin import bp as admin_bp
    from app.routes.labs import bp as labs_bp
    from app.routes.departments import bp as departments_bp
    from app.routes.forms_builder import bp as forms_bp
    from app.routes.profile import bp as profile_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(jobs_bp, url_prefix='/api/jobs')
    app.register_blueprint(applications_bp, url_prefix='/api/applications')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(labs_bp, url_prefix='/api/labs')
    app.register_blueprint(departments_bp, url_prefix='/api/departments')
    app.register_blueprint(forms_bp, url_prefix='/api/forms')
    app.register_blueprint(profile_bp, url_prefix='/api/me')

    return app
