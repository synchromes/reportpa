#!/bin/bash

# ========================================
# Seed Production Database
# ========================================
# Script untuk seed data awal di production
# (admin user, locations, settings)
# ========================================

set -e

APP_DIR="/var/www/report-pa"

echo "========================================="
echo "  Seed Production Database"
echo "========================================="
echo ""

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

# Pindah ke app directory
cd $APP_DIR

print_info "Pastikan Anda sudah menjalankan: npx prisma migrate deploy"
read -p "Sudah menjalankan migrate? (y/n): " MIGRATED

if [ "$MIGRATED" != "y" ]; then
    print_error "Jalankan migrate terlebih dahulu: npx prisma migrate deploy"
    exit 1
fi

echo ""
print_info "Seed data apa yang ingin dijalankan?"
echo "1. Admin user (default)"
echo "2. Lokasi transmisi"
echo "3. Settings (WhatsApp, report time)"
echo "4. Semua (Admin + Locations + Settings)"
echo ""
read -p "Pilihan (1-4): " SEED_CHOICE

case $SEED_CHOICE in
    1)
        print_info "Seed admin user..."
        npx tsx prisma/seed-admin.ts
        ;;
    2)
        print_info "Seed lokasi transmisi..."
        npx tsx prisma/seed-locations.ts
        ;;
    3)
        print_info "Seed settings..."
        npx tsx prisma/seed-settings.ts
        npx tsx prisma/seed-whatsapp-settings.ts
        ;;
    4)
        print_info "Seed semua data..."
        npx tsx prisma/seed-admin.ts
        npx tsx prisma/seed-locations.ts
        npx tsx prisma/seed-settings.ts
        npx tsx prisma/seed-whatsapp-settings.ts
        ;;
    *)
        print_error "Pilihan tidak valid"
        exit 1
        ;;
esac

if [ $? -eq 0 ]; then
    echo ""
    print_success "Seed berhasil!"
    echo ""
    echo "Kredensial Login Admin:"
    echo "─────────────────────────"
    echo "NIP      : 19990001"
    echo "Password : admin123"
    echo "─────────────────────────"
    print_info "SEGERA GANTI PASSWORD SETELAH LOGIN PERTAMA!"
else
    print_error "Seed gagal!"
    exit 1
fi

echo ""
print_info "Seed data pegawai (opsional):"
echo "Jika ingin import data pegawai dari PDF, upload file dan jalankan:"
echo "  npx tsx prisma/seed-employees.ts"
echo ""
