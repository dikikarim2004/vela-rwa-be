# 📁 Sistem Upload File - VPS Local Storage

## 📋 Ringkasan

Backend kreditmobil.online menggunakan **VPS local storage (Contabo)** untuk menyimpan semua file upload seperti:
- ✅ Foto kendaraan mobil
- ✅ Dokumen KTP untuk BI Checking
- ✅ Foto profil pengguna

**CATATAN PENTING:**
- AWS S3 belum digunakan (disimpan untuk future use)
- NFT Token image akan menggunakan IPFS (belum diimplementasi - smart contract belum dibuat)
- Blockchain integration untuk tokenisasi masih dalam tahap persiapan

---

## 🗂️ Struktur Folder Upload

```
backend/
└── uploads/
    ├── cars/          # Foto mobil dari showroom
    ├── documents/     # Dokumen KTP, STNK, dll
    ├── profiles/      # Foto profil user
    └── temp/          # File temporary (akan dihapus otomatis)
```

Folder-folder ini akan dibuat otomatis saat server pertama kali dijalankan.

---

## ⚙️ Konfigurasi

### Environment Variables (.env)

```env
# SAAT INI: Menggunakan VPS Local Storage (Contabo)
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB

# AWS S3 (UNTUK FUTURE USE - belum digunakan)
# AWS_ACCESS_KEY_ID=your-aws-access-key
# AWS_SECRET_ACCESS_KEY=your-aws-secret-key
# AWS_REGION=ap-southeast-1
# AWS_S3_BUCKET=kreditmobil-uploads
```

### Config Object (src/config/index.ts)

```typescript
upload: {
  maxFileSize: 10485760,           // 10MB
  uploadDir: './uploads',
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  allowedDocTypes: ['application/pdf', 'image/jpeg', 'image/png'],
}
```

---

## 🔌 API Endpoints untuk Upload

### 1. Upload Foto Mobil (Multiple)

**Endpoint:** `POST /api/v1/cars/:id/images`  
**Access:** Private (Showroom owner)  
**Content-Type:** `multipart/form-data`

**Request Body:**
```
images: File[] (max 10 files, max 10MB each)
```

**Response:**
```json
{
  "success": true,
  "message": "3 image(s) uploaded successfully",
  "data": {
    "car": {
      "id": "...",
      "images": [
        "/uploads/cars/car-1708235467890-123456789.jpg",
        "/uploads/cars/car-1708235467891-987654321.jpg",
        "/uploads/cars/car-1708235467892-456789123.jpg"
      ]
    }
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/v1/cars/CAR_ID/images \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "images=@/path/to/photo1.jpg" \
  -F "images=@/path/to/photo2.jpg" \
  -F "images=@/path/to/photo3.jpg"
```

### 2. Upload Dokumen KTP

**Endpoint:** `POST /api/v1/bi-checkings/:id/upload-ktp`  
**Access:** Private (Buyer owner)  
**Content-Type:** `multipart/form-data`

**Request Body:**
```
document: File (max 10MB, PDF or Image)
```

**Response:**
```json
{
  "success": true,
  "message": "KTP document uploaded successfully",
  "data": {
    "biChecking": {
      "id": "...",
      "ktpImageUrl": "/uploads/documents/doc-1708235467890-123456789.pdf"
    }
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/v1/bi-checkings/BI_ID/upload-ktp \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "document=@/path/to/ktp.pdf"
```

### 3. Upload Foto Profil

**Endpoint:** `POST /api/v1/users/upload-photo`  
**Access:** Private (All users)  
**Content-Type:** `multipart/form-data`

**Request Body:**
```
photo: File (max 10MB, Image only)
```

**Response:**
```json
{
  "success": true,
  "message": "Profile photo uploaded successfully",
  "data": {
    "user": {
      "id": "...",
      "photoUrl": "/uploads/profiles/profile-1708235467890-123456789.jpg"
    }
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/v1/users/upload-photo \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "photo=@/path/to/avatar.jpg"
```

---

## 🔒 Validasi & Keamanan

### Validasi File

1. **Size Limit:** 10MB per file
2. **Image Types:** JPEG, PNG, JPG, WEBP
3. **Document Types:** PDF, JPEG, PNG
4. **Max Files:** 10 files untuk upload mobil

### File Naming Convention

Files disimpan dengan format:
```
{type}-{timestamp}-{random}.{ext}

Contoh:
- car-1708235467890-123456789.jpg
- doc-1708235467890-987654321.pdf
- profile-1708235467890-456789123.png
```

### Authorization

- ✅ Hanya showroom owner yang bisa upload foto mobilnya
- ✅ Hanya buyer owner yang bisa upload KTP untuk BI checking-nya
- ✅ Semua user bisa upload foto profil sendiri

---

## 🛠️ Implementasi di Frontend

