# Panduan Aktivasi Bot Telegram (Multi-Penerima + Panel Admin)

Demi keamanan (repo GitHub Pages bersifat publik), **Bot Token Telegram & daftar Chat ID tidak disimpan di GitHub**, melainkan di tabel Supabase `public.telegram_settings` (RLS tertutup) dan diatur langsung lewat **Dashboard Admin (`athafareen706`)**.

## 1. Buat Tabel `telegram_settings` di Supabase
Buka **Supabase Dashboard → SQL Editor**, jalankan isi file:
- `supabase/schema-telegram.sql`

## 2. Set Secret Admin & Deploy Edge Function
```bash
supabase secrets set TELEGRAM_ADMIN_SECRET="pin_admin_rahasia"
supabase secrets set TELEGRAM_RECAP_SECRET="pin_admin_rahasia"
supabase functions deploy telegram-notify --no-verify-jwt
```

## 3. Atur Bot Token & Banyak Penerima dari Dashboard Admin
1. Login sebagai `athafareen706` di aplikasi web.
2. Buka panel **🤖 Pengaturan Bot Telegram (Multi-Penerima)**:
   - Masukkan **PIN / Secret Admin** (sama dengan `TELEGRAM_ADMIN_SECRET`)
   - Masukkan **Bot Token** dari `@BotFather`
   - Masukkan **Daftar Chat ID Penerima** (bisa banyak akun pribadi & grup, pisahkan koma atau baris baru)
   - Atur **Zona Waktu** (`WITA` / `WIB` / `WIT`) dan **Jam Rekap** (`22:00`)
   - Aktifkan switch **Aktifkan Notifikasi Telegram**
   - Klik **💾 Simpan Pengaturan**, lalu coba **📨 Kirim Pesan Tes**

### Opsional: Agar Banyak Pengguna Bisa Dapat Chat ID Sendiri via `/start`
Daftarkan webhook bot ke Edge Function:
```text
https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://tmfqzvdxldjuktuorqfn.supabase.co/functions/v1/telegram-notify
```
Setiap orang yang mengirim `/start` ke bot akan langsung dibalas **Chat ID** mereka untuk didaftarkan admin di panel.

## 4. Aktifkan Rekap Harian Otomatis Pukul 22:00
Di repo GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
- `TELEGRAM_NOTIFY_URL` = `https://tmfqzvdxldjuktuorqfn.supabase.co/functions/v1/telegram-notify`
- `TELEGRAM_RECAP_SECRET` = nilai yang sama dengan `TELEGRAM_RECAP_SECRET` di Supabase

Workflow `.github/workflows/telegram-daily-recap.yml` akan otomatis berjalan pukul **22:00 WITA (`14:00 UTC`)**.
