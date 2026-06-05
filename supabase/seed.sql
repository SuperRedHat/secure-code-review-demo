-- Two synthetic tenants so cross-tenant access (IDOR / RLS) is demonstrable.
-- Insert auth.users via the Supabase dashboard or Auth API first, then:

insert into public.profiles (id, email, display_name, role) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com', 'Alice', 'user'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com',   'Bob',   'user'),
  ('33333333-3333-3333-3333-333333333333', 'admin@example.com', 'Admin', 'admin')
on conflict (id) do nothing;

insert into public.notes (id, owner_id, title, body, is_private) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Alice private note', 'Alice salary: 90k. SSN-ish secret.', true),
  ('bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'Bob private note',   'Bob bank PIN reminder.', true)
on conflict (id) do nothing;