### React/TypeScript Example (Upload Foto Mobil)

```typescript
const uploadCarImages = async (carId: string, files: FileList) => {
  const formData = new FormData();
  
  // Append multiple files
  Array.from(files).forEach(file => {
    formData.append('images', file);
  });
  
  const response = await fetch(`/api/v1/cars/${carId}/images`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  
  const data = await response.json();
  return data;
};

// Usage in component
const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (!files) return;
  
  try {
    const result = await uploadCarImages(carId, files);
    toast.success(result.message);
  } catch (error) {
    toast.error('Upload failed');
  }
};
```

### React Hook Form Example (Upload KTP)

```typescript
import { useForm } from 'react-hook-form';

const KTPUploadForm = () => {
  const { register, handleSubmit } = useForm();
  
  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append('document', data.document[0]);
    
    const response = await fetch(`/api/v1/bi-checkings/${biCheckingId}/upload-ktp`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    
    const result = await response.json();
    console.log(result);
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input
        type="file"
        accept=".pdf, image/*"
        {...register('document', { required: true })}
      />
      <button type="submit">Upload KTP</button>
    </form>
  );
};
```

---

## 🔗 Static File Serving

File yang sudah diupload dapat diakses melalui URL:

```
http://localhost:5000/uploads/{type}/{filename}

Contoh:
http://localhost:5000/uploads/cars/car-1708235467890-123456789.jpg
http://localhost:5000/uploads/documents/doc-1708235467890-987654321.pdf
http://localhost:5000/uploads/profiles/profile-1708235467890-456789123.png
```

Di production (VPS Contabo), ganti `localhost:5000` dengan domain server.

---

## 🚀 Deployment ke VPS Contabo

### 1. Setup Folder Permissions

```bash
# SSH ke VPS Contabo
ssh user@your-vps-ip

# Masuk ke folder backend
cd /path/to/kreditmobil.online/backend

# Buat folder uploads dengan permission
mkdir -p uploads/{cars,documents,profiles,temp}
chmod -R 755 uploads
chown -R www-data:www-data uploads  # Sesuaikan dengan user web server
```

### 2. Nginx Configuration (Optional - untuk serve static files)

Jika menggunakan Nginx, bisa setup static file serving:

```nginx
server {
  listen 80;
  server_name api.kreditmobil.online;

  # API requests
  location /api {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }

  # Static files (uploads)
  location /uploads {
    alias /path/to/kreditmobil.online/backend/uploads;
    expires 30d;
    add_header Cache-Control "public, immutable";
  }
}
```

### 3. Backup Strategy

Untuk production, setup backup otomatis folder uploads:

```bash
# Cron job untuk backup harian
0 2 * * * tar -czf /backup/uploads-$(date +\%Y\%m\%d).tar.gz /path/to/backend/uploads
```

---

## 🔮 Roadmap Future Features

### AWS S3 Integration (Future)

Ketika traffic meningkat, bisa migrasi ke AWS S3:
- Uncomment AWS config di `.env`
- Update middleware untuk menggunakan AWS SDK
- Migrasi existing files ke S3

### IPFS untuk NFT (Future)

Ketika smart contract NFT sudah dibuat:
- NFT metadata akan disimpan di IPFS (Filebase)
- Token image akan di-pin ke IPFS
- Config sudah siap di `.env`:
  ```env
  IPFS_RPC_API_KEY="..."
  IPFS_RPC_API_ENDPOINT="https://rpc.filebase.io"
  IPFS_S3_API_ENDPOINT="https://s3.filebase.com"
  ```

---

## 🆘 Troubleshooting

### Error: "ENOENT: no such file or directory"

**Solusi:** Folder uploads belum dibuat. Restart server untuk auto-create folder.

### Error: "File too large"

**Solusi:** File melebihi 10MB limit. Kompres atau resize image terlebih dahulu.

### Error: "Invalid file type"

**Solusi:** Pastikan upload file dengan format yang diizinkan (JPEG, PNG, PDF).

### Error: "Permission denied"

**Solusi:** Set permission folder uploads:
```bash
chmod -R 755 uploads
```

---

## 📝 Summary

✅ **Upload foto mobil** → VPS local storage (`./uploads/cars/`)  
✅ **Upload KTP** → VPS local storage (`./uploads/documents/`)  
✅ **Upload profile photo** → VPS local storage (`./uploads/profiles/`)  
⏳ **NFT image** → IPFS (belum diimplementasi, smart contract belum dibuat)  
⏳ **AWS S3** → Untuk future scalability  

**Fokus saat ini:**
1. ✅ Google OAuth credential
2. ✅ Registrasi showroom
3. ✅ Stock/assets kendaraan mobil
4. ✅ Upload foto mobil ke VPS

---

**Last Updated:** February 18, 2026  
**Version:** 1.0
