-- ============================================================
-- MindSpace Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================

-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 20 and username ~ '^[a-zA-Z0-9_]+$'),
  avatar_emoji text not null default '🌱',
  role text not null default 'student' check (role in ('student', 'moderator', 'admin')),
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by all authenticated users"
  on profiles for select
  using (auth.role() = 'authenticated');

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Function to get current user role
create or replace function get_my_role()
returns text language sql security definer stable as $$
  select role from profiles where id = auth.uid();
$$;

-- ============================================================
-- CIRCLES
-- ============================================================
create table if not exists circles (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  description text not null,
  icon text not null default '🌿',
  color text not null default 'teal',
  created_by uuid references profiles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table circles enable row level security;

create policy "Circles viewable by authenticated users"
  on circles for select
  using (auth.role() = 'authenticated' and is_active = true);

create policy "Admins can manage circles"
  on circles for all
  using (get_my_role() in ('admin', 'moderator'));

-- ============================================================
-- CIRCLE MEMBERS
-- ============================================================
create table if not exists circle_members (
  id uuid primary key default uuid_generate_v4(),
  circle_id uuid not null references circles(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(circle_id, user_id)
);

alter table circle_members enable row level security;

create policy "Circle members visible to authenticated users"
  on circle_members for select
  using (auth.role() = 'authenticated');

create policy "Users can join circles"
  on circle_members for insert
  with check (auth.uid() = user_id);

create policy "Users can leave circles"
  on circle_members for delete
  using (auth.uid() = user_id);

-- ============================================================
-- POSTS
-- ============================================================
create table if not exists posts (
  id uuid primary key default uuid_generate_v4(),
  circle_id uuid not null references circles(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  is_hidden boolean not null default false,
  edited_at timestamptz,
  created_at timestamptz not null default now()
);

alter table posts enable row level security;

create policy "Posts visible to circle members (non-hidden)"
  on posts for select
  using (
    auth.role() = 'authenticated'
    and (is_hidden = false or get_my_role() in ('moderator', 'admin'))
  );

create policy "Circle members can post"
  on posts for insert
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from circle_members
      where circle_id = posts.circle_id and user_id = auth.uid()
    )
  );

create policy "Authors can update their own posts"
  on posts for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "Authors can delete their own posts"
  on posts for delete
  using (auth.uid() = author_id);

create policy "Moderators can update any post"
  on posts for update
  using (get_my_role() in ('moderator', 'admin'));

-- ============================================================
-- REPLIES
-- ============================================================
create table if not exists replies (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references posts(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  parent_reply_id uuid references replies(id) on delete cascade,
  is_hidden boolean not null default false,
  edited_at timestamptz,
  created_at timestamptz not null default now()
);

alter table replies enable row level security;

create policy "Replies visible to authenticated users (non-hidden)"
  on replies for select
  using (
    auth.role() = 'authenticated'
    and (is_hidden = false or get_my_role() in ('moderator', 'admin'))
  );

create policy "Authenticated users can reply"
  on replies for insert
  with check (auth.uid() = author_id);

create policy "Authors can update their replies"
  on replies for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "Authors can delete their replies"
  on replies for delete
  using (auth.uid() = author_id);

create policy "Moderators can update any reply"
  on replies for update
  using (get_my_role() in ('moderator', 'admin'));

-- ============================================================
-- REACTIONS (support hearts)
-- ============================================================
create table if not exists reactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  post_id uuid references posts(id) on delete cascade,
  reply_id uuid references replies(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (
    (post_id is not null and reply_id is null) or
    (post_id is null and reply_id is not null)
  ),
  unique(user_id, post_id),
  unique(user_id, reply_id)
);

alter table reactions enable row level security;

create policy "Reactions visible to authenticated users"
  on reactions for select
  using (auth.role() = 'authenticated');

create policy "Users can add reactions"
  on reactions for insert
  with check (auth.uid() = user_id);

create policy "Users can remove their own reactions"
  on reactions for delete
  using (auth.uid() = user_id);

-- ============================================================
-- REPORTS
-- ============================================================
create table if not exists reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references profiles(id) on delete cascade,
  post_id uuid references posts(id) on delete set null,
  reply_id uuid references replies(id) on delete set null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'resolved', 'dismissed')),
  moderator_id uuid references profiles(id) on delete set null,
  moderator_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (
    (post_id is not null and reply_id is null) or
    (post_id is null and reply_id is not null)
  )
);

