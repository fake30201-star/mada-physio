-- ============================================================
-- مركز مدى للعلاج الطبيعي — سكيما Supabase (اختياري)
-- شغّل الملف ده كامل في Supabase → SQL Editor → New query → Run
-- ============================================================

-- 1) الخدمات
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  short text default '',
  long text default '',
  conditions text[] default '{}',
  sessions text default '',
  duration int default 45,
  price int default 0,
  icon text default 'spine',
  active boolean default true,
  featured boolean default false,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- 2) الفريق
create table if not exists team (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text default '',
  years int default 0,
  initials text default '',
  color text default 'teal',
  bio text default '',
  tags text[] default '{}',
  services text[] default '{}',   -- بتحتوي على slugs الخدمات
  sort_order int default 0
);

-- 2ب) أعمدة إدارة الأخصائيين (أيام الشغل، ساعاته، وحالته)
alter table team add column if not exists work_days int[] default array[0,1,2,3,4,6];
alter table team add column if not exists work_hours int[] default array[10,21];
alter table team add column if not exists active boolean default true;
alter table team add column if not exists photo_url text default '';

-- 2ج) أيام قفل المركز (أعياد/صيانة)
create table if not exists closures (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  reason text default '',
  created_at timestamptz default now()
);

-- 2د) إجازات الأخصائيين (فترة من تاريخ لتاريخ)
create table if not exists doctor_leaves (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references team(id) on delete cascade,
  from_date date not null,
  to_date date not null,
  reason text default '',
  created_at timestamptz default now(),
  constraint leave_range_valid check (to_date >= from_date)
);

-- 3) المرضى
create table if not exists patients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text unique not null,
  note text default '',
  first_visit date default current_date,
  last_visit date default current_date,
  created_at timestamptz default now()
);

-- 4) المواعيد
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null default ('MDA-' || upper(substr(md5(random()::text), 1, 5))),
  patient_name text not null,
  phone text not null,
  service_id uuid references services(id) on delete set null,
  doctor_id uuid references team(id) on delete set null,
  date date not null,
  time time not null,
  status text not null default 'pending' check (status in ('pending','confirmed','done','cancelled')),
  notes text default '',
  created_at timestamptz default now()
);
create index if not exists appointments_date_idx on appointments (date);

-- 5) الإعدادات (صف واحد)
create table if not exists settings (
  id int primary key default 1,
  phone text default '01000000000',
  whatsapp text default '201000000000',
  address text default '',
  open_hours jsonb default '{"0":[10,21],"1":[10,21],"2":[10,21],"3":[10,21],"4":[10,21],"5":[14,20],"6":[10,21]}'::jsonb,
  slot_minutes int default 45,
  updated_at timestamptz default now(),
  constraint settings_single_row check (id = 1)
);
insert into settings (id) values (1) on conflict (id) do nothing;

-- 6) المسؤولين (بيتربطوا بحسابات Supabase Auth)
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text default 'مسؤول'
);

create or replace function is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- تحديث ملف المريض تلقائياً مع كل حجز جديد
create or replace function upsert_patient_on_booking()
returns trigger language plpgsql security definer as $$
begin
  insert into patients (name, phone, first_visit, last_visit)
  values (new.patient_name, new.phone, new.date, new.date)
  on conflict (phone) do update
    set last_visit = greatest(patients.last_visit, new.date),
        first_visit = least(patients.first_visit, new.date);
  return new;
end;
$$;

drop trigger if exists trg_upsert_patient on appointments;
create trigger trg_upsert_patient after insert on appointments
for each row execute function upsert_patient_on_booking();

-- ============================================================
-- RLS: الزائر يقدر يقرا الخدمات ويحجز، والمسؤول بس يشوف المواعيد
-- ============================================================
alter table services enable row level security;
alter table team enable row level security;
alter table appointments enable row level security;
alter table patients enable row level security;
alter table settings enable row level security;
alter table admins enable row level security;

drop policy if exists "services public read" on services;
create policy "services public read" on services for select using (active = true or is_admin());
drop policy if exists "services admin write" on services;
create policy "services admin write" on services for all using (is_admin()) with check (is_admin());

drop policy if exists "team public read" on team;
create policy "team public read" on team for select using (active = true or is_admin());
drop policy if exists "team admin write" on team;
create policy "team admin write" on team for all using (is_admin()) with check (is_admin());

