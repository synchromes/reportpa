#!/bin/bash

# ========================================
# TVRI Report PA - VPS Setup Script
# ========================================
# Script untuk instalasi lengkap aplikasi di VPS
# Ubuntu 20.04/22.04 atau Debian 11/12
# ========================================

set -e  # Exit on error

echo "========================================="
echo "  TVRI Report PA - VPS Setup Script"
echo "========================================="
echo ""

# Warna untuk output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fungsi untuk print dengan warna
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Cek apakah running sebagai root
if [ "$EUID" -ne 0 ]; then
    print_error "Script ini harus dijalankan sebagai root (gunakan sudo)"
    exit 1
fi

echo "Step 1: Update sistem dan install dependencies..."
apt update
apt upgrade -y
apt install -y curl wget git build-essential

print_success "Sistem berhasil di-update"
echo ""

# ========================================
# Install Node.js 20.x LTS
# ========================================
echo "Step 2: Install Node.js 20.x LTS..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    print_info "Node.js sudah terinstall: $NODE_VERSION"
    read -p "Apakah ingin install ulang? (y/n): " REINSTALL_NODE
    if [ "$REINSTALL_NODE" = "y" ]; then
        curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
        apt install -y nodejs
    fi
else
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs
fi

NODE_VERSION=$(node -v)
NPM_VERSION=$(npm -v)
print_success "Node.js $NODE_VERSION dan npm $NPM_VERSION terinstall"
echo ""

# ========================================
# Install MySQL
# ========================================
echo "Step 3: Install MySQL Server..."
if command -v mysql &> /dev/null; then
    print_info "MySQL sudah terinstall"
    read -p "Apakah ingin install ulang? (y/n): " REINSTALL_MYSQL
    if [ "$REINSTALL_MYSQL" != "y" ]; then
        SKIP_MYSQL=true
    fi
fi

if [ "$SKIP_MYSQL" != true ]; then
    apt install -y mysql-server
    systemctl start mysql
    systemctl enable mysql
    print_success "MySQL berhasil terinstall"

    # Setup MySQL
    print_info "Silakan setup MySQL dengan perintah: mysql_secure_installation"
    read -p "Jalankan mysql_secure_installation sekarang? (y/n): " RUN_MYSQL_SECURE
    if [ "$RUN_MYSQL_SECURE" = "y" ]; then
        mysql_secure_installation
    fi
fi
echo ""

# ========================================
# Install PM2 untuk process manager
# ========================================
echo "Step 4: Install PM2..."
if command -v pm2 &> /dev/null; then
    print_info "PM2 sudah terinstall"
else
    npm install -g pm2
    print_success "PM2 berhasil terinstall"
fi
echo ""

# ========================================
# Setup Database
# ========================================
echo "Step 5: Setup Database..."
echo "Silakan masukkan informasi database:"
read -p "MySQL Root Password: " -s MYSQL_ROOT_PASSWORD
echo ""
read -p "Nama Database (default: report_pa): " DB_NAME
DB_NAME=${DB_NAME:-report_pa}
read -p "Database User (default: report_user): " DB_USER
DB_USER=${DB_USER:-report_user}
read -p "Database Password: " -s DB_PASSWORD
echo ""

# Create database and user
mysql -u root -p"$MYSQL_ROOT_PASSWORD" <<EOF
CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
EOF

if [ $? -eq 0 ]; then
    print_success "Database $DB_NAME berhasil dibuat"
else
    print_error "Gagal membuat database"
    exit 1
fi
echo ""

# ========================================
# Clone atau setup project directory
# ========================================
echo "Step 6: Setup project directory..."
read -p "Path instalasi aplikasi (default: /var/www/report-pa): " APP_DIR
APP_DIR=${APP_DIR:-/var/www/report-pa}

if [ -d "$APP_DIR" ]; then
    print_info "Directory $APP_DIR sudah ada"
    read -p "Apakah ingin hapus dan buat ulang? (y/n): " RECREATE_DIR
    if [ "$RECREATE_DIR" = "y" ]; then
        rm -rf "$APP_DIR"
        mkdir -p "$APP_DIR"
    fi
else
    mkdir -p "$APP_DIR"
fi

print_success "Project directory: $APP_DIR"
echo ""

# ========================================
# Generate secret keys
# ========================================
echo "Step 7: Generate secret keys..."
NEXTAUTH_SECRET=$(openssl rand -base64 32)
print_success "NEXTAUTH_SECRET berhasil di-generate"
echo ""

# ========================================
# Setup environment variables
# ========================================
echo "Step 8: Setup environment variables..."
read -p "Domain/URL aplikasi (contoh: https://report.tvri.go.id): " NEXTAUTH_URL

