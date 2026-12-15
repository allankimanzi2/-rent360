import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface SecurityEvent {
  id: string;
  event_type: string;
  created_at: string;
}

export async function getSecurityOverview() {
  const user = await requireOwner();

  const [sessions, events] = await Promise.all([
    getPool().query<{ count: number }>(`
      SELECT COUNT(*)::int AS count
      FROM app_sessions
      WHERE user_id = $1
        AND expires_at > NOW()
    `, [user.id]),

    getPool().query<SecurityEvent>(`
      SELECT
        id::text,
        event_type,
        TO_CHAR(
          created_at AT TIME ZONE 'Africa/Nairobi',
          'DD Mon YYYY, HH24:MI'
        ) AS created_at
      FROM security_events
      WHERE user_id = $1
        AND workspace_id = $2
      ORDER BY created_at DESC, id DESC
      LIMIT 20
    `, [user.id, user.workspace_id]),
  ]);

  return {
    activeSessions: sessions.rows[0].count,
    events: events.rows,
  };
}
