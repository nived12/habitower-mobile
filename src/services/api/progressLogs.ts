import apiClient from './client';

/** Request body for creating a progress log (today's log for a step) */
export interface CreateProgressLogBody {
  group_step_id: number;
  value: number;
  occurred_at?: string; // ISO date-time; defaults to now if omitted
  note?: string;
  proof_url?: string;
}

/** Response from POST /api/v1/progress_logs */
export interface ProgressLogResponse {
  id: number;
  group_step_id: number;
  membership_id: number;
  value: number;
  occurred_at: string;
  note?: string | null;
  proof_url?: string | null;
}

/**
 * Create a progress log for a group step (log today's progress).
 * Invalidates active-stack: step will show as completed_today with today_log_id.
 */
export async function createProgressLog(
  body: CreateProgressLogBody
): Promise<ProgressLogResponse> {
  const { data } = await apiClient.post<ProgressLogResponse>(
    '/api/v1/progress_logs',
    {
      group_step_id: body.group_step_id,
      value: body.value,
      occurred_at: body.occurred_at ?? new Date().toISOString(),
      ...(body.note != null && { note: body.note }),
      ...(body.proof_url != null && { proof_url: body.proof_url }),
    }
  );
  return data;
}

/**
 * Discard a progress log (soft delete / "uncheck" today's log).
 * Call when user undoes a mistaken log. Active-stack will no longer show completed_today for that step.
 */
export async function discardProgressLog(progressLogId: number): Promise<void> {
  await apiClient.delete(`/api/v1/progress_logs/${progressLogId}`);
}
