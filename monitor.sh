#!/bin/bash

# ========================================
# Monitor Script
# ========================================
# Script untuk monitoring status aplikasi
# ========================================

APP_NAME="report-pa"
APP_DIR="/var/www/report-pa"

# Warna untuk output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

print_header() {
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

clear

print_header "TVRI Report PA - System Monitor"
echo ""

# ========================================
# 1. PM2 Status
# ========================================
print_header "1. PM2 Application Status"
echo ""
pm2 status $APP_NAME
echo ""

# ========================================
# 2. System Resources
# ========================================
print_header "2. System Resources"
echo ""

# CPU Usage
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
echo -e "CPU Usage    : ${YELLOW}${CPU_USAGE}%${NC}"

# Memory Usage
MEM_INFO=$(free -m | grep Mem)
MEM_TOTAL=$(echo $MEM_INFO | awk '{print $2}')
MEM_USED=$(echo $MEM_INFO | awk '{print $3}')
MEM_PERCENT=$(awk "BEGIN {printf \"%.1f\", ($MEM_USED/$MEM_TOTAL)*100}")
echo -e "Memory Usage : ${YELLOW}${MEM_USED}MB / ${MEM_TOTAL}MB (${MEM_PERCENT}%)${NC}"

# Disk Usage
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
DISK_INFO=$(df -h / | awk 'NR==2 {print $3 " / " $2}')
echo -e "Disk Usage   : ${YELLOW}${DISK_INFO} (${DISK_USAGE}%)${NC}"

echo ""

# ========================================
# 3. Application Logs (Last 10 lines)
# ========================================
print_header "3. Recent Application Logs"
echo ""

if [ -f "$APP_DIR/logs/out.log" ]; then
    echo "Last 10 lines from out.log:"
    echo "─────────────────────────────────────────"
    tail -n 10 "$APP_DIR/logs/out.log"
else
    print_info "No out.log found"
fi

echo ""

# ========================================
# 4. Error Logs (Last 5 lines)
# ========================================
if [ -f "$APP_DIR/logs/error.log" ] && [ -s "$APP_DIR/logs/error.log" ]; then
    print_header "4. Recent Errors"
    echo ""
    echo "Last 5 lines from error.log:"
    echo "─────────────────────────────────────────"
    tail -n 5 "$APP_DIR/logs/error.log"
    echo ""
else
    print_success "No errors found!"
    echo ""
fi

# ========================================
# 5. Database Connection
# ========================================
print_header "5. Database Connection"
echo ""

# Load .env file
if [ -f "$APP_DIR/.env" ]; then
    export $(cat "$APP_DIR/.env" | grep -v '^#' | xargs)

    # Extract DB info from DATABASE_URL
    DB_USER=$(echo $DATABASE_URL | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
    DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
    DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')

    # Test connection
    mysql -u $DB_USER -h $DB_HOST $DB_NAME -e "SELECT 1;" > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        print_success "Database connection OK"

        # Count records
        USER_COUNT=$(mysql -u $DB_USER -h $DB_HOST $DB_NAME -se "SELECT COUNT(*) FROM users;")
        LOCATION_COUNT=$(mysql -u $DB_USER -h $DB_HOST $DB_NAME -se "SELECT COUNT(*) FROM locations;")
        REPORT_COUNT=$(mysql -u $DB_USER -h $DB_HOST $DB_NAME -se "SELECT COUNT(*) FROM reports;")

        echo "  Users     : $USER_COUNT"
        echo "  Locations : $LOCATION_COUNT"
        echo "  Reports   : $REPORT_COUNT"
    else
        print_error "Database connection failed!"
    fi
else
    print_error ".env file not found!"
fi

echo ""

# ========================================
# 6. Nginx Status (if installed)
# ========================================
if command -v nginx &> /dev/null; then
    print_header "6. Nginx Status"
    echo ""

    systemctl is-active --quiet nginx
    if [ $? -eq 0 ]; then
        print_success "Nginx is running"
    else
        print_error "Nginx is not running"
    fi
    echo ""
fi

# ========================================
# 7. Disk Space Warning
# ========================================
if [ "$DISK_USAGE" -gt 80 ]; then
    echo ""
    print_error "WARNING: Disk usage is above 80%!"
    print_info "Consider cleaning up old backups or logs"
    echo ""
fi

# ========================================
# 8. Quick Actions Menu
# ========================================
print_header "Quick Actions"
echo ""
echo "1. View live logs (pm2 logs)"
echo "2. Restart application"
echo "3. View full error log"
echo "4. Clear logs"
echo "5. Database backup"
echo "6. Exit"
echo ""
read -p "Choose action (1-6): " ACTION

case $ACTION in
    1)
        pm2 logs $APP_NAME
        ;;
    2)
        pm2 restart $APP_NAME
        print_success "Application restarted"
        ;;
    3)
        if [ -f "$APP_DIR/logs/error.log" ]; then
            less "$APP_DIR/logs/error.log"
        else
            print_info "No error log found"
        fi
        ;;
    4)
        read -p "Are you sure you want to clear logs? (y/n): " CONFIRM
        if [ "$CONFIRM" = "y" ]; then
            pm2 flush
            > "$APP_DIR/logs/out.log"
            > "$APP_DIR/logs/error.log"
            print_success "Logs cleared"
        fi
        ;;
    5)
        if [ -f "$APP_DIR/backup-db.sh" ]; then
            $APP_DIR/backup-db.sh
        else
            print_error "Backup script not found"
        fi
        ;;
    6)
        echo "Goodbye!"
        exit 0
        ;;
    *)
        print_error "Invalid choice"
        ;;
esac
