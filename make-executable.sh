#!/bin/bash

# ========================================
# Make all scripts executable
# ========================================

echo "Setting executable permissions for all scripts..."

chmod +x setup-vps.sh
chmod +x deploy.sh
chmod +x quick-deploy.sh
chmod +x seed-production.sh
chmod +x backup-db.sh
chmod +x monitor.sh
chmod +x generate-secret.sh
chmod +x make-executable.sh

echo "✓ All scripts are now executable!"
echo ""
echo "Available scripts:"
echo "  - setup-vps.sh         : Setup VPS from scratch"
echo "  - deploy.sh            : Deploy updates (run on VPS)"
echo "  - quick-deploy.sh      : Upload & deploy from local"
echo "  - seed-production.sh   : Seed production database"
echo "  - backup-db.sh         : Backup database"
echo "  - monitor.sh           : Monitor application status"
echo "  - generate-secret.sh   : Generate NEXTAUTH_SECRET"
echo ""
