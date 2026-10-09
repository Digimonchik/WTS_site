create table content (
  key        text primary key,
  value      text not null,
  section    text not null default 'general',
  note       text,
  updated_at timestamptz not null default now()
);

create index content_section_idx on content (section, key);
