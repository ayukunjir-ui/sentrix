
-- ============================================================
-- SENTRIX | THREAT MONITOR MIGRATION
-- Existing membership table: public.workspace_members
-- ============================================================

begin;

-- 1. MONITORED ASSETS

create table if not exists public.monitored_assets (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    workspace_id uuid references public.workspaces(id) on delete cascade,
    label text not null,
    target_url text not null,
    status text not null default 'pending',
    last_result jsonb,
    previous_result jsonb,
    last_checked_at timestamptz,
    change_detected boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint monitored_assets_target_length
        check (char_length(target_url) between 1 and 2048),

    constraint monitored_assets_label_length
        check (char_length(label) between 1 and 120)
);

create index if not exists monitored_assets_owner_created_idx
    on public.monitored_assets(owner_id, created_at desc);

create index if not exists monitored_assets_workspace_created_idx
    on public.monitored_assets(workspace_id, created_at desc);


-- 2. THREAT ALERTS

create table if not exists public.threat_alerts (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    workspace_id uuid references public.workspaces(id) on delete cascade,
    asset_id uuid references public.monitored_assets(id) on delete set null,
    severity text not null default 'unknown',
    title text not null,
    details text not null default '',
    acknowledged_at timestamptz,
    created_at timestamptz not null default now(),

    constraint threat_alerts_severity_check
        check (severity in ('low', 'medium', 'high', 'critical', 'unknown'))
);

create index if not exists threat_alerts_owner_created_idx
    on public.threat_alerts(owner_id, created_at desc);

create index if not exists threat_alerts_workspace_created_idx
    on public.threat_alerts(workspace_id, created_at desc);


-- 3. ENABLE RLS

alter table public.monitored_assets enable row level security;
alter table public.threat_alerts enable row level security;


-- 4. PERSONAL ASSET ACCESS

drop policy if exists
    "Users manage their personal monitored assets"
    on public.monitored_assets;

create policy "Users manage their personal monitored assets"
on public.monitored_assets
for all to authenticated
using (
    owner_id = auth.uid()
    and workspace_id is null
)
with check (
    owner_id = auth.uid()
    and workspace_id is null
);


-- 5. BUSINESS ASSET READ

drop policy if exists
    "Business members read monitored assets"
    on public.monitored_assets;

create policy "Business members read monitored assets"
on public.monitored_assets
for select to authenticated
using (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = monitored_assets.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 6. BUSINESS ASSET INSERT

drop policy if exists
    "Business members add monitored assets"
    on public.monitored_assets;

create policy "Business members add monitored assets"
on public.monitored_assets
for insert to authenticated
with check (
    owner_id = auth.uid()
    and workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = monitored_assets.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 7. BUSINESS ASSET UPDATE

drop policy if exists
    "Business members update monitored assets"
    on public.monitored_assets;

create policy "Business members update monitored assets"
on public.monitored_assets
for update to authenticated
using (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = monitored_assets.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
)
with check (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = monitored_assets.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 8. BUSINESS ASSET DELETE

drop policy if exists
    "Business members delete monitored assets"
    on public.monitored_assets;

create policy "Business members delete monitored assets"
on public.monitored_assets
for delete to authenticated
using (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = monitored_assets.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 9. PERSONAL ALERT READ

drop policy if exists
    "Users read their personal threat alerts"
    on public.threat_alerts;

create policy "Users read their personal threat alerts"
on public.threat_alerts
for select to authenticated
using (
    owner_id = auth.uid()
    and workspace_id is null
);


-- 10. BUSINESS ALERT READ

drop policy if exists
    "Business members read workspace threat alerts"
    on public.threat_alerts;

create policy "Business members read workspace threat alerts"
on public.threat_alerts
for select to authenticated
using (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = threat_alerts.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 11. CREATE ALERTS

drop policy if exists
    "Users create their own threat alerts"
    on public.threat_alerts;

create policy "Users create their own threat alerts"
on public.threat_alerts
for insert to authenticated
with check (
    owner_id = auth.uid()
    and (
        workspace_id is null
        or exists (
            select 1
            from public.workspace_members wm
            join public.workspaces w
                on w.id = wm.workspace_id
            where wm.workspace_id = threat_alerts.workspace_id
              and wm.user_id = auth.uid()
              and w.type = 'business'
        )
    )
);


-- 12. PERSONAL ALERT ACKNOWLEDGEMENT

drop policy if exists
    "Users acknowledge their personal threat alerts"
    on public.threat_alerts;

create policy "Users acknowledge their personal threat alerts"
on public.threat_alerts
for update to authenticated
using (
    owner_id = auth.uid()
    and workspace_id is null
)
with check (
    owner_id = auth.uid()
    and workspace_id is null
);


-- 13. BUSINESS ALERT ACKNOWLEDGEMENT

drop policy if exists
    "Business members acknowledge workspace threat alerts"
    on public.threat_alerts;

create policy "Business members acknowledge workspace threat alerts"
on public.threat_alerts
for update to authenticated
using (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = threat_alerts.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
)
with check (
    workspace_id is not null
    and exists (
        select 1
        from public.workspace_members wm
        join public.workspaces w
            on w.id = wm.workspace_id
        where wm.workspace_id = threat_alerts.workspace_id
          and wm.user_id = auth.uid()
          and w.type = 'business'
    )
);


-- 14. PERMISSIONS

grant select, insert, update, delete
on public.monitored_assets to authenticated;

grant select, insert, update
on public.threat_alerts to authenticated;

commit;

-- ============================================================
-- END OF MIGRATION
-- ============================================================
