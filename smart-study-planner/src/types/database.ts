// Replace with output of: npx supabase gen types typescript --project-id YOUR_ID > src/types/database.ts
export type Json =
  | string | number | boolean | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          timezone: string;
          preferred_study_days: number[];
          preferred_window_start: string | null;
          preferred_window_end: string | null;
          theme: string;
          onboarded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
      study_plans: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          start_date: string;
          target_end_date: string | null;
          expected_end_date: string | null;
          daily_available_minutes: number;
          weekly_off_days: number[];
          study_window_start: string | null;
          study_window_end: string | null;
          timezone: string;
          status: 'active' | 'paused' | 'completed' | 'archived';
          paused_at: string | null;
          completed_at: string | null;
          archived_at: string | null;
          generation_summary: Json | null;
          schedule_assumptions: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['study_plans']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['study_plans']['Row']>;
      };
      study_plan_topics: {
        Row: {
          id: string;
          plan_id: string;
          user_id: string;
          name: string;
          position: number;
          priority: 'high' | 'medium' | 'low';
          difficulty: 'easy' | 'medium' | 'hard';
          learning_minutes: number;
          revision_minutes: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['study_plan_topics']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['study_plan_topics']['Row']>;
      };
      revision_intervals: {
        Row: {
          id: string;
          plan_id: string;
          user_id: string;
          topic_id: string | null;
          label: string;
          kind: 'hours' | 'days';
          offset_minutes: number;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['revision_intervals']['Row'], 'id' | 'created_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['revision_intervals']['Row']>;
      };
      study_sessions: {
        Row: {
          id: string;
          plan_id: string;
          topic_id: string;
          user_id: string;
          kind: 'learning' | 'revision';
          revision_index: number | null;
          revision_label: string | null;
          scheduled_date: string;
          scheduled_start: string | null;
          due_at: string | null;
          estimated_minutes: number;
          status: 'pending' | 'completed' | 'skipped' | 'overdue';
          completed_at: string | null;
          actual_minutes: number | null;
          anchor_session_id: string | null;
          original_scheduled_date: string | null;
          reschedule_reason: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['study_sessions']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Database['public']['Tables']['study_sessions']['Row']>;
      };
      study_session_logs: {
        Row: {
          id: number;
          session_id: string;
          user_id: string;
          action: string;
          before: Json | null;
          after: Json | null;
          note: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['study_session_logs']['Row'], 'id' | 'created_at'> & { id?: number };
        Update: Partial<Database['public']['Tables']['study_session_logs']['Row']>;
      };
      study_plan_changes: {
        Row: {
          id: number;
          plan_id: string;
          user_id: string;
          change_type: string;
          payload: Json | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['study_plan_changes']['Row'], 'id' | 'created_at'> & { id?: number };
        Update: Partial<Database['public']['Tables']['study_plan_changes']['Row']>;
      };
      user_study_preferences: {
        Row: {
          user_id: string;
          default_daily_minutes: number;
          default_learning_minutes: number;
          default_revision_minutes: number;
          default_intervals: string[];
          default_off_days: number[];
          reminders_enabled: boolean;
          reminder_lead_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['user_study_preferences']['Row']> & { user_id: string };
        Update: Partial<Database['public']['Tables']['user_study_preferences']['Row']>;
      };
    };
    Views: {
      plan_progress: {
        Row: {
          plan_id: string;
          user_id: string;
          name: string;
          status: string;
          start_date: string;
          expected_end_date: string | null;
          total_topics: number;
          completed_topics: number;
          total_revisions: number;
          completed_revisions: number;
          pending_tasks: number;
          overdue_tasks: number;
          total_tasks: number;
          completed_tasks: number;
          total_estimated_minutes: number;
          completed_minutes: number;
        };
      };
    };
    Functions: {
      create_plan_with_sessions: {
        Args: {
          p_plan: Json;
          p_topics: Json;
          p_intervals: Json;
          p_sessions: Json;
        };
        Returns: string;
      };
      effective_session_status: {
        Args: { p_status: string; p_scheduled_date: string; p_timezone?: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};