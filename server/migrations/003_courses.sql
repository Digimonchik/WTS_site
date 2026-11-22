create table courses (
  id           bigint generated always as identity primary key,
  title        text not null,
  kind         text not null default 'Підвищення кваліфікації',
  category     text not null,
  tone         text not null default 'one' check (tone in ('one', 'two', 'three')),
  icon         text not null default 'gear',
  description  text not null default '',
  schedule     text not null default '',
  format       text not null default '',
  price        text not null default '',
  program_url  text not null default '',
  is_published boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index courses_published_idx on courses (is_published, sort_order, id);
