# Aktivasi Login Sosial (Google & GitHub)

Tombol "Google" dan "GitHub" di halaman masuk/daftar **sudah terpasang dan
terhubung** ke Supabase OAuth (`signInWithOAuth` → redirect
`/auth/callback`). Yang belum ada hanyalah **kredensial OAuth milik pemilik**
di dashboard Supabase — tanpa itu, Supabase menolak permintaan dan UI
menampilkan pesan error yang jujur.

Ikuti langkah berikut (±10 menit per provider, gratis):

## 1. Google

1. Buka [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   → buat proyek (mis. "Jepang dari Nol") → **OAuth consent screen**:
   tipe External, isi nama aplikasi & email dukungan.
2. **Credentials → Create Credentials → OAuth client ID** → tipe
   *Web application*.
3. **Authorized redirect URI** — isi persis callback Supabase proyek kita:
   `https://neottxekzwbnjvixibvc.supabase.co/auth/v1/callback`
4. Salin **Client ID** dan **Client Secret**.
5. Supabase Dashboard → **Authentication → Providers → Google** → aktifkan,
   tempel Client ID + Secret → Save.

## 2. GitHub

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Homepage URL: `https://jepangdarinol.pages.dev`
   Authorization callback URL:
   `https://neottxekzwbnjvixibvc.supabase.co/auth/v1/callback`
3. Salin **Client ID**, buat **Client Secret**.
4. Supabase Dashboard → **Authentication → Providers → GitHub** → aktifkan,
   tempel Client ID + Secret → Save.

## 3. Izinkan asal redirect aplikasi

Supabase Dashboard → **Authentication → URL Configuration**:

- Site URL: `https://jepangdarinol.pages.dev`
- Redirect URLs tambahkan:
  - `https://jepangdarinol.pages.dev/auth/callback`
  - `http://localhost:3000/auth/callback` (pengembangan lokal)

## 4. Uji

Buka halaman `/login` → klik "Google"/"GitHub" → selesaikan persetujuan di
penyedia → harus kembali ke dashboard siswa. Bila muncul pesan "provider is
not enabled", langkah provider di atas belum tersimpan/diaktifkan.

> Jangan pernah membagikan Client Secret di chat atau commit ke repo.
> Kredensial hanya dimasukkan di dashboard Supabase.

## Ingat Saya (sesi)

- Dicentang (bawaan): sesi persisten mengikuti masa berlaku token Supabase.
- Tidak dicentang: login menanam cookie penanda `jdn-session-only`
  (cookie sesi); middleware mencabut Max-Age/Expires cookie auth `sb-*`
  pada setiap respons sehingga sesi berakhir saat browser ditutup.
- Batas: fitur pemulihan sesi browser (mis. Chrome "Lanjutkan dari
  terakhir kali") dapat memulihkan cookie sesi — perilaku browser, di luar
  kendali aplikasi. Uji manual: masuk tanpa centang → tutup seluruh
  browser → buka lagi → harus diarahkan ke /login.
