-- Journals as a collection you can read page by page (modelled on a documentary edition):
-- a volume is one physical book; a page is one photographed page with its transcription.
-- The cleaned scan lives in private storage (family_history/journals/...); the original stays in Drive.
create table public.journal_volumes (
  id            uuid primary key default gen_random_uuid(),
  section       public.section not null default 'family_history' check (section = 'family_history'),
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title         text not null,
  author        public.subject not null default 'diana',
  period        text,                 -- "2006", "2006–2008"
  intro         text,                 -- a short introduction to the volume
  source_note   text,                 -- the physical book, who photographed it, where the originals are
  drive_folder  text check (drive_folder is null or drive_folder ~* '^https://'),
  sort          int not null default 0,
  source        public.record_source not null default 'app',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    uuid
);
select app.protect('public.journal_volumes');

create table public.journal_pages (
  id            uuid primary key default gen_random_uuid(),
  section       public.section not null default 'family_history' check (section = 'family_history'),
  volume_id     uuid not null references public.journal_volumes(id) on delete cascade,
  seq           int not null check (seq > 0),          -- reading order within the volume
  file_name     text not null,                          -- the photo's name in Drive, e.g. IMG_5220.JPG
  drive_file_id text,                                   -- the original photo
  clean_path    text,                                   -- the cleaned scan in the private "binder" bucket
  date_written  text,                                   -- the date heading exactly as she wrote it
  entry_date    date,                                   -- our reading of that date
  text_written  text,                                   -- as written: her line breaks, spelling, ~~struck~~, ^inserted^
  text_reading  text,                                   -- the same, set as paragraphs for easy reading
  people        text[] not null default '{}',
  places        text[] not null default '{}',
  summary       text,
  confidence    text check (confidence in ('high', 'medium', 'low')),
  notes         text,
  reviewed      boolean not null default false,         -- a person has checked the transcription against the page
  source        public.record_source not null default 'app',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    uuid,
  unique (volume_id, seq),
  unique (volume_id, file_name)
);
create index journal_pages_date_idx on public.journal_pages (entry_date);
select app.protect('public.journal_pages');
