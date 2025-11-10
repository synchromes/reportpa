# 🚀 Panduan Instalasi di VPS

Panduan lengkap instalasi aplikasi TVRI Report PA di VPS Ubuntu/Debian.

---

## 📋 Persyaratan

### Server Minimum:
- **OS**: Ubuntu 20.04/22.04 atau Debian 11/12
- **RAM**: 2GB (4GB recommended)
- **Storage**: 20GB
- **CPU**: 2 cores
- **Network**: Public IP dengan port 80 dan 443 terbuka

### Software yang akan diinstall otomatis:
- Node.js 20.x LTS
- MySQL 8.0
- Nginx (optional, untuk reverse proxy)
- PM2 (process manager)
- Puppeteer dependencies

---

## 🔧 Cara Instalasi

### 1. Persiapan VPS

Login ke VPS sebagai root:

```bash
ssh root@your-vps-ip
```

Update sistem:

```bash
apt update && apt upgrade -y
```

### 2. Upload Setup Script

Upload file `setup-vps.sh` ke VPS:

**Dari Local (Windows/Linux/Mac):**
```bash
scp setup-vps.sh root@your-vps-ip:/root/
```

**Atau download langsung di VPS:**
```bash
# Jika sudah ada di Git repository
wget https://github.com/your-repo/setup-vps.sh

# Atau copy manual dengan nano
nano setup-vps.sh
# Paste isi file, lalu Ctrl+X, Y, Enter
```

### 3. Jalankan Setup Script

Berikan permission execute:

```bash
chmod +x setup-vps.sh
```

Jalankan script:

```bash
sudo ./setup-vps.sh
```

Script akan menanyakan beberapa konfigurasi:

1. **MySQL Configuration:**
   - Root password
   - Database name (default: `report_pa`)
   - Database user (default: `report_user`)
   - Database password

2. **Application Configuration:**
   - Installation path (default: `/var/www/report-pa`)
   - Domain/URL (contoh: `https://report.tvri.go.id`)

3. **Optional Services:**
   - Install Nginx? (y/n)
   - Domain name (jika install Nginx)
   - Setup Firewall? (y/n)
   - Setup auto backup? (y/n)

**PENTING:** Simpan output `NEXTAUTH_SECRET` yang di-generate!

### 4. Upload Kode Aplikasi

Ada 2 cara untuk upload kode:

#### Cara 1: Menggunakan Git (Recommended)

```bash
cd /var/www/report-pa
git clone https://github.com/your-repo/nextjs-report-pa.git .
```

#### Cara 2: Upload Manual dengan rsync

**Dari komputer lokal:**

Edit file `quick-deploy.sh` terlebih dahulu:
```bash
nano quick-deploy.sh

# Edit baris berikut:
VPS_USER="root"
VPS_HOST="your-vps-ip"  # Ganti dengan IP VPS Anda
VPS_PATH="/var/www/report-pa"
```

Jalankan deploy:
```bash
chmod +x quick-deploy.sh
./quick-deploy.sh
```

### 5. Install Dependencies & Build

```bash
cd /var/www/report-pa

# Install dependencies
npm ci --production=false

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Build production
npm run build
```

### 6. Seed Data Awal

Jalankan script seed:

```bash
chmod +x seed-production.sh
./seed-production.sh
```

Pilih opsi 4 untuk seed semua data (Admin + Locations + Settings).

**Kredensial Admin Default:**
- NIP: `19990001`
- Password: `admin123`

⚠️ **SEGERA GANTI PASSWORD SETELAH LOGIN PERTAMA!**

### 7. Start Aplikasi dengan PM2

```bash
# Start aplikasi
pm2 start ecosystem.config.js

# Setup PM2 untuk auto-start saat server reboot
pm2 startup
pm2 save
```

Cek status:
```bash
pm2 status
pm2 logs report-pa
```

### 8. Setup SSL dengan Let's Encrypt (Jika menggunakan Nginx)

```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Generate SSL certificate
certbot --nginx -d your-domain.com

# Test auto-renewal
certbot renew --dry-run
```

### 9. Setup Cron untuk WhatsApp Auto Export

Edit crontab:

```bash
crontab -e
```

Tambahkan baris berikut (jalankan setiap jam):

```bash
0 * * * * curl -H "Authorization: Bearer YOUR_NEXTAUTH_SECRET" http://localhost:3000/api/whatsapp/auto-export >> /var/www/report-pa/logs/cron.log 2>&1
```

**Ganti `YOUR_NEXTAUTH_SECRET`** dengan secret yang di-generate saat setup!

---

## 🔍 Monitoring & Maintenance

### Monitor Aplikasi

Jalankan monitoring script:

```bash
cd /var/www/report-pa
chmod +x monitor.sh
./monitor.sh
```

Script ini akan menampilkan:
- Status PM2 application
- System resources (CPU, Memory, Disk)
- Recent logs
- Database connection status
- Quick actions menu

### View Logs

