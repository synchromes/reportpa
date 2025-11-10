# 📦 Deployment Guide

Panduan lengkap untuk deployment aplikasi TVRI Report PA.

---

## 📋 Daftar Script yang Tersedia

### 🚀 **Setup & Installation**

| Script | Platform | Deskripsi | Cara Pakai |
|--------|----------|-----------|------------|
| `setup-vps.sh` | Linux | Setup lengkap VPS dari nol | `sudo ./setup-vps.sh` |
| `generate-secret.sh` | Linux/Mac | Generate NEXTAUTH_SECRET | `./generate-secret.sh` |
| `generate-secret.bat` | Windows | Generate NEXTAUTH_SECRET | Double-click atau `generate-secret.bat` |

### 🔄 **Deployment**

| Script | Platform | Deskripsi | Cara Pakai |
|--------|----------|-----------|------------|
| `deploy.sh` | Linux (VPS) | Deploy update di VPS | `./deploy.sh` |
| `quick-deploy.sh` | Local | Upload & deploy dari local ke VPS | `./quick-deploy.sh` |

### 🌱 **Database**

| Script | Platform | Deskripsi | Cara Pakai |
|--------|----------|-----------|------------|
| `seed-production.sh` | Linux (VPS) | Seed data awal di production | `./seed-production.sh` |
| `backup-db.sh` | Linux (VPS) | Backup database manual | `./backup-db.sh` |

### 📊 **Monitoring & Maintenance**

| Script | Platform | Deskripsi | Cara Pakai |
|--------|----------|-----------|------------|
| `monitor.sh` | Linux (VPS) | Monitor status aplikasi & server | `./monitor.sh` |

---

## 🔧 Flow Instalasi Lengkap

### A. Setup VPS Baru (First Time)

```bash
# 1. Upload setup script ke VPS
scp setup-vps.sh root@vps-ip:/root/

# 2. SSH ke VPS
ssh root@vps-ip

# 3. Jalankan setup
chmod +x setup-vps.sh
sudo ./setup-vps.sh

# 4. Upload kode aplikasi (pilih salah satu):

## Opsi 1: Git Clone
cd /var/www/report-pa
git clone https://github.com/your-repo/nextjs-report-pa.git .

## Opsi 2: Upload dari local
# (Dari komputer local, edit quick-deploy.sh dulu)
./quick-deploy.sh

# 5. Install & Build di VPS
cd /var/www/report-pa
npm ci --production=false
npx prisma generate
npx prisma migrate deploy
npm run build

# 6. Seed data awal
chmod +x seed-production.sh
./seed-production.sh

# 7. Start dengan PM2
pm2 start ecosystem.config.js
pm2 startup
pm2 save

# 8. Setup SSL (jika pakai domain)
certbot --nginx -d your-domain.com
```

---

### B. Deploy Update Kode (Subsequent Updates)

#### Dari VPS Langsung (Git):

```bash
ssh root@vps-ip
cd /var/www/report-pa
./deploy.sh
```

#### Dari Local (Upload):

```bash
# Edit quick-deploy.sh terlebih dahulu
nano quick-deploy.sh

# Set:
VPS_USER="root"
VPS_HOST="your-vps-ip"

# Deploy
./quick-deploy.sh
```

---

## 🔑 Generate Secret Keys

### Di Linux/Mac:

```bash
chmod +x generate-secret.sh
./generate-secret.sh
```

### Di Windows:

```cmd
generate-secret.bat
```

Atau manual dengan Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy output dan masukkan ke `.env`:

```env
NEXTAUTH_SECRET="generated-secret-here"
```

---

## 📊 Monitoring Aplikasi

Jalankan monitoring dashboard:

```bash
cd /var/www/report-pa
./monitor.sh
```

Dashboard akan menampilkan:
- ✅ PM2 application status
- 💻 System resources (CPU, Memory, Disk)
- 📝 Recent logs
- 🗄️ Database connection & statistics
- ⚡ Quick actions menu

### Quick Actions:

1. **View live logs** - Lihat log real-time
2. **Restart application** - Restart PM2 process
3. **View full error log** - Baca semua error log
4. **Clear logs** - Hapus semua log
5. **Database backup** - Backup database sekarang

---

## 💾 Database Management

### Backup Manual:

```bash
cd /var/www/report-pa
./backup-db.sh
```

Backup akan disimpan di: `/var/www/report-pa/backups/backup_YYYYMMDD_HHMMSS.sql.gz`

### Auto Backup:

Auto backup sudah disetup via cron (setiap hari jam 02:00).

Cek cron jobs:

```bash
crontab -l
```

### Restore Backup:

```bash
# Extract backup
cd /var/www/report-pa/backups
gunzip backup_20250110_020000.sql.gz

# Restore ke database
mysql -u report_user -p report_pa < backup_20250110_020000.sql
```

---

## 🔄 Update Flow Diagram

```
┌─────────────────────────────────────────────────┐
│  1. Development (Local)                         │
│  - Edit code                                    │
│  - Test locally                                 │
│  - Commit to Git                                │
└─────────────────────┬───────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│  2. Deploy ke VPS                               │
│                                                 │
│  Opsi A: Git (Recommended)                      │
│  └─> ssh vps && cd app && ./deploy.sh          │
│                                                 │
│  Opsi B: Upload dari Local                      │
│  └─> ./quick-deploy.sh                          │
└─────────────────────┬───────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│  3. Deploy Script Actions                       │
│  - Git pull (jika pakai git)                    │
│  - npm ci                                       │
│  - npx prisma generate                          │
│  - npx prisma migrate deploy                    │
│  - npm run build                                │
│  - pm2 restart                                  │
└─────────────────────┬───────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────┐
│  4. Application Running                         │
│  - PM2 manages process                          │
│  - Nginx reverse proxy (if enabled)             │
│  - Auto backup (cron)                           │
│  - Monitoring available                         │
└─────────────────────────────────────────────────┘
```

