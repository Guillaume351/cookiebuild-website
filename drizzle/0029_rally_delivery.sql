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
