-- Начальная схема WTS: пользователи и сессии, пройденные тесты, реестр сертификатов.

create table users (
  id              uuid primary key default gen_random_uuid(),
  login           text not null,
  email           text not null,
  first_name      text not null,
  last_name       text not null,
  patronymic      text not null default '',
  password_hash   text not null,
  role            text not null default 'user' check (role in ('user', 'admin')),
  is_activated    boolean not null default false,
  activation_link uuid unique,
  balance         numeric(12, 2) not null default 0 check (balance >= 0),
  created_at      timestamptz not null default now()
);

-- логин регистронезависимый: "Ivan" и "ivan" — один и тот же пользователь
create unique index users_login_key on users (lower(login));
-- уникальность почты при регистрации проверяет приложение (с нормализацией регистра)
create index users_email_idx on users (lower(email));

-- Сессии (refresh-токены). В БД лежит только sha256 токена, не сам токен.
create table refresh_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  user_agent text,
  created_at timestamptz not null default now()
);
create index refresh_tokens_user_idx on refresh_tokens (user_id);
create index refresh_tokens_expires_idx on refresh_tokens (expires_at);

-- Пройденные тесты пользователя (раньше UserInfo.testsDone)
create table tests_done (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references users (id) on delete cascade,
  test_name  text not null,
  bearer     text not null,
  created_at timestamptz not null default now()
);
create index tests_done_user_idx on tests_done (user_id, id);

-- Реестр выданных сертификатов
create table certificates (
  id          bigint generated always as identity primary key,
  name        text not null,
  seria       text not null,
  number      text not null,
  date        text not null,
  description text not null,
  bearer      text not null,
  created_at  timestamptz not null default now()
);
create unique index certificates_seria_number_key on certificates (upper(seria), number);
