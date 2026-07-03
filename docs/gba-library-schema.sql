create table if not exists games (
  id text primary key,
  title text not null,
  slug text unique not null,
  platform text not null,
  cover text,
  genre text,
  year integer,
  publisher text,
  developer text,
  region text,
  language text,
  players text,
  file_size text,
  rating real,
  description text,
  storyline text,
  gameplay text,
  tips text,
  source_url text,
  rank integer,
  created_at text default (datetime('now')),
  updated_at text default (datetime('now'))
);

create table if not exists game_screenshots (
  id text primary key,
  game_id text references games(id) on delete cascade,
  image_url text not null,
  sort_order integer default 0,
  created_at text default (datetime('now'))
);

create table if not exists game_faqs (
  id text primary key,
  game_id text references games(id) on delete cascade,
  question text not null,
  answer text not null,
  created_at text default (datetime('now'))
);

create table if not exists sync_logs (
  id text primary key,
  source text,
  status text,
  total integer,
  duration integer,
  message text,
  created_at text default (datetime('now'))
);

create index if not exists games_platform_rank_idx on games (platform, rank);
create index if not exists games_genre_idx on games (genre);
create index if not exists game_screenshots_game_id_idx on game_screenshots (game_id);
create index if not exists game_faqs_game_id_idx on game_faqs (game_id);
