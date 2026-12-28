const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Fungsi untuk menghasilkan string acak yang aman
const generateSecret = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Konfigurasi Nilai
const config = {
  JWT_SECRET: generateSecret(32),           // 32 bytes = 64 karakter hex
  JWT_EXPIRES_IN: '15m',                    // Akses token pendek (15 menit)
  REFRESH_TOKEN_SECRET: generateSecret(32), // Secret berbeda untuk refresh
  REFRESH_TOKEN_EXPIRES_IN: '30d',          // Refresh token lebih panjang (30 hari)
  PORT: 5000                                // Contoh variabel tambahan
};

// Format output agar siap copy-paste ke file .env
let envContent = '';
for (const [key, value] of Object.entries(config)) {
  envContent += `${key}=${value}\n`;
}

// Tampilan di Console
console.log('✅ Berikut adalah nilai variabel lingkungan Anda:\n');
console.log('--------------------------------------------------');
console.log(envContent);
console.log('--------------------------------------------------\n');

// Opsional: Otomatis simpan ke file .env (Hati-hati, ini akan menimpa file .env yang ada!)
// Uncomment kode di bawah ini jika ingin otomatis membuat file .env
/*
const envPath = path.resolve(__dirname, '.env');

if (fs.existsSync(envPath)) {
  console.log('⚠️  Peringatan: File .env sudah ada!');
  console.log('   Script tidak menimpa file secara otomatis untuk keamanan.');
  console.log('   Silakan copy manual dari output di atas.\n');
} else {
  fs.writeFileSync(envPath, envContent);
  console.log('🚀 File .env berhasil dibuat!\n');
}
*/