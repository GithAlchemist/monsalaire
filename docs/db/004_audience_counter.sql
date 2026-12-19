-- monsalaire: audience counter (src/measure.ts, src/pages/api/event.ts). Run once in the SQL editor of aconta-preview.
-- One row per day, event name and detail, with a count. No identifier, no amount, no address: only totals.
--
-- Events (name: detail)
--   simulation: country code (TG, BJ, GA, SN, CI)   the payslip was changed after the page loaded, once per country per page load
--   comparison: (empty)                              the comparison of countries on the home page was changed, once per page load
--   shared_link_open: simulator | compare            a page opened from a shared link (simulation in the address, from outside)
--   share: simulator|compare / whatsapp|link|native|pdf
--   install_offer, install_click: kind of device (android, android-manual, ios, in-app, desktop, desktop-safari)
--   install_choice: accepted | dismissed             answer to the browser's own install question
--   installed: (empty)                               the browser reports the app installed
--   install_answer: already | later                  buttons of the invitation
--   app_open: (empty)                                a visit inside the installed app, once per session
--
-- Page views and visitors stay in Vercel Web Analytics (project monsalaire > Analytics).
begin;

create table monsalaire.daily_events (
  day date not null default current_date,
  name text not null,
  detail text not null default '',
  n int not null default 0,
  primary key (day, name, detail)
);

-- The last 30 days, one line per day and event, newest first.
create view monsalaire.audience_daily as
  select day, name, detail, n from monsalaire.daily_events
  where day > current_date - 30
  order by day desc, name, detail;

-- This week against the week before, per event and detail.
create view monsalaire.audience_week as
  select name, detail,
    sum(n) filter (where day > current_date - 7) as last_7_days,
    sum(n) filter (where day <= current_date - 7 and day > current_date - 14) as previous_7_days
  from monsalaire.daily_events
  where day > current_date - 14
  group by name, detail
  order by name, detail;

revoke all on monsalaire.daily_events, monsalaire.audience_daily, monsalaire.audience_week from public, anon, authenticated;
grant select, insert, update on monsalaire.daily_events to monsalaire_app;
grant select on monsalaire.audience_daily, monsalaire.audience_week to monsalaire_app;

commit;
