# Sistem Pelaporan Temperature PA - Next.js

Migrasi aplikasi PHP Report PA ke Next.js 14 dengan Shadcn UI, Prisma ORM, dan NextAuth.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **UI Library**: Shadcn UI + Tailwind CSS
- **Database**: MySQL with Prisma ORM
- **Authentication**: NextAuth.js (Credential Provider)
- **State Management**: React Query + Context
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Tables**: TanStack Table
- **Export**: ExcelJS (Excel) + jsPDF (PDF)

## 📁 Project Structure

```
nextjs-report-pa/
├── prisma/
│   └── schema.prisma          # Database schema (Prisma ORM)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/         # Login page
│   │   ├── admin/
│   │   │   └── dashboard/     # Admin dashboard
│   │   ├── petugas/           # Petugas pages (TODO)
│   │   ├── api/
│   │   │   └── auth/          # NextAuth API routes
│   │   ├── globals.css        # Global styles + Glass morphism
│   │   ├── layout.tsx         # Root layout
│   │   ├── providers.tsx      # React Query & NextAuth providers
│   │   └── page.tsx           # Home (redirect)
│   ├── components/
│   │   ├── ui/                # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── label.tsx
│   │   ├── admin/             # Admin components (TODO)
│   │   ├── petugas/           # Petugas components (TODO)
│   │   └── shared/            # Shared components (TODO)
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── auth.ts            # NextAuth configuration
│   │   └── utils.ts           # Utility functions
│   └── types/
│       └── next-auth.d.ts     # NextAuth type definitions
├── middleware.ts              # Route protection middleware
├── .env                       # Environment variables
└── package.json
```

## 🔧 Setup & Installation

### 1. Install Dependencies

```bash
cd D:\laragon\www\nextjs-report-pa
npm install
```

### 2. Setup Database

Pastikan MySQL sudah running dan database `report_pa` sudah ada (dari aplikasi PHP lama).

**Update .env file:**
```env
DATABASE_URL="mysql://root:@localhost:3306/report_pa"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="ganti-dengan-secret-yang-aman"
```

**Generate Prisma Client:**
```bash
npm run prisma:generate
```

**Push Schema ke Database (jika database masih kosong):**
```bash
npm run prisma:push
```

**Atau gunakan database existing dari PHP:**
Database sudah ada dengan data dari aplikasi PHP lama, tinggal connect saja.

### 3. Run Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di: **http://localhost:3000**

## 🔐 Login Credentials

**Admin:**
- NIP: `000000`
- Password: `admin123`

**Petugas:**
Buat melalui panel admin atau gunakan data existing dari database.

## ✅ What's Done

- [x] Next.js 14 project setup dengan TypeScript
- [x] Tailwind CSS + Shadcn UI configuration
- [x] Prisma ORM setup dengan schema lengkap
- [x] NextAuth.js authentication (Credential Provider)
- [x] Middleware untuk protected routes (admin/petugas)
- [x] Login page dengan glass morphism UI
- [x] Admin layout & basic dashboard
- [x] React Query setup untuk data fetching
- [x] Base UI components (Button, Card, Input, Label)

## 📝 TODO - Next Steps

### Phase 1: Core Features
- [ ] Admin Dashboard dengan real data (stats, charts)
- [ ] Admin Users Management (CRUD)
- [ ] Admin Locations Management (CRUD)
- [ ] Admin Reports page (list, filter, detail)
- [ ] Admin Activities log

### Phase 2: Petugas Features
- [ ] Petugas Dashboard
- [ ] Petugas Create Report form
- [ ] Petugas My Reports
- [ ] Petugas Report Detail

### Phase 3: API Routes
- [ ] `/api/users` - CRUD users
- [ ] `/api/locations` - CRUD locations
- [ ] `/api/reports` - CRUD reports
- [ ] `/api/activities` - Get activities
- [ ] `/api/upload` - File upload

### Phase 4: Advanced Features
- [ ] Export to Excel (ExcelJS)
- [ ] Export to PDF (jsPDF)
- [ ] WhatsApp integration (call external API)
- [ ] Image upload & preview
- [ ] Data tables dengan sorting, pagination, filtering
- [ ] Charts dengan Recharts

### Phase 5: Polish
- [ ] Responsive design optimization
- [ ] Dark mode support
- [ ] Loading states & error handling
- [ ] Form validation dengan Zod
- [ ] SEO optimization

## 🎨 Design System

### Colors (Tailwind)
- **Primary**: Blue (`#667eea`)
- **Secondary**: Purple (`#764ba2`)
- **Accent**: Pink for highlights
- **Glass Effect**: `backdrop-blur-xl bg-white/10 border-white/20`

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: Bold, White
- **Body**: Regular, White/80

### Components
Semua menggunakan Shadcn UI dengan customization untuk glass morphism effect.

## 📊 Database Schema

Database schema sudah di-generate dari aplikasi PHP existing:

- **locations** - Satuan transmisi
- **users** - Admin & Petugas
- **reports** - Laporan temperature PA
- **activity_logs** - Activity tracking
- **settings** - App settings

## 🔗 API Integration

### WhatsApp Gateway
External API untuk WhatsApp notifikasi:

```typescript
// .env
WHATSAPP_GATEWAY_URL="http://localhost/wa-gateway-4/api"
WHATSAPP_GATEWAY_TOKEN="your-token"

// Usage
const response = await fetch(`${process.env.WHATSAPP_GATEWAY_URL}/send`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.WHATSAPP_GATEWAY_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    phone: '628123456789',
    message: 'Laporan baru telah dibuat',
  }),
});
```

## 🚦 Available Scripts

```bash
# Development
npm run dev              # Run dev server (port 3000)

# Production
npm run build            # Build for production
npm start                # Start production server

# Database
npm run prisma:generate  # Generate Prisma Client
npm run prisma:push      # Push schema to DB
npm run prisma:studio    # Open Prisma Studio (DB GUI)

# Code Quality
npm run lint             # Run ESLint
```

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔒 Security Features

- ✅ Password hashing dengan bcryptjs
- ✅ JWT-based session dengan NextAuth
- ✅ Protected routes dengan middleware
- ✅ SQL injection protection (Prisma ORM)
- ✅ XSS protection (React)
- ✅ CSRF protection (NextAuth)
- ✅ Environment variables untuk secrets

## 📈 Performance Optimization

- Server-side rendering (SSR)
- Static generation (SSG) untuk public pages
- Image optimization (Next.js Image)
- Code splitting otomatis
- React Query caching
- Lazy loading components

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check MySQL is running
# Update DATABASE_URL in .env
# Test connection: npm run prisma:studio
```

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Type Errors
```bash
# Regenerate Prisma types
npm run prisma:generate
```

## 📞 Support & Contact

Untuk bantuan development, hubungi team developer.

## 📄 License

Internal use untuk satuan transmisi.

---

**Status**: 🚧 In Development - Phase 1 Complete

**Last Updated**: 2025-10-10
