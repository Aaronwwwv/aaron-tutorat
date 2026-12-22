-- People allowed in. The id is the one of the Neon Auth account.
-- An account without a row here has access to nothing.
create table if not exists profiles (
  id uuid primary key,
  email text not null unique,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

-- Only the hash of the link's token is kept.
create table if not exists invitations (
  token_hash text primary key,
  email text not null,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists availabilities (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  is_available boolean not null default false
);
create index if not exists availabilities_starts_at on availabilities (starts_at);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  availability_id uuid not null references availabilities (id) on delete cascade,
  student_id uuid not null references profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'refused')),
  created_at timestamptz not null default now()
);
create index if not exists bookings_student on bookings (student_id);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  file bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists documents_student on documents (student_id);
