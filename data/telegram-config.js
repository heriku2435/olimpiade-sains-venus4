// Konfigurasi endpoint notifikasi Telegram (aman untuk GitHub Pages: TANPA bot token di frontend).
// Token, daftar banyak Chat ID penerima, zona waktu & jam rekap dikelola langsung di Dashboard Admin (`athafareen706`)
// dan disimpan aman di tabel Supabase `public.telegram_settings` (RLS tertutup).
window.TELEGRAM_CONFIG = {
  enabled: true,
  endpoint: "https://tmfqzvdxldjuktuorqfn.supabase.co/functions/v1/telegram-notify",
  timezone: "Asia/Makassar" // default WITA (UTC+8)
};
