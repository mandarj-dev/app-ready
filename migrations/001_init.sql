create table if not exists models (
  id text primary key,
  name text not null,
  accent text not null default 'teal',
  created_at timestamptz not null default now()
);

create table if not exists metric_definitions (
  id text primary key,
  model_id text not null references models(id) on delete cascade,
  key text not null,
  label text not null,
  unit text not null default '',
  higher_is_better boolean not null default true,
  sort_order int not null default 0,
  unique (model_id, key)
);

create table if not exists runs (
  id text primary key,
  model_id text not null references models(id) on delete cascade,
  version_label text not null,
  notes text not null default '',
  recorded_at timestamptz not null default now()
);

create table if not exists run_metrics (
  id text primary key,
  run_id text not null references runs(id) on delete cascade,
  metric_key text not null,
  value double precision not null,
  unique (run_id, metric_key)
);

create index if not exists runs_model_id_recorded_at_idx on runs (model_id, recorded_at desc);
create index if not exists metric_definitions_model_id_idx on metric_definitions (model_id, sort_order);
