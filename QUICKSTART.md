# KreditMobil.Online Backend - Quick Start Guide

## 🚀 Setup Cepat (5 Menit)

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Buat database PostgreSQL:

```sql
CREATE DATABASE kreditmobil;
```

### 3. Configure Environment

Copy `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Edit `.env` dan isi minimal variabel berikut:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/kreditmobil"
JWT_SECRET="your-random-secret-key-minimum-32-characters"
JWT_REFRESH_SECRET="another-random-secret-key-different-from-above"
PORT=5000
NODE_ENV=development
```

### 4. Setup Prisma

Generate Prisma Client dan jalankan migrasi:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Jalankan Server

```bash
npm run dev
```

Server akan berjalan di `http://localhost:5000`

## ✅ Test API

Health check:

```bash
curl http://localhost:5000/health
```

Response:

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development"
}
```

## 📝 Quick Testing

### 1. Register User

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "BUYER"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Copy `token` dari response.

### 3. Get Profile

```bash
curl -X GET http://localhost:5000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🗄️ Database GUI

Untuk melihat database secara visual:

```bash
npx prisma studio
```

Buka browser ke `http://localhost:5555`

## 🔧 Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Format code
npm run format

# Lint code
npm run lint

# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# View database
npx prisma studio
```

## 📚 Next Steps

1. **Setup Google OAuth** (Optional)
   - Buat project di Google Cloud Console
   - Enable Google OAuth API
   - Tambahkan `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` ke `.env`

2. **Setup Blockchain** (Untuk fitur tokenisasi)
   - Daftar ke Infura/Alchemy untuk RPC URL
   - Buat wallet dan export private key
   - Tambahkan ke `.env`:
     ```env
     BLOCKCHAIN_RPC_URL="https://polygon-mainnet.infura.io/v3/YOUR_KEY"
     PRIVATE_KEY="your-wallet-private-key"
     ```

3. **Setup Payment Gateway** (Untuk transaksi)
   - Daftar ke Midtrans: https://midtrans.com
   - Dapatkan Server Key dan Client Key
   - Tambahkan ke `.env`

4. **Setup File Upload**
   - **Option A (Local)**: Buat folder `uploads/` (sudah otomatis)
   - **Option B (AWS S3)**: Daftar AWS dan tambahkan credentials ke `.env`

5. **Setup Notifications**
   - **Telegram Bot**: Chat @BotFather di Telegram, buat bot
   - Tambahkan `TELEGRAM_BOT_TOKEN` ke `.env`

## 🐛 Troubleshooting

### Error: "DATABASE_URL is required"

Pastikan `.env` file sudah dibuat dan `DATABASE_URL` sudah diisi.

### Error: "Database connection failed"

- Pastikan PostgreSQL sudah berjalan
- Cek username, password, dan database name di `DATABASE_URL`
- Test koneksi: `psql -h localhost -U your_user -d kreditmobil`

### Error: "JWT_SECRET is required"

Tambahkan `JWT_SECRET` ke `.env`. Generate random string:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Port 5000 sudah digunakan

Ubah `PORT` di `.env` ke port lain, misalnya `PORT=5001`

## 📖 Documentation

- **API Documentation**: `/api/v1` - List semua endpoints
- **Full README**: `README.md` - Dokumentasi lengkap
- **Prisma Schema**: `prisma/schema.prisma` - Database structure
- **Environment Variables**: `.env.example` - List semua config

## 🆘 Need Help?

- Email: support@kreditmobil.online
- Telegram: @kreditmobil_support
- Issues: GitHub Issues

## 🎉 You're Ready!

Backend API sudah siap digunakan. Sekarang Anda bisa:

1. Connect frontend ke backend
2. Test API endpoints dengan Postman/Insomnia
3. Deploy ke production server
4. Customize sesuai kebutuhan

Happy coding! 🚀
