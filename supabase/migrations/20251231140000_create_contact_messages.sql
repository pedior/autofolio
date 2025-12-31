-- Create contact_messages table
create table public.contact_messages (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  sender_name text not null,
  sender_email text not null,
  message text not null,
  is_read boolean not null default false,
  constraint contact_messages_pkey primary key (id)
);

-- Enable RLS
alter table public.contact_messages enable row level security;

-- Policies

-- 1. Anyone can insert (send message)
create policy "Anyone can send messages"
  on public.contact_messages for insert
  with check (true);

-- 2. Recipient can view their messages (based on profile_id linkage to user_id)
-- We need to check if the current user owns the profile referenced by profile_id.
-- Since profiles.user_id links to auth.users, we can join or use a subquery.
create policy "Recipient can view messages"
  on public.contact_messages for select
  using (
    auth.uid() in (
      select user_id from public.profiles where id = contact_messages.profile_id
    )
  );
