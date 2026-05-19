# Sistem Pengajuan Cuti Online

Aplikasi web manajemen cuti karyawan yang lengkap dengan fitur multi-role, authentication, dan dashboard analytics.

## Fitur Utama

- **Multi-Role System**: Staff, Lead (Supervisor), dan Manager dengan hak akses berbeda
- **Authentication**: JWT-based authentication dengan secure cookies
- **Leave Management**: Ajukan, approve, dan reject cuti dengan alur kerja yang jelas
- **Dashboard Analytics**: Statistik pengajuan cuti dengan visualisasi data
- **Responsive Design**: UI modern dengan Tailwind CSS dan tema warna merah

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL dengan Prisma ORM
- **Authentication**: JWT dengan jose library
- **State Management**: React Context + React Hook Form
- **Validation**: Zod

## Struktur Project

```
leave-management-system/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts           # Seed data script
├── src/
│   ├── app/
│   │   ├── (auth)/        # Authentication pages
│   │   ├── (dashboard)/   # Protected dashboard pages
│   │   └── api/           # API routes
│   ├── components/
│   │   ├── ui/            # Reusable UI components
│   │   ├── layout/        # Layout components
│   │   └── features/      # Feature-specific components
│   ├── lib/               # Utilities and helpers
│   ├── context/           # React Context providers
│   └── types/             # TypeScript definitions
├── package.json
└── .env                   # Environment variables
```

## Prerequisites

- Node.js 18+
- PostgreSQL (local atau cloud)
- npm atau yarn

## Instalasi

### 1. Clone atau Download Project

```bash
cd leave-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Copy file `.env.example` ke `.env` dan sesuaikan konfigurasi database:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/leave_management?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

### 4. Setup Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema ke database
npm run db:push

# Seed database dengan data contoh
npm run db:seed
```

### 5. Run Development Server

```bash
npm run dev
```

Buka http://localhost:3000 di browser.

## Akun Demo

Setelah seed, gunakan akun berikut untuk login:

| Role | Email | Password |
|------|-------|----------|
| Staff | john@company.com | password123 |
| Lead | sarah@company.com | password123 |
| Manager | michael@company.com | password123 |

## Fitur per Role

### Staff
- Ajukan cuti baru
- Lihat riwayat pengajuan cuti
- Lihat sisa kuota cuti

### Lead (Supervisor)
- Lihat semua pengajuan dari staff
- Approve atau reject pengajuan
- Tambahkan catatan pada persetujuan

### Manager
- Kelola semua pengajuan cuti organisasi
- Lihat semua user dan statistik mereka
- Dashboard analytics lengkap

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Leave Management
- `GET /api/leave` - Get all leave requests
- `POST /api/leave` - Create new leave request
- `GET /api/leave/:id` - Get single leave request
- `PATCH /api/leave/:id` - Update status (approve/reject)

## Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables untuk Production

Pastikan set variabel environment berikut:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secure JWT secret key
- `NODE_ENV` - set ke "production"

## Scripts

```bash
# Development
npm run dev              # Start dev server

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to DB
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio
npm run db:reset         # Reset database (dangerous!)

# Production
npm run build            # Build for production
npm start                # Start production server
```

## Customization

### Ubah Tema Warna

Edit `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    50: '#fef2f2',
    100: '#fee2e2',
    // ... sesuaikan
  }
}
```

### Ubah Kuota Cuti Default

Edit `prisma/seed.ts` untuk mengubah jumlah hari cuti default:

```typescript
totalQuota: 12  // ubah sesuai kebutuhan
```

## Troubleshooting

### Database Connection Error
Pastikan PostgreSQL running dan `DATABASE_URL` sudah benar.

### Prisma Client Error
Jalankan `npm run db:generate` untuk regenerate Prisma client.

### JWT Error
Pastikan `JWT_SECRET` di-set dengan benar dan konsisten antara environment.

## License

MIT License - Bebas digunakan untuk project apapun.

## Support

Untuk pertanyaan atau masalah, buat issue di repository ini.