---

## 🔒 Environment Variables Checklist

Pastikan semua environment variables sudah diset di `.env`:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/dbname"

# NextAuth
NEXTAUTH_URL="https://your-domain.com"          # ⚠️ Sesuaikan dengan domain
NEXTAUTH_SECRET="[generated-secret-32-chars]"   # ⚠️ Generate dengan script

# WhatsApp Gateway
WHATSAPP_API_URL="http://localhost/wa-gateway-4/api"
WHATSAPP_SESSION="default"
WHATSAPP_GROUP_ID=""  # Akan di-set via admin panel

# App Config
NODE_ENV="production"  # ⚠️ Harus "production" di VPS
```

---

## 🎯 Troubleshooting Common Issues

### 1. Script permission denied

```bash
chmod +x script-name.sh
```

### 2. PM2 not found after install

```bash
# Reload bash profile
source ~/.bashrc
# atau
source ~/.profile
```

### 3. Database connection failed

```bash
# Cek MySQL running
systemctl status mysql

# Test connection
mysql -u report_user -p report_pa

# Cek DATABASE_URL di .env
cat /var/www/report-pa/.env | grep DATABASE_URL
```

### 4. Puppeteer/Screenshot error

```bash
# Install dependencies
sudo apt install -y libnss3 libatk-bridge2.0-0 libx11-xcb1
```

### 5. Out of memory

```bash
# Restart PM2
pm2 restart report-pa

# Check memory
free -m

# Jika perlu, upgrade VPS RAM
```

### 6. Port 3000 already in use

```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>

# Atau restart PM2
pm2 delete all
pm2 start ecosystem.config.js
```

---

## 📝 Checklist Sebelum Go Live

- [ ] VPS setup selesai (`setup-vps.sh` berhasil)
- [ ] Kode aplikasi sudah di-upload
- [ ] Dependencies terinstall (`npm ci`)
- [ ] Database migrations jalan (`npx prisma migrate deploy`)
- [ ] Data awal sudah di-seed (`seed-production.sh`)
- [ ] NEXTAUTH_SECRET sudah di-generate dan diset
- [ ] Environment variables lengkap di `.env`
- [ ] Build production berhasil (`npm run build`)
- [ ] PM2 running (`pm2 status`)
- [ ] PM2 startup enabled (`pm2 startup && pm2 save`)
- [ ] Nginx configured (jika pakai reverse proxy)
- [ ] SSL certificate installed (`certbot`)
- [ ] Firewall configured (`ufw`)
- [ ] Auto backup enabled (cron)
- [ ] WhatsApp auto-export cron setup
- [ ] Password admin default sudah diganti
- [ ] Test login admin
- [ ] Test create report
- [ ] Test WhatsApp export
- [ ] Monitoring script tested (`./monitor.sh`)

---

## 🚨 Emergency Procedures

### Aplikasi Down/Crash:

```bash
# 1. Cek status
pm2 status

# 2. Cek logs
pm2 logs report-pa --lines 100

# 3. Restart
pm2 restart report-pa

# 4. Jika masih error, rebuild
cd /var/www/report-pa
npm run build
pm2 restart report-pa
```

### Database Corrupted:

```bash
# 1. Stop aplikasi
pm2 stop report-pa

# 2. Restore dari backup
cd /var/www/report-pa/backups
gunzip backup_latest.sql.gz
mysql -u report_user -p report_pa < backup_latest.sql

# 3. Start aplikasi
pm2 start report-pa
```

### Disk Full:

```bash
# 1. Cek disk usage
df -h

# 2. Clear logs
pm2 flush
> /var/www/report-pa/logs/out.log
> /var/www/report-pa/logs/error.log

# 3. Clear old backups
find /var/www/report-pa/backups -mtime +30 -delete

# 4. Clear npm cache
npm cache clean --force

# 5. Clear old uploads (hati-hati!)
find /var/www/report-pa/public/uploads -mtime +180 -delete
```

---

## 📞 Support & Maintenance

### Regular Maintenance (Mingguan):

```bash
# 1. Check monitoring
./monitor.sh

# 2. Check logs for errors
tail -n 100 /var/www/report-pa/logs/error.log

# 3. Verify backups
ls -lh /var/www/report-pa/backups/

# 4. System updates (monthly)
sudo apt update && sudo apt upgrade -y
```

### Log Files Location:

- Application logs: `/var/www/report-pa/logs/`
- PM2 logs: `~/.pm2/logs/`
- Nginx logs: `/var/log/nginx/`
- Cron logs: `/var/www/report-pa/logs/cron.log`
- Backup logs: `/var/www/report-pa/logs/backup.log`

---

## 🔗 Quick Links

- [VPS Installation Guide](./VPS-INSTALLATION.md) - Panduan lengkap instalasi VPS
- [README.md](./README.md) - Dokumentasi aplikasi
- [WHATSAPP-AUTO-EXPORT-SETUP.md](./WHATSAPP-AUTO-EXPORT-SETUP.md) - Setup WhatsApp auto export

---

**Happy Deploying! 🚀**
