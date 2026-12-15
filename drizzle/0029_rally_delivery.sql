-- Reuse the same three-hour slot for explicitly failed recipients of that call only.
-- A NULL slot owner retains the original cooldown after migration.
ALTER TABLE mobile_devices ADD COLUMN IF NOT EXISTS last_rally_outbox_id uuid;
--> statement-breakpoint
ALTER TABLE mobile_engagement_daily
  DROP CONSTRAINT IF EXISTS mobile_engagement_daily_metric_ck,
  ADD CONSTRAINT mobile_engagement_daily_metric_ck CHECK (
    metric IN ('notification_opened', 'player_link_claimed', 'daily_chest_claimed',
               'notification_received', 'rally_selected', 'rally_eligible', 'rally_sent',
               'rally_suppressed', 'rally_retry', 'rally_empty', 'rally_expired')
  );
--> statement-breakpoint
-- CookieDough can relay an unattributed request for an existing game queue.
-- It carries a real game_id and must never be treated as a login rally.
ALTER TABLE player_rallies
  DROP CONSTRAINT IF EXISTS player_rallies_source_ck,
  DROP CONSTRAINT IF EXISTS player_rallies_context_ck,
  ADD CONSTRAINT player_rallies_source_ck CHECK (
    source IN ('login', 'player', 'automatic', 'admin')
  ),
  ADD CONSTRAINT player_rallies_context_ck CHECK (
    (source = 'login' AND gamemode = 'network' AND game_id IS NULL)
    OR (source IN ('player', 'automatic', 'admin') AND gamemode <> 'network' AND game_id IS NOT NULL)
  );