-- أي حد يقدر يحجز (insert فقط)، ومحدش يقدر يقرا المواعيد غير المسؤول
drop policy if exists "appointments public insert" on appointments;
create policy "appointments public insert" on appointments for insert with check (status = 'pending');
drop policy if exists "appointments admin read" on appointments;
create policy "appointments admin read" on appointments for select using (is_admin());
drop policy if exists "appointments admin update" on appointments;
create policy "appointments admin update" on appointments for update using (is_admin()) with check (is_admin());
drop policy if exists "appointments admin delete" on appointments;
create policy "appointments admin delete" on appointments for delete using (is_admin());

drop policy if exists "patients admin all" on patients;
create policy "patients admin all" on patients for all using (is_admin()) with check (is_admin());

drop policy if exists "settings public read" on settings;
create policy "settings public read" on settings for select using (true);
drop policy if exists "settings admin write" on settings;
create policy "settings admin write" on settings for update using (is_admin()) with check (is_admin());

drop policy if exists "admins self read" on admins;
create policy "admins self read" on admins for select using (user_id = auth.uid());

-- قفل الأيام والإجازات: الزائر يقرا (عشان الحجز يخفي المواعيد)، والمسؤول بس يكتب
alter table closures enable row level security;
alter table doctor_leaves enable row level security;

drop policy if exists "closures public read" on closures;
create policy "closures public read" on closures for select using (true);
drop policy if exists "closures admin write" on closures;
create policy "closures admin write" on closures for all using (is_admin()) with check (is_admin());

drop policy if exists "leaves public read" on doctor_leaves;
create policy "leaves public read" on doctor_leaves for select using (true);
drop policy if exists "leaves admin write" on doctor_leaves;
create policy "leaves admin write" on doctor_leaves for all using (is_admin()) with check (is_admin());

-- منع الحجز في يوم مقفول أو مع أخصائي في إجازة (حتى لو حد نادى الـ API مباشرة)
create or replace function check_booking_available()
returns trigger language plpgsql security definer as $$
begin
  if exists (select 1 from closures where date = new.date) then
    raise exception 'المركز مقفول في اليوم ده';
  end if;
  if new.doctor_id is not null and exists (
    select 1 from doctor_leaves
    where doctor_id = new.doctor_id and new.date between from_date and to_date
  ) then
    raise exception 'الأخصائي في إجازة في اليوم ده';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_check_booking on appointments;
create trigger trg_check_booking before insert on appointments
for each row execute function check_booking_available();

