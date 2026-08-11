create table if not exists users (
  id bigserial primary key,
  full_name varchar(120) not null,
  email varchar(255) not null unique,
  phone_number varchar(30),
  created_at timestamptz not null default now()
);

create table if not exists trips (
  id bigserial primary key,
  title varchar(160) not null,
  description text,
  currency_code char(3) not null default 'USD',
  created_by bigint not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists trip_participants (
  id bigserial primary key,
  trip_id bigint not null references trips(id) on delete cascade,
  user_id bigint not null references users(id) on delete cascade,
  participant_role varchar(40) not null default 'member',
  joined_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table if not exists fare_data (
  id bigserial primary key,
  trip_id bigint not null references trips(id) on delete cascade,
  paid_by bigint not null references users(id) on delete cascade,
  amount numeric(12, 2) not null,
  note varchar(255),
  recorded_at timestamptz not null default now()
);
