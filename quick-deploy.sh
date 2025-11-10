#!/bin/bash

# ========================================
# Quick Deploy Script - Upload & Deploy
# ========================================
# Script untuk upload kode dari local ke VPS
# dan langsung deploy
# ========================================

set -e

# Konfigurasi - EDIT SESUAI KEBUTUHAN
VPS_USER="root"
VPS_HOST="your-vps-ip"
VPS_PATH="/var/www/report-pa"
LOCAL_PATH="."

# Warna untuk output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

echo "========================================="
echo "  Quick Deploy to VPS"
echo "========================================="
echo ""

# Cek apakah rsync terinstall
if ! command -v rsync &> /dev/null; then
    print_error "rsync belum terinstall. Install dengan: sudo apt install rsync"
    exit 1
fi

print_info "Mengupload kode ke VPS: $VPS_USER@$VPS_HOST:$VPS_PATH"
echo ""

# Rsync exclude files
rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude '.next' \
    --exclude '.git' \
    --exclude '.env' \
    --exclude '.env.local' \
    --exclude 'logs' \
    --exclude 'backups' \
    --exclude 'public/uploads' \
    --exclude '*.log' \
    --exclude '*.sh' \
    "$LOCAL_PATH/" "$VPS_USER@$VPS_HOST:$VPS_PATH/"

if [ $? -eq 0 ]; then
    print_success "Upload berhasil!"
else
    print_error "Upload gagal!"
    exit 1
fi

echo ""
print_info "Menjalankan deploy di VPS..."

# SSH ke VPS dan jalankan deploy
ssh "$VPS_USER@$VPS_HOST" "cd $VPS_PATH && ./deploy.sh"

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================="
    print_success "Deploy berhasil!"
    echo "========================================="
    echo ""
    print_info "Aplikasi bisa diakses di: https://your-domain.com"
else
    echo ""
    print_error "Deploy gagal!"
    exit 1
fi