alter table reports enable row level security;

create policy "Users can submit reports"
  on reports for insert
  with check (auth.uid() = reporter_id);

create policy "Users can view their own reports"
  on reports for select
  using (auth.uid() = reporter_id or get_my_role() in ('moderator', 'admin'));

create policy "Moderators can update reports"
  on reports for update
  using (get_my_role() in ('moderator', 'admin'));

-- ============================================================
-- CHECKINS (private — owner only)
-- ============================================================
create table if not exists checkins (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  mood int not null check (mood between 1 and 5),
  tags text[] not null default '{}',
  note text check (char_length(note) <= 1000),
  checked_in_at date not null default current_date,
  created_at timestamptz not null default now(),
  unique(user_id, checked_in_at)
);

alter table checkins enable row level security;

create policy "Users can only access their own checkins"
  on checkins for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- WEEKLY REFLECTIONS (private — owner only)
-- ============================================================
create table if not exists weekly_reflections (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  week_start date not null,
  went_okay text check (char_length(went_okay) <= 500),
  small_try text check (char_length(small_try) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

alter table weekly_reflections enable row level security;

create policy "Users can only access their own reflections"
  on weekly_reflections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- EVENTS
-- ============================================================
create table if not exists events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  event_type text not null default 'event' check (event_type in ('event', 'challenge', 'group_project')),
  location text,
  event_date timestamptz not null,
  created_by uuid references profiles(id) on delete set null,
  is_active boolean not null default true,
  buddy_matching_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table events enable row level security;

create policy "Events visible to authenticated users"
  on events for select
  using (auth.role() = 'authenticated' and is_active = true);

create policy "Admins and moderators can manage events"
  on events for all
  using (get_my_role() in ('admin', 'moderator'));

-- ============================================================
-- EVENT RSVPs
-- ============================================================
create table if not exists event_rsvps (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  wants_buddy boolean not null default false,
  created_at timestamptz not null default now(),
  unique(event_id, user_id)
);

alter table event_rsvps enable row level security;

create policy "RSVPs visible to authenticated users"
  on event_rsvps for select
  using (auth.role() = 'authenticated');

create policy "Users can RSVP"
  on event_rsvps for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own RSVP"
  on event_rsvps for update
  using (auth.uid() = user_id);

create policy "Users can remove their RSVP"
  on event_rsvps for delete
  using (auth.uid() = user_id);

-- ============================================================
-- BUDDY REQUESTS (auto-matched)
-- ============================================================
create table if not exists buddy_requests (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references events(id) on delete cascade,
  user1_id uuid not null references profiles(id) on delete cascade,
  user2_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'ended')),
  created_at timestamptz not null default now(),
  check (user1_id < user2_id),
  unique(event_id, user1_id, user2_id)
);

alter table buddy_requests enable row level security;

create policy "Users can view their buddy matches"
  on buddy_requests for select
  using (auth.uid() = user1_id or auth.uid() = user2_id);

create policy "System can create buddy matches"
  on buddy_requests for insert
  with check (get_my_role() in ('admin', 'moderator') or auth.uid() = user1_id or auth.uid() = user2_id);

-- ============================================================
-- BUDDY MESSAGES
-- ============================================================
create table if not exists buddy_messages (
  id uuid primary key default uuid_generate_v4(),
  buddy_request_id uuid not null references buddy_requests(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table buddy_messages enable row level security;

create policy "Buddy participants can read messages"
  on buddy_messages for select
  using (
    exists (
      select 1 from buddy_requests br
      where br.id = buddy_request_id
        and (br.user1_id = auth.uid() or br.user2_id = auth.uid())
    )
  );

create policy "Buddy participants can send messages"
  on buddy_messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from buddy_requests br
      where br.id = buddy_request_id
        and (br.user1_id = auth.uid() or br.user2_id = auth.uid())
        and br.status = 'active'
    )
  );

