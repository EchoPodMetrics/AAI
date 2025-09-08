-- 1) Create public_profiles table with only safe, public fields
create table if not exists public.public_profiles (
  user_id uuid primary key,
  display_name text,
  age integer,
  location text,
  bio text,
  photos text[] default array[]::text[],
  interests text[] default array[]::text[],
  mbti_type text,
  love_language text,
  education_level text,
  profession text,
  height integer,
  body_type text,
  smoking_preference text,
  drinking_preference text,
  exercise_frequency text,
  languages_spoken text[] default array[]::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS on public_profiles
alter table public.public_profiles enable row level security;

-- Allow any authenticated user to read public profiles
create policy if not exists "Public profiles visible to authenticated users"
  on public.public_profiles
  for select
  to authenticated
  using (true);

-- Allow users to insert/update their own public profile (trigger will use same session)
create policy if not exists "Users can insert their public profile"
  on public.public_profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy if not exists "Users can update their public profile"
  on public.public_profiles
  for update
  to authenticated
  using (auth.uid() = user_id);

-- Optional: do not allow deletes via API (no policy for delete)

-- 2) Create sync trigger to keep public_profiles in sync with profiles
create or replace function public.sync_public_profile()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_profiles where user_id = old.user_id;
    return old;
  else
    insert into public.public_profiles (
      user_id,
      display_name,
      age,
      location,
      bio,
      photos,
      interests,
      mbti_type,
      love_language,
      education_level,
      profession,
      height,
      body_type,
      smoking_preference,
      drinking_preference,
      exercise_frequency,
      languages_spoken,
      updated_at
    ) values (
      new.user_id,
      new.display_name,
      new.age,
      new.location,
      new.bio,
      coalesce(new.photos, array[]::text[]),
      coalesce(new.interests, array[]::text[]),
      new.mbti_type,
      new.love_language,
      new.education_level,
      new.profession,
      new.height,
      new.body_type,
      new.smoking_preference,
      new.drinking_preference,
      new.exercise_frequency,
      coalesce(new.languages_spoken, array[]::text[]),
      now()
    )
    on conflict (user_id) do update set
      display_name = excluded.display_name,
      age = excluded.age,
      location = excluded.location,
      bio = excluded.bio,
      photos = excluded.photos,
      interests = excluded.interests,
      mbti_type = excluded.mbti_type,
      love_language = excluded.love_language,
      education_level = excluded.education_level,
      profession = excluded.profession,
      height = excluded.height,
      body_type = excluded.body_type,
      smoking_preference = excluded.smoking_preference,
      drinking_preference = excluded.drinking_preference,
      exercise_frequency = excluded.exercise_frequency,
      languages_spoken = excluded.languages_spoken,
      updated_at = now();
    return new;
  end if;
end;
$$;

-- Ensure triggers exist on profiles
drop trigger if exists profiles_sync_public_profile_insert_update on public.profiles;
create trigger profiles_sync_public_profile_insert_update
  after insert or update on public.profiles
  for each row execute function public.sync_public_profile();

drop trigger if exists profiles_sync_public_profile_delete on public.profiles;
create trigger profiles_sync_public_profile_delete
  after delete on public.profiles
  for each row execute function public.sync_public_profile();

-- 3) Update existing RPC to use the new public_profiles table
create or replace function public.get_public_profiles(
  _limit integer default 20,
  _offset integer default 0,
  _search text default null
)
returns table(
  user_id uuid,
  display_name text,
  age integer,
  location text,
  bio text,
  photos text[],
  interests text[],
  mbti_type text,
  love_language text,
  education_level text,
  profession text,
  height integer,
  body_type text,
  smoking_preference text,
  drinking_preference text,
  exercise_frequency text,
  languages_spoken text[]
)
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  return query
  select 
    p.user_id,
    p.display_name,
    p.age,
    p.location,
    p.bio,
    coalesce(p.photos, array[]::text[]),
    coalesce(p.interests, array[]::text[]),
    p.mbti_type,
    p.love_language,
    p.education_level,
    p.profession,
    p.height,
    p.body_type,
    p.smoking_preference,
    p.drinking_preference,
    p.exercise_frequency,
    coalesce(p.languages_spoken, array[]::text[])
  from public.public_profiles p
  where p.user_id <> auth.uid()
    and (
      _search is null or
      p.display_name ilike '%' || _search || '%' or
      p.location ilike '%' || _search || '%'
    )
  order by p.created_at desc
  limit _limit
  offset _offset;
end;
$$;