#!/bin/bash

# ========================================
# Generate NEXTAUTH_SECRET
# ========================================
# Script untuk generate random secret key
# untuk NEXTAUTH_SECRET
# ========================================

echo "========================================="
echo "  Generate NEXTAUTH_SECRET"
echo "========================================="
echo ""

# Check if openssl is available
if command -v openssl &> /dev/null; then
    SECRET=$(openssl rand -base64 32)
    echo "Generated NEXTAUTH_SECRET:"
    echo ""
    echo "  $SECRET"
    echo ""
    echo "Copy dan paste ke file .env:"
    echo "  NEXTAUTH_SECRET=\"$SECRET\""
    echo ""
    echo "⚠️  PENTING: Simpan secret ini di tempat yang aman!"
    echo "⚠️  Jangan commit ke Git!"
else
    echo "Error: openssl tidak ditemukan"
    echo ""
    echo "Install openssl terlebih dahulu:"
    echo "  Ubuntu/Debian: sudo apt install openssl"
    echo "  CentOS/RHEL: sudo yum install openssl"
    echo ""
    echo "Atau gunakan Node.js:"
    echo "  node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\""
fi
