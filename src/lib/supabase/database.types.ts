export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          headline: string | null;
          avatar_url: string | null;
          bio: string | null;
          college: string | null;
          identity_key: string | null;
          identity_key_changed_at: string | null;
          github_url: string | null;
          linkedin_url: string | null;
          portfolio_url: string | null;
          skills: string[] | null;
          role: 'member' | 'moderator' | 'admin';
          reputation_points: number;
          problems_solved: number;
          streak_days: number;
          is_flagged_for_ai: boolean | null;
          ai_flags_count: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
        Relationships: [];
      };
      custom_problems: {
        Row: {
          id: string;
          slug: string;
          title: string;
          difficulty: 'Easy' | 'Medium' | 'Hard';
          category: string;
          companies: string[];
          description: string;
          examples: Json;
          constraints: string[];
          starter_code: Json;
          acceptance: string;
          author_name: string;
          created_by: string | null;
          impact_score: number;
          status: string;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['custom_problems']['Row']> & {
          id: string;
          slug: string;
          title: string;
          description: string;
        };
        Update: Partial<Database['public']['Tables']['custom_problems']['Row']>;
        Relationships: [];
      };
      user_solved_problems: {
        Row: {
          id: string;
          user_id: string;
          problem_id: string;
          solved_at: string;
        };
        Insert: { user_id: string; problem_id: string; solved_at?: string };
        Update: Partial<{ user_id: string; problem_id: string; solved_at: string }>;
        Relationships: [];
      };
      user_preferences: {
        Row: {
          user_id: string;
          theme: string;
          email_notifications: boolean;
          contest_reminders: boolean;
          show_college: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['user_preferences']['Row']> & { user_id: string };
        Update: Partial<Database['public']['Tables']['user_preferences']['Row']>;
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          description: string | null;
          group_type: string;
          leader_id: string | null;
          avatar_url: string | null;
          practice_topics: string[] | null;
          member_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['groups']['Row']> & { name: string };
        Update: Partial<Database['public']['Tables']['groups']['Row']>;
        Relationships: [];
      };
      group_members: {
        Row: {
          id: string;
          group_id: string;
          user_id: string;
          role: string;
          joined_at: string;
        };
        Insert: { group_id: string; user_id: string; role?: string };
        Update: Partial<{ role: string }>;
        Relationships: [];
      };
      contests: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          group_id: string | null;
          created_by: string | null;
          start_time: string;
          end_time: string;
          duration_minutes: number;
          status: 'upcoming' | 'live' | 'ended';
          target_type: 'all' | 'selected_friends';
          invited_user_ids: string[];
          problem_ids: string[];
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['contests']['Row']> & {
          title: string;
          end_time: string;
        };
        Update: Partial<Database['public']['Tables']['contests']['Row']>;
        Relationships: [];
      };
      user_assessment_results: {
        Row: {
          id: string;
          user_id: string;
          contest_id: string;
          contest_title: string;
          score: number;
          max_score: number;
          base_score: number;
          penalty_points: number;
          passed_cases: number;
          total_cases: number;
          tab_violations: number;
          ai_violations: number;
          status: string;
          question_scores: Json;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['user_assessment_results']['Row']> & {
          contest_id: string;
          contest_title: string;
          score: number;
          max_score: number;
          base_score: number;
          passed_cases: number;
          total_cases: number;
        };
        Update: Partial<Database['public']['Tables']['user_assessment_results']['Row']>;
        Relationships: [];
      };
      proctor_incidents: {
        Row: {
          id: string;
          user_id: string;
          contest_id: string;
          contest_title: string;
          violations: Json;
          organizers: Json;
          required_approval_percent: number;
          is_dismissed: boolean;
          dismissed_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['proctor_incidents']['Row']> & {
          contest_id: string;
          contest_title: string;
        };
        Update: Partial<Database['public']['Tables']['proctor_incidents']['Row']>;
        Relationships: [];
      };
      course_governance_roles: {
        Row: {
          user_id: string;
          role: string;
          is_locked: boolean;
          appointed_by: string | null;
          display_name: string | null;
          username: string | null;
          term_year: string | null;
          term_start: string | null;
          term_end: string | null;
          claimed_at: string;
        };
        Insert: Partial<Database['public']['Tables']['course_governance_roles']['Row']> & {
          user_id: string;
          role: string;
        };
        Update: Partial<Database['public']['Tables']['course_governance_roles']['Row']>;
        Relationships: [];
      };
      custom_micro_courses: {
        Row: {
          id: string;
          slug: string;
          program_type: 'gate' | 'dsa';
          title: string;
          subject_label: string;
          description: string;
          source_url: string;
          authority_tier: string;
          topics: Json;
          verification_checks: Json;
          status: 'pending_approval' | 'approved' | 'rejected';
          submitted_by: string | null;
          submitted_by_name: string | null;
          reviewed_by: string | null;
          review_note: string | null;
          created_at: string;
          reviewed_at: string | null;
        };
        Insert: Partial<Database['public']['Tables']['custom_micro_courses']['Row']> & {
          id: string;
          slug: string;
          title: string;
          subject_label: string;
          description: string;
          source_url: string;
          authority_tier: string;
        };
        Update: Partial<Database['public']['Tables']['custom_micro_courses']['Row']>;
        Relationships: [];
      };
      community_reports: {
        Row: {
          id: string;
          category: string;
          target_title: string;
          details: string;
          status: string;
          reporter_id: string | null;
          reporter_name: string;
          resolved_by: string | null;
          resolved_by_name: string | null;
          resolution_note: string | null;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: Partial<Database['public']['Tables']['community_reports']['Row']> & {
          id: string;
          category: string;
          target_title: string;
          details: string;
          reporter_name: string;
        };
        Update: Partial<Database['public']['Tables']['community_reports']['Row']>;
        Relationships: [];
      };
      governance_audit_logs: {
        Row: {
          id: string;
          action: string;
          actor_id: string | null;
          actor_name: string;
          target_label: string;
          details: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['governance_audit_logs']['Row']> & {
          id: string;
          action: string;
          actor_name: string;
          target_label: string;
        };
        Update: Partial<Database['public']['Tables']['governance_audit_logs']['Row']>;
        Relationships: [];
      };
      problem_hidden_tests: {
        Row: {
          id: string;
          problem_slug: string;
          case_order: number;
          input_json: Json;
          expected_json: Json;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['problem_hidden_tests']['Row']> & {
          problem_slug: string;
          input_json: Json;
          expected_json: Json;
        };
        Update: Partial<Database['public']['Tables']['problem_hidden_tests']['Row']>;
        Relationships: [];
      };
      problem_solutions: {
        Row: {
          id: string;
          problem_slug: string;
          language: string;
          source_code: string;
          complexity_note: string | null;
          is_published: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['problem_solutions']['Row']> & {
          problem_slug: string;
          language: string;
          source_code: string;
        };
        Update: Partial<Database['public']['Tables']['problem_solutions']['Row']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      delete_my_account: {
        Args: Record<string, never>;
        Returns: {
          deleted: boolean;
          deleted_public: boolean;
          deleted_auth: boolean;
          user_id: string;
        };
      };
      get_user_public_solved_count: {
        Args: { target_user_id: string };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