-- ============================================================
-- بيانات البداية (نفس محتوى وضع العرض)
-- ============================================================
insert into services (slug, name, short, long, conditions, sessions, duration, price, icon, featured, sort_order) values
('back-neck','علاج آلام الظهر والرقبة','ألم أسفل الظهر، الانزلاق الغضروفي، وتيبس الرقبة الناتج عن الجلوس الطويل.','أغلب آلام الظهر مش محتاجة جراحة. بنبدأ بتقييم للحركة وقوة العضلات وطريقة القعود، وبنحدد إذا كان الوجع جاي من عضلة أو من ضغط على عصب. الخطة بتجمع بين تمارين تقوية عضلات الجذع، علاج يدوي، وتعديل طريقة جلوسك وشغلك.',array['ألم أسفل الظهر المزمن','الانزلاق الغضروفي (الديسك)','خشونة الفقرات القطنية','ألم وتيبس الرقبة'],'8 – 12 جلسة',45,180,'spine',true,array[0,1,2,3,4,6],array[10,21],1),
('post-surgery','تأهيل بعد العمليات والكسور','برنامج مرحلي بعد تغيير المفاصل وجراحات الرباط الصليبي وكسور الأطراف.','التأهيل بعد العملية أهم من العملية نفسها في كثير من الحالات. بنشتغل على مراحل واضحة: تقليل التورم واستعادة مدى الحركة، وبعدها تقوية العضلة، وأخيراً الرجوع للأنشطة اليومية.',array['بعد تغيير مفصل الركبة أو الحوض','بعد جراحة الرباط الصليبي','بعد تثبيت كسور الأطراف','بعد جراحات الكتف'],'12 – 24 جلسة',60,250,'recovery',true,array[0,1,2,3,4],array[10,18],2),
('sports-injuries','إصابات الملاعب','الرباط الصليبي، التواء الكاحل، وشد العضلات — وتأهيل للرجوع للملعب بأمان.','بنقيّم الإصابة، وبنبني برنامج إعادة تأهيل من التمرين الخفيف لحد اختبارات الرجوع للملعب.',array['قطع أو شد الرباط الصليبي','التواء الكاحل المتكرر','شد عضلات الفخذ','التهاب وتر أخيل'],'10 – 16 جلسة',60,250,'sport',true,array[1,2,3,4,6],array[12,21],3),
('pediatric','علاج طبيعي للأطفال','تأخر الحركة، الشلل الدماغي، وفرط التوتر — بجلسات هادية والأهل جزء من الخطة.','جلسات الأطفال بتبدأ باللعب، وبتكون أقصر، والأهل لازم يكونوا فاهمين التمارين اللي تتعمل في البيت.',array['تأخر النمو الحركي','الشلل الدماغي','فرط التوتر العضلي','التواء الرقبة عند الرضع'],'10 – 20 جلسة',45,220,'child',true,array[0,1,2,3,4,6],array[10,17],4),
('neurological','تأهيل الجهاز العصبي','بعد الجلطة الدماغية، شلل بيل، والاعتلال العصبي الطرفي.','التأهيل العصبي بيشتغل على استعادة الوظيفة اللي اتأثرت: الحركة، التوازن، والإحساس.',array['ما بعد الجلطة الدماغية','شلل بيل','الاعتلال العصبي الطرفي','ضعف التوازن'],'12 – 30 جلسة',60,250,'neuro',false,5),
('manual-therapy','العلاج اليدوي والوخز الجاف','لنقاط الألم العضلي (Trigger Points) وتيبس الكتف والرقبة.','العلاج اليدوي بيشتغل على الأنسجة نفسها: شد وتيبس العضلة، وتحديد نقاط الألم اللي بتتنقل لمناطق تانية في الجسم.',array['نقاط الألم العضلي المتنقلة','تيبس الكتف والرقبة','الصداع التوتري','الالتهاب اللفافي في الكوع'],'4 – 8 جلسات',45,220,'hands',false,6),
('office-posture','آلام المكتب والجلوس الطويل','برنامج قصير لتصحيح القعود وتخفيف ألم الرقبة والكتف والظهر.','لو بتقعد 8 ساعات على المكتب، الوجع هيرجع مهما خدت مسكنات. بنقيس طريقة جلوسك ونعطيك 5 تمارين تعملها في الشغل.',array['ألم الرقبة والكتف','تيبس أعلى الظهر','تنميل اليد','شد عضلات أسفل الظهر'],'4 – 6 جلسات',45,180,'desk',false,7),
('womens-health','علاج طبيعي للنساء','آلام الحوض، ما بعد الولادة، وتقوية قاع الحوض.','جلسات في غرفة خاصة بأخصائية، وبتشمل تقييم قاع الحوض، وتمارين للتنفس والبطن، وخطة تدريجية للرجوع للحركة.',array['ألم الحوض بعد الحمل','ما بعد الولادة','ضعف قاع الحوض','الرجوع الآمن للرياضة'],'8 – 12 جلسة',45,220,'women',false,8)
on conflict (slug) do nothing;

insert into team (name, role, years, initials, color, bio, tags, services, work_days, work_hours, sort_order) values
('د. يوسف الشريف','أخصائي العلاج اليدوي والعمود الفقري',12,'يش','teal','ماجستير العلاج الطبيعي للعمود الفقري، خبرة 12 سنة في علاج الديسك والانزلاق الغضروفي بدون جراحة.',array['العمود الفقري','العلاج اليدوي','الوخز الجاف'],array['back-neck','manual-therapy','office-posture'],array[0,1,2,3,4,6],array[10,21],1),
('د. سارة عبد الرحمن','أخصائية تأهيل الجهاز العصبي',10,'سع','plum','دكتوراه في التأهيل العصبي، عملت 10 سنوات في تأهيل ما بعد الجلطة الدماغية.',array['الجلطة الدماغية','التوازن','التأهيل العصبي'],array['neurological','back-neck'],array[0,1,2,3,4],array[10,18],2),
('د. أحمد فتحي','أخصائي إصابات الملاعب والتأهيل بعد العمليات',8,'أف','clay','أخصائي إصابات ملاعب، اشتغل مع فرق كرة قدم في الدوري المصري.',array['الرباط الصليبي','الكاحل','التأهيل الرياضي'],array['sports-injuries','post-surgery'],array[1,2,3,4,6],array[12,21],3),
('د. منة الله شريف','أخصائية علاج طبيعي للأطفال',7,'مش','sun','أخصائية أطفال، خبرة 7 سنوات مع حالات تأخر النمو الحركي والشلل الدماغي.',array['تأخر الحركة','الشلل الدماغي','حديثي الولادة'],array['pediatric','neurological'],array[0,1,2,3,4,6],array[10,17],4),
('د. نور حسن','أخصائية علاج طبيعي للنساء',6,'نح','rose','متخصصة في صحة الحوض وتأهيل ما بعد الولادة.',array['قاع الحوض','ما بعد الولادة','ألم الحوض'],array['womens-health','back-neck'],array[0,2,3,4],array[12,20],5)
on conflict do nothing;