# Create .env file
cat > "$APP_DIR/.env" <<EOF
# Database
DATABASE_URL="mysql://$DB_USER:$DB_PASSWORD@localhost:3306/$DB_NAME"

# NextAuth
NEXTAUTH_URL="$NEXTAUTH_URL"
NEXTAUTH_SECRET="$NEXTAUTH_SECRET"

# WhatsApp Gateway (external API) - Isi setelah instalasi
WHATSAPP_API_URL="http://localhost/wa-gateway-4/api"
WHATSAPP_SESSION="default"
WHATSAPP_GROUP_ID=""

# App Config
NODE_ENV="production"
EOF

print_success ".env file berhasil dibuat di $APP_DIR/.env"
print_info "NEXTAUTH_SECRET: $NEXTAUTH_SECRET (SIMPAN INI!)"
echo ""

# ========================================
# Install dependencies Puppeteer
# ========================================
echo "Step 9: Install dependencies untuk Puppeteer (screenshot)..."
apt install -y \
    ca-certificates \
    fonts-liberation \
    libappindicator3-1 \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libc6 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libexpat1 \
    libfontconfig1 \
    libgbm1 \
    libgcc1 \
    libglib2.0-0 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libstdc++6 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxrandr2 \
    libxrender1 \
    libxss1 \
    libxtst6 \
    lsb-release \
    wget \
    xdg-utils

print_success "Dependencies Puppeteer berhasil terinstall"
echo ""

# ========================================
# Setup Nginx (optional)
# ========================================
echo "Step 10: Setup Nginx sebagai reverse proxy..."
read -p "Apakah ingin install dan setup Nginx? (y/n): " INSTALL_NGINX

if [ "$INSTALL_NGINX" = "y" ]; then
    apt install -y nginx

    read -p "Domain/subdomain (contoh: report.tvri.go.id): " DOMAIN

    # Create Nginx config
    cat > /etc/nginx/sites-available/report-pa <<EOF
server {
    listen 80;
    server_name $DOMAIN;

    # Redirect to HTTPS (uncomment setelah setup SSL)
    # return 301 https://\$server_name\$request_uri;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # Timeout settings untuk puppeteer
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }

    # Serve static files directly
    location /_next/static {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 60m;
        proxy_cache_bypass \$http_cache_control;
        add_header Cache-Control "public, max-age=3600, immutable";
    }

    location /uploads {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 60m;
        add_header Cache-Control "public, max-age=3600";
    }

    client_max_body_size 10M;
}
EOF

    # Enable site
    ln -sf /etc/nginx/sites-available/report-pa /etc/nginx/sites-enabled/

    # Test and reload nginx
    nginx -t
    if [ $? -eq 0 ]; then
        systemctl reload nginx
        systemctl enable nginx
        print_success "Nginx berhasil dikonfigurasi untuk domain: $DOMAIN"

        echo ""
        print_info "Untuk mengaktifkan HTTPS dengan Let's Encrypt:"
        echo "   sudo apt install certbot python3-certbot-nginx"
        echo "   sudo certbot --nginx -d $DOMAIN"
    else
        print_error "Konfigurasi Nginx error"
    fi
fi
echo ""

# ========================================
# Setup UFW Firewall (optional)
# ========================================
echo "Step 11: Setup Firewall..."
read -p "Apakah ingin setup UFW firewall? (y/n): " SETUP_FIREWALL

if [ "$SETUP_FIREWALL" = "y" ]; then
    ufw --force enable
    ufw allow ssh
    ufw allow 'Nginx Full'
    ufw allow 3000  # Port Next.js (optional, bisa dihapus jika pakai Nginx)
    print_success "Firewall berhasil dikonfigurasi"
fi
echo ""

# ========================================
# Create deploy script
# ========================================
echo "Step 12: Membuat script deploy..."
cat > "$APP_DIR/deploy.sh" <<'DEPLOY_SCRIPT'
#!/bin/bash

# ========================================
# Deploy Script untuk TVRI Report PA
# ========================================

set -e

APP_DIR="/var/www/report-pa"
APP_NAME="report-pa"

echo "========================================="
echo "  Deploy TVRI Report PA"
echo "========================================="

cd $APP_DIR

# Pull latest code (jika menggunakan git)
if [ -d ".git" ]; then
    echo "Pulling latest code..."
    git pull
fi

# Install dependencies
echo "Installing dependencies..."
npm ci --production=false

# Generate Prisma Client
echo "Generating Prisma Client..."
npx prisma generate

