export type ProjectStatus = "planning" | "active" | "on_hold" | "completed" | "archived";
export type TaskStatus = "open" | "in_progress" | "blocked" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type MeetingStatus = "scheduled" | "transcript_uploaded" | "processing" | "processed" | "failed";
export type HealthStatus = "healthy" | "needs_attention" | "at_risk";

export interface Project {
  id: string;
  name: string;
  code: string | null;
  client_name: string | null;
  status: ProjectStatus;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export interface Meeting {
  id: string;
  project_id: string;
  title: string;
  meeting_date: string;
  status: MeetingStatus;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  owner_id: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}

export interface Decision {
  id: string;
  project_id: string;
  decision: string;
  rationale: string | null;
  decided_by: string | null;
  decided_at: string;
}

export interface CrmNote {
  id: string;
  project_id: string;
  client_name: string | null;
  note: string;
  created_at: string;
}

export interface ProjectHealth {
  project_id: string;
  score: number;
  status: HealthStatus;
  task_completion_rate: number;
  overdue_task_count: number;
  open_risk_count: number;
}

export type ScheduleCategory = "phase" | "milestone";
export type ScheduleStatus = "pending" | "in_progress" | "done";

export interface ScheduleItem {
  id: string;
  project_id: string;
  category: ScheduleCategory;
  name: string;
  sort_order: number;
  baseline_start: string | null;
  baseline_end: string | null;
  current_start: string | null;
  current_end: string | null;
  percent_done: number;
  status: ScheduleStatus;
  milestone_date: string | null;
  requires_signoff: boolean;
  detail: string | null;
}

export type ContactKind = "org" | "person" | "authority";

export interface CrmContact {
  id: string;
  project_id: string;
  name: string;
  role_title: string | null;
  kind: ContactKind;
  last_activity_date: string | null;
  last_activity_note: string | null;
  next_action: string | null;
  next_action_date: string | null;
  projects?: { name: string } | null;
}

export interface Notification {
  id: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
}
