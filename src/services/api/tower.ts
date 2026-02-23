import apiClient from '@/services/api/client';
import type { Group, GroupStep, User } from '@/types/domain';

/** API response: list of groups (index) */
interface GroupsIndexResponse {
  id: number;
  title: string;
  start_date: string;
  rules: Record<string, unknown>;
  integrity_score?: string | number;
  [key: string]: unknown;
}

/** API response: group show */
interface GroupShowResponse extends GroupsIndexResponse {}

/** API response: memberships index item */
interface MembershipItem {
  id: number;
  user_id: number;
  group_id: number;
  user: {
    id: number;
    email?: string;
    username: string;
    avatar_url: string | null;
  };
}

/** API response: active-stack item */
interface ActiveStackItem {
  group_step: {
    id: number;
    title: string;
    position: number;
    requirements: Record<string, unknown>;
    group_id?: number;
    original_step_id?: number | null;
  };
  completed_today: boolean;
  today_log_id?: number | null;
  occurred_at?: string | null;
  /** False for future steps (beyond current period); they show as pending */
  in_active_period?: boolean;
}

/** API response: integrity */
interface IntegrityResponse {
  integrity_score: number | string;
}

export interface TowerData {
  user: User;
  group: Group;
  steps: GroupStep[];
}

/** Lightweight group item for district selector */
export interface GroupItem {
  id: number;
  title: string;
}

/**
 * Fetches list of groups the user can see (for district selector).
 */
export async function getGroups(): Promise<GroupItem[]> {
  const res = await apiClient.get<GroupsIndexResponse[]>('/api/v1/groups');
  const list = res.data ?? [];
  return list.map((g) => ({ id: g.id, title: g.title ?? `Group ${g.id}` }));
}

/**
 * Fetches tower data for a specific group. Use when user has selected a district.
 */
export async function getTowerDataForGroup(
  groupId: number,
  userId: number
): Promise<TowerData> {
  const membershipsRes = await apiClient.get<MembershipItem[]>(
    `/api/v1/groups/${groupId}/memberships`
  );
  const memberships = membershipsRes.data ?? [];
  const myMembership = memberships.find((m) => m.user?.id === userId);
  if (!myMembership) {
    throw new Error('Not a member of this group');
  }

  const membershipId = myMembership.id;

  const [groupShowRes, activeStackRes, integrityRes] = await Promise.all([
    apiClient.get<GroupShowResponse>(`/api/v1/groups/${groupId}`),
    apiClient.get<ActiveStackItem[]>(
      `/api/v1/groups/${groupId}/memberships/${membershipId}/active-stack`
    ),
    apiClient.get<IntegrityResponse>(
      `/api/v1/groups/${groupId}/memberships/${membershipId}/integrity`
    ),
  ]);

  const groupData = groupShowRes.data;
  const activeStackItems = activeStackRes.data ?? [];
  const integrityScore = integrityRes.data?.integrity_score;

  const user: User = {
    id: myMembership.user.id,
    email: myMembership.user.email ?? '',
    username: myMembership.user.username,
    avatar_url: myMembership.user.avatar_url ?? null,
  };

  const steps = mapActiveStackToGroupSteps(activeStackItems);

  const towerGroup: Group = {
    id: groupData!.id,
    title: groupData!.title,
    start_date: groupData!.start_date,
    rules: (groupData!.rules as Record<string, unknown>) ?? {},
    integrity_score:
      integrityScore != null ? String(integrityScore) : String(groupData!.integrity_score ?? '100'),
  };

  return {
    user,
    group: towerGroup,
    steps,
  };
}

/**
 * Fetches the current user's tower data: first group where they're a member.
 * Use when no district is selected yet.
 */
export async function getTowerData(userId: number): Promise<TowerData> {
  const groupsRes = await apiClient.get<GroupsIndexResponse[]>('/api/v1/groups');
  const groups = groupsRes.data;
  if (!groups?.length) {
    throw new Error('No groups found');
  }

  // Find the first group where the current user is a member (index can return public groups we're not in)
  let groupId: number | undefined;
  let myMembership: MembershipItem | undefined;
  for (const g of groups) {
    const membershipsRes = await apiClient.get<MembershipItem[]>(
      `/api/v1/groups/${g.id}/memberships`
    );
    const memberships = membershipsRes.data ?? [];
    myMembership = memberships.find((m) => m.user?.id === userId);
    if (myMembership) {
      groupId = g.id;
      break;
    }
  }
  if (!myMembership || groupId == null) {
    throw new Error('Not a member of any group');
  }

  const membershipId = myMembership.id;

  const [groupShowRes, activeStackRes, integrityRes] = await Promise.all([
    apiClient.get<GroupShowResponse>(`/api/v1/groups/${groupId}`),
    apiClient.get<ActiveStackItem[]>(
      `/api/v1/groups/${groupId}/memberships/${membershipId}/active-stack`
    ),
    apiClient.get<IntegrityResponse>(
      `/api/v1/groups/${groupId}/memberships/${membershipId}/integrity`
    ),
  ]);

  const groupData = groupShowRes.data;
  const activeStackItems = activeStackRes.data ?? [];
  const integrityScore = integrityRes.data?.integrity_score;

  const user: User = {
    id: myMembership.user.id,
    email: myMembership.user.email ?? '',
    username: myMembership.user.username,
    avatar_url: myMembership.user.avatar_url ?? null,
  };

  const steps = mapActiveStackToGroupSteps(activeStackItems);

  const towerGroup: Group = {
    id: groupData!.id,
    title: groupData!.title,
    start_date: groupData!.start_date,
    rules: (groupData!.rules as Record<string, unknown>) ?? {},
    integrity_score:
      integrityScore != null ? String(integrityScore) : String(groupData!.integrity_score ?? '100'),
  };

  return {
    user,
    group: towerGroup,
    steps,
  };
}

function mapActiveStackToGroupSteps(items: ActiveStackItem[]): GroupStep[] {
  if (!items.length) return [];

  const sorted = [...items].sort(
    (a, b) => b.group_step.position - a.group_step.position
  );
  // Among in-period steps, first not completed_today is pending, rest missed
  const firstPendingIndex = sorted.findIndex(
    (i) => i.in_active_period !== false && !i.completed_today
  );

  return sorted.map((item, index) => {
    let status: GroupStep['status'] = 'completed';
    if (item.in_active_period === false) {
      status = 'pending'; // future step
    } else if (!item.completed_today) {
      status = firstPendingIndex === index ? 'pending' : 'missed';
    }
    return {
      id: item.group_step.id,
      title: item.group_step.title,
      position: item.group_step.position,
      requirements: item.group_step.requirements ?? {},
      status,
      today_log_id: item.today_log_id ?? null,
    };
  });
}