# Run database migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Build application
echo "Building application..."
npm run build

# Restart PM2
echo "Restarting application..."
pm2 restart $APP_NAME || pm2 start ecosystem.config.js

echo "========================================="
echo "  Deploy completed!"
echo "========================================="
DEPLOY_SCRIPT

chmod +x "$APP_DIR/deploy.sh"
print_success "Deploy script dibuat: $APP_DIR/deploy.sh"
echo ""

# ========================================
# Create PM2 ecosystem file
# ========================================
echo "Step 13: Membuat PM2 ecosystem config..."
cat > "$APP_DIR/ecosystem.config.js" <<EOF
module.exports = {
  apps: [{
    name: 'report-pa',
    script: 'node_modules/next/dist/bin/next',
    args: 'start',
    cwd: '$APP_DIR',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '$APP_DIR/logs/error.log',
    out_file: '$APP_DIR/logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    min_uptime: '10s',
    max_restarts: 10,
    restart_delay: 4000
  }]
};
EOF

mkdir -p "$APP_DIR/logs"
print_success "PM2 ecosystem config dibuat"
echo ""

# ========================================
# Create backup script
# ========================================
echo "Step 14: Membuat script backup database..."
cat > "$APP_DIR/backup-db.sh" <<EOF
#!/bin/bash

# Backup database
BACKUP_DIR="$APP_DIR/backups"
DATE=\$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="\$BACKUP_DIR/backup_\$DATE.sql"

mkdir -p \$BACKUP_DIR

mysqldump -u $DB_USER -p'$DB_PASSWORD' $DB_NAME > \$BACKUP_FILE

if [ \$? -eq 0 ]; then
    echo "✓ Backup berhasil: \$BACKUP_FILE"
    gzip \$BACKUP_FILE
    echo "✓ Compressed: \$BACKUP_FILE.gz"

    # Delete backups older than 7 days
    find \$BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
    echo "✓ Old backups deleted"
else
    echo "✗ Backup gagal"
    exit 1
fi
EOF

chmod +x "$APP_DIR/backup-db.sh"
print_success "Backup script dibuat: $APP_DIR/backup-db.sh"
echo ""

# ========================================
# Setup cron for auto backup
# ========================================
echo "Step 15: Setup cron untuk backup otomatis..."
read -p "Apakah ingin setup backup otomatis harian? (y/n): " SETUP_CRON

if [ "$SETUP_CRON" = "y" ]; then
    CRON_LINE="0 2 * * * $APP_DIR/backup-db.sh >> $APP_DIR/logs/backup.log 2>&1"
    (crontab -l 2>/dev/null | grep -v "backup-db.sh"; echo "$CRON_LINE") | crontab -
    print_success "Cron job dibuat: Backup otomatis setiap hari jam 02:00"
fi
echo ""

# ========================================
# Summary
# ========================================
echo "========================================="
echo "  SETUP SELESAI!"
echo "========================================="
echo ""
print_success "Instalasi VPS berhasil!"
echo ""
echo "Informasi Penting:"
echo "─────────────────────────────────────────"
echo "App Directory    : $APP_DIR"
echo "Database Name    : $DB_NAME"
echo "Database User    : $DB_USER"
echo "NEXTAUTH_SECRET  : $NEXTAUTH_SECRET"
echo "─────────────────────────────────────────"
echo ""
echo "Langkah Selanjutnya:"
echo "1. Upload kode aplikasi ke: $APP_DIR"
echo "   - Bisa dengan git clone atau scp"
echo ""
echo "2. Jalankan deploy script:"
echo "   cd $APP_DIR"
echo "   ./deploy.sh"
echo ""
echo "3. Setup PM2 startup:"
echo "   pm2 startup"
echo "   pm2 save"
echo ""
echo "4. Setup SSL dengan Let's Encrypt (jika menggunakan Nginx):"
echo "   sudo certbot --nginx -d your-domain.com"
echo ""
echo "5. Setup cron untuk auto-export WhatsApp:"
echo "   crontab -e"
echo "   Tambahkan:"
echo "   0 * * * * curl -H \"Authorization: Bearer $NEXTAUTH_SECRET\" http://localhost:3000/api/whatsapp/auto-export"
echo ""
echo "File penting:"
echo "  - .env file       : $APP_DIR/.env"
echo "  - Deploy script   : $APP_DIR/deploy.sh"
echo "  - Backup script   : $APP_DIR/backup-db.sh"
echo "  - PM2 config      : $APP_DIR/ecosystem.config.js"
echo ""
print_info "SIMPAN NEXTAUTH_SECRET di tempat yang aman!"
echo ""