```bash
# PM2 logs (live)
pm2 logs report-pa

# Error logs
cat /var/www/report-pa/logs/error.log

# Access logs
cat /var/log/nginx/access.log
```

### Restart Aplikasi

```bash
pm2 restart report-pa
```

### Backup Database

Manual backup:

```bash
cd /var/www/report-pa
./backup-db.sh
```

Backup akan disimpan di `/var/www/report-pa/backups/`

Auto backup sudah disetup melalui cron (setiap hari jam 02:00).

---

## 🔄 Update/Deploy Kode Baru

### Cara 1: Menggunakan Git

```bash
cd /var/www/report-pa
./deploy.sh
```

Script `deploy.sh` akan:
1. Pull latest code
2. Install dependencies
3. Generate Prisma Client
4. Run migrations
5. Build production
6. Restart PM2

### Cara 2: Upload dari Local

**Dari komputer lokal:**

```bash
./quick-deploy.sh
```

Script akan otomatis upload dan deploy.

---

## 🐛 Troubleshooting

### Aplikasi tidak bisa diakses

1. Cek status PM2:
   ```bash
   pm2 status
   pm2 logs report-pa --lines 50
   ```

2. Cek Nginx (jika menggunakan):
   ```bash
   nginx -t
   systemctl status nginx
   ```

3. Cek firewall:
   ```bash
   ufw status
   ```

### Database connection error

1. Cek MySQL service:
   ```bash
   systemctl status mysql
   ```

2. Test koneksi database:
   ```bash
   mysql -u report_user -p report_pa
   ```

3. Cek DATABASE_URL di `.env`

### Out of Memory

1. Cek memory usage:
   ```bash
   free -m
   ```

2. Restart aplikasi:
   ```bash
   pm2 restart report-pa
   ```

3. Pertimbangkan upgrade RAM VPS jika sering terjadi.

### Puppeteer Error (Screenshot tidak bisa)

Install ulang dependencies:

```bash
apt install -y \
    libnss3 \
    libatk-bridge2.0-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libasound2
```

### Disk Full

1. Cek disk usage:
   ```bash
   df -h
   ```

2. Clear old logs:
   ```bash
   pm2 flush
   > /var/www/report-pa/logs/out.log
   > /var/www/report-pa/logs/error.log
   ```

3. Clear old backups:
   ```bash
   find /var/www/report-pa/backups -mtime +30 -delete
   ```

4. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

---

## 📊 Performance Optimization

### 1. Enable PM2 Cluster Mode

Sudah diaktifkan di `ecosystem.config.js`:

```javascript
instances: 'max',  // Gunakan semua CPU cores
exec_mode: 'cluster'
```

### 2. Nginx Caching

Sudah dikonfigurasi di Nginx config untuk cache static files.

### 3. Database Optimization

Tambahkan indexes jika diperlukan:

```bash
npx prisma studio
# Atau akses MySQL direct
mysql -u report_user -p report_pa
```

### 4. Monitor Resource Usage

Setup monitoring dengan PM2 Plus (optional):

```bash
pm2 install pm2-server-monit
```

---

## 🔒 Security Checklist

- [ ] Ganti password admin default
- [ ] Ganti NEXTAUTH_SECRET di production
- [ ] Setup SSL/HTTPS dengan Let's Encrypt
- [ ] Enable UFW firewall
- [ ] Disable root SSH login (optional tapi recommended)
- [ ] Setup fail2ban untuk protect dari brute force
- [ ] Regular backup database
- [ ] Update sistem dan packages secara berkala

---

## 📁 File Structure di VPS

```
/var/www/report-pa/
├── .env                    # Environment variables
├── .next/                  # Next.js build output
├── backups/                # Database backups
├── logs/                   # Application logs
├── node_modules/           # Dependencies
├── prisma/                 # Database schema & migrations
├── public/                 # Static files
│   └── uploads/            # User uploaded files
├── src/                    # Source code
├── deploy.sh               # Deploy script
├── backup-db.sh            # Backup script
├── monitor.sh              # Monitoring script
├── seed-production.sh      # Seed script
└── ecosystem.config.js     # PM2 configuration
```

---

## 📞 Support

Jika mengalami masalah, cek:

1. Application logs: `/var/www/report-pa/logs/error.log`
2. PM2 logs: `pm2 logs report-pa`
3. Nginx logs: `/var/log/nginx/error.log`
4. System logs: `journalctl -xe`

---

## 📝 Catatan Penting

- **NEXTAUTH_SECRET**: Simpan di tempat aman, jangan di-commit ke Git
- **Database Password**: Gunakan password yang kuat
- **Backup**: Pastikan auto backup berjalan dengan cek `/var/www/report-pa/backups/`
- **SSL Certificate**: Auto-renew setiap 90 hari via Certbot
- **Monitoring**: Jalankan `./monitor.sh` secara berkala untuk cek kesehatan sistem

---

## 🎉 Selesai!

Aplikasi sudah siap digunakan di production!

Akses aplikasi di: **https://your-domain.com**

Login dengan kredensial admin default dan segera ganti password!
