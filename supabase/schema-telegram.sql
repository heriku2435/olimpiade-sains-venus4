-- Tabel konfigurasi Bot Telegram (hanya diakses melalui Supabase Edge Function / service_role).
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor.

create table if not exists public.telegram_settings (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default false,
  bot_token text not null default '',
  chat_ids text[] not null default '{}',
  tz_offset_hours integer not null default 8,
  recap_hour integer not null default 22,
  recap_minute integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Pastikan baris default tersedia
insert into public.telegram_settings (id, enabled, bot_token, chat_ids, tz_offset_hours, recap_hour, recap_minute)
values (1, false, '', '{}', 8, 22, 0)
on conflict (id) do nothing;

-- Aktifkan RLS tanpa policy publik agar bot_token tidak bisa dibaca/diubah langsung oleh anon key frontend.
alter table public.telegram_settings enable row level security;
revoke all on public.telegram_settings from anon, authenticated;
