create table if not exists plans(id uuid primary key default gen_random_uuid(), name text not null, price int not null check(price>0), days int not null check(days>0), details text default '', is_published boolean default true);
create table if not exists payments(id uuid primary key default gen_random_uuid(), plan_id uuid references plans on delete set null, plan_name text, amount int, days int,
 name text check(char_length(name)<=100), phone text not null check(phone ~ '^01[0-9]{9}$'), method text not null check(method in('bKash','Nagad')),
 trxid text not null unique check(trxid ~ '^[A-Z0-9]{6,20}$'), status text not null default 'pending' check(status in('pending','approved','rejected')),
 expires_at timestamptz, created_at timestamptz default now());
create table if not exists announcements(id uuid primary key default gen_random_uuid(), message text not null, is_published boolean default true, created_at timestamptz default now());
create table if not exists ai_config(id int primary key default 1 check(id=1), provider text default '', model text default '');
alter table contact_messages add column if not exists status text not null default 'open';
alter table plans enable row level security; alter table payments enable row level security;
alter table announcements enable row level security; alter table ai_config enable row level security;
-- price and days always come from the plan, never from the visitor
create or replace function fill_payment() returns trigger language plpgsql security definer set search_path=public as $$
begin select name,price,days into new.plan_name,new.amount,new.days from plans where id=new.plan_id and is_published;
 if new.amount is null then raise exception 'invalid plan'; end if;
 new.status:='pending'; new.expires_at:=null; new.created_at:=now(); return new; end $$;
drop trigger if exists fill_payment on payments;
create trigger fill_payment before insert on payments for each row execute function fill_payment();
create policy plans_read on plans for select using(is_published);
create policy plans_admin on plans for all using(is_admin()) with check(is_admin());
create policy pay_send on payments for insert with check(true);
create policy pay_admin on payments for all using(is_admin()) with check(is_admin());
create policy ann_read on announcements for select using(is_published);
create policy ann_admin on announcements for all using(is_admin()) with check(is_admin());
create policy ai_admin on ai_config for all using(is_admin()) with check(is_admin());
create policy msg_admin_upd on contact_messages for update using(is_admin()) with check(is_admin());