-- ============================================================
-- SUPPORT RESOURCES
-- ============================================================
create table if not exists support_resources (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  resource_type text not null default 'hotline' check (resource_type in ('hotline', 'counsellor', 'emergency', 'online')),
  phone text,
  email text,
  url text,
  description text,
  timings text,
  is_verified boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table support_resources enable row level security;

create policy "Support resources visible to authenticated users"
  on support_resources for select
  using (auth.role() = 'authenticated');

create policy "Admins can manage support resources"
  on support_resources for all
  using (get_my_role() = 'admin');

-- ============================================================
-- COUNSELLOR REQUESTS
-- ============================================================
create table if not exists counsellor_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  topic text not null,
  note text check (char_length(note) <= 500),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

alter table counsellor_requests enable row level security;

create policy "Users can submit counsellor requests"
  on counsellor_requests for insert
  with check (auth.uid() = user_id);

create policy "Users can view their own requests"
  on counsellor_requests for select
  using (auth.uid() = user_id or get_my_role() in ('admin', 'moderator'));

create policy "Admins can update requests"
  on counsellor_requests for update
  using (get_my_role() in ('admin', 'moderator'));

-- ============================================================
-- REALTIME: Enable for specific tables
-- ============================================================
alter publication supabase_realtime add table posts;
alter publication supabase_realtime add table replies;
alter publication supabase_realtime add table reactions;
alter publication supabase_realtime add table buddy_messages;

-- ============================================================
-- TRIGGERS: Updated_at
-- ============================================================
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles
  for each row execute function update_updated_at();

create trigger weekly_reflections_updated_at before update on weekly_reflections
  for each row execute function update_updated_at();

-- ============================================================
-- SEED DATA
-- ============================================================

-- Circles
insert into circles (name, description, icon, color) values
  ('Creative Corner',    'Art, music, writing, photography — express yourself freely.', '🎨', 'purple'),
  ('Motivation Hub',     'Share wins, encourage each other, find your drive.', '🚀', 'orange'),
  ('New in Town',        'Just joined college? Find your footing and make friends.', '🏙️', 'blue'),
  ('Career Compass',     'Internships, placements, skills, and the road ahead.', '🧭', 'teal'),
  ('Life Transitions',   'Big changes, new chapters — navigate them together.', '🌱', 'green'),
  ('Chill & Games',      'Memes, games, light chat — no pressure zone.', '🎮', 'pink')
on conflict (name) do nothing;

-- Support resources
insert into support_resources (name, resource_type, phone, description, timings, display_order) values
  ('Tele-MANAS', 'hotline', '14416', 'Government of India mental health helpline. Free, confidential, multilingual.', '24/7', 1),
  ('KIRAN Mental Health Helpline', 'hotline', '1800-599-0019', 'Free Toll-Free mental health rehabilitation helpline by Ministry of Social Justice.', '24/7', 2),
  ('Emergency Services', 'emergency', '112', 'National emergency number. For immediate danger to life.', '24/7', 3),
  ('iCall – TISS', 'hotline', '9152987821', 'Psychosocial helpline by Tata Institute of Social Sciences.', 'Mon–Sat 8am–10pm', 4)
on conflict do nothing;

insert into support_resources (name, resource_type, url, description, display_order) values
  ('Vandrevala Foundation', 'online', 'https://www.vandrevalafoundation.com', 'Free 24/7 mental health support via chat and call.', 5),
  ('The Live Love Laugh Foundation', 'online', 'https://www.thelivelovelaughfoundation.org', 'Awareness, resources and support for depression and mental health.', 6)
on conflict do nothing;
