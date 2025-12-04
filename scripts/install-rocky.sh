
#!/usr/bin/env bash
set -euo pipefail

APP_HOME=${APP_HOME:-/opt/serc}
BACKEND_DIR=${BACKEND_DIR:-$APP_HOME/backend}
FRONTEND_DIR=${FRONTEND_DIR:-$APP_HOME/frontend}
DOMAIN=${DOMAIN:-}
DB_NAME=${DB_NAME:-serc_recruit}
DB_USER=${DB_USER:-serc_user}
DB_PASS=${DB_PASS:-ChangeThisDBPass!}
JWT_SECRET=${JWT_SECRET:-ChangeThisJWTSecret!}
WEB_ORIGIN=${WEB_ORIGIN:-http://localhost}

sudo dnf -y update
sudo dnf install -y epel-release
sudo dnf install -y python3 python3-pip python3-virtualenv gcc gcc-c++ make nginx tesseract tesseract-langpack-eng
sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
sudo dnf -qy module disable postgresql
sudo dnf install -y postgresql15 postgresql15-server
sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
sudo systemctl enable --now postgresql-15

sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" || true
sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';" || true
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" || true

curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo dnf install -y nodejs

sudo curl -fsSL https://dl.min.io/server/minio/release/linux-amd64/minio -o /usr/local/bin/minio
sudo chmod +x /usr/local/bin/minio
sudo useradd -r -m -d /var/lib/minio minio || true
sudo chown -R minio:minio /var/lib/minio
cat <<EOF | sudo tee /etc/systemd/system/minio.service
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
User=minio
ExecStart=/usr/local/bin/minio server /var/lib/minio --console-address ":9001"
Environment="MINIO_ROOT_USER=minioadmin"
Environment="MINIO_ROOT_PASSWORD=minioadmin"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now minio

sudo mkdir -p $APP_HOME
sudo cp -r ../backend $APP_HOME/
sudo cp -r ../frontend $APP_HOME/
sudo chown -R root:root $APP_HOME

cd $BACKEND_DIR
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cat <<EOF | sudo tee /etc/csir-serc.env
SECRET_KEY=$JWT_SECRET
DATABASE_URL=postgresql://$DB_USER:$DB_PASS@localhost:5432/$DB_NAME
JWT_SECRET=$JWT_SECRET
WEB_ORIGIN=$WEB_ORIGIN
S3_ENDPOINT=http://127.0.0.1:9000
S3_REGION=us-east-1
S3_KEY=minioadmin
S3_SECRET=minioadmin
S3_BUCKET=uploads
S3_PUBLIC_URL=http://127.0.0.1:9000/uploads
SMTP_HOST=localhost
SMTP_PORT=25
SMTP_FROM=CSIR-SERC Recruitment <no-reply@serc.res.in>
EOF

export $(grep -v '^#' /etc/csir-serc.env | xargs -d '
')
flask --app wsgi db upgrade || flask --app wsgi db init || true
python manage.py create_db || true

cd $FRONTEND_DIR
npm install
npm run build
sudo mkdir -p /var/www/serc
sudo cp -r dist/* /var/www/serc/

cat <<EOF | sudo tee /etc/systemd/system/csir-serc-backend.service
[Unit]
Description=CSIR-SERC Flask (Gunicorn)
After=network.target postgresql-15.service minio.service

[Service]
EnvironmentFile=/etc/csir-serc.env
WorkingDirectory=$BACKEND_DIR
ExecStart=$BACKEND_DIR/venv/bin/gunicorn --workers 3 --bind 127.0.0.1:5000 wsgi:app
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now csir-serc-backend

cat <<EOF | sudo tee /etc/nginx/conf.d/serc.conf
server {
  listen 80;
  ${DOMAIN:+server_name $DOMAIN;}

  root /var/www/serc;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:5000/api/;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
  }

  location / {
    try_files \$uri /index.html;
  }
}
EOF

sudo nginx -t
sudo systemctl restart nginx

sudo systemctl enable --now firewalld || true
sudo firewall-cmd --add-service=http --permanent || true
sudo firewall-cmd --add-service=https --permanent || true
sudo firewall-cmd --reload || true

echo "Installation complete. Visit http://$(hostname -I | awk '{print $1}')/"
