export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          access_all_divisions: boolean
          additional_division_ids: string[]
          cash_collection_division_ids: string[]
          cash_collection_enabled: boolean
          created_at: string | null
          created_by: string | null
          division_id: string
          full_name: string | null
          id: string
          is_active: boolean | null
          is_read_only: boolean
          password_hash: string | null
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_all_divisions?: boolean
          additional_division_ids?: string[]
          cash_collection_division_ids?: string[]
          cash_collection_enabled?: boolean
          created_at?: string | null
          created_by?: string | null
          division_id: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_read_only?: boolean
          password_hash?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          access_all_divisions?: boolean
          additional_division_ids?: string[]
          cash_collection_division_ids?: string[]
          cash_collection_enabled?: boolean
          created_at?: string | null
          created_by?: string | null
          division_id?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_read_only?: boolean
          password_hash?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admins_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_auth: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          last_login_at: string | null
          mobile: string
          password_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          last_login_at?: string | null
          mobile: string
          password_hash: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          last_login_at?: string | null
          mobile?: string
          password_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_auth_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: true
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_complaints: {
        Row: {
          admin_remarks: string | null
          agent_id: string
          complaint_text: string
          created_at: string
          id: string
          resolved_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_remarks?: string | null
          agent_id: string
          complaint_text: string
          created_at?: string
          id?: string
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_remarks?: string | null
          agent_id?: string
          complaint_text?: string
          created_at?: string
          id?: string
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_complaints_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_custom_team: {
        Row: {
          created_at: string
          id: string
          member_agent_id: string
          owner_agent_id: string
          parent_member_agent_id: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_agent_id: string
          owner_agent_id: string
          parent_member_agent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          member_agent_id?: string
          owner_agent_id?: string
          parent_member_agent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_custom_team_member_agent_id_fkey"
            columns: ["member_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_custom_team_owner_agent_id_fkey"
            columns: ["owner_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_custom_team_parent_member_agent_id_fkey"
            columns: ["parent_member_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_direct_customers: {
        Row: {
          address: string | null
          agent_id: string
          created_at: string
          id: string
          is_outside: boolean
          mobile: string
          name: string
          notes: string | null
          panchayath_id: string | null
          updated_at: string
          ward: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          agent_id: string
          created_at?: string
          id?: string
          is_outside?: boolean
          mobile: string
          name: string
          notes?: string | null
          panchayath_id?: string | null
          updated_at?: string
          ward?: string | null
        }
        Update: {
          address?: string | null
          agent_id?: string
          created_at?: string
          id?: string
          is_outside?: boolean
          mobile?: string
          name?: string
          notes?: string | null
          panchayath_id?: string | null
          updated_at?: string
          ward?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_direct_customers_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_direct_customers_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_project_members: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          project_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_project_members_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "agent_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_project_notes: {
        Row: {
          body: string
          created_at: string
          id: string
          project_id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          project_id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          project_id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_project_notes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "agent_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_project_todos: {
        Row: {
          created_at: string
          id: string
          is_done: boolean
          project_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_done?: boolean
          project_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_done?: boolean
          project_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_project_todos_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "agent_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_projects: {
        Row: {
          agent_id: string
          budget_plan: string
          created_at: string
          elife_share: number
          entity: string
          id: string
          logo_url: string | null
          model: string
          own_share: number
          plan_description: string | null
          project_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          budget_plan: string
          created_at?: string
          elife_share?: number
          entity: string
          id?: string
          logo_url?: string | null
          model: string
          own_share?: number
          plan_description?: string | null
          project_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          budget_plan?: string
          created_at?: string
          elife_share?: number
          entity?: string
          id?: string
          logo_url?: string | null
          model?: string
          own_share?: number
          plan_description?: string | null
          project_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_projects_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_registration_applications: {
        Row: {
          admin_note: string | null
          applicant_age: number
          applicant_mobile: string
          applicant_name: string
          approved_agent_id: string | null
          created_at: string
          education_qualification: string
          id: string
          panchayath_id: string
          parent_agent_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          role: string
          status: string
          updated_at: string
          ward: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          applicant_age: number
          applicant_mobile: string
          applicant_name: string
          approved_agent_id?: string | null
          created_at?: string
          education_qualification: string
          id?: string
          panchayath_id: string
          parent_agent_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role: string
          status?: string
          updated_at?: string
          ward: string
        }
        Update: {
          admin_note?: string | null
          applicant_age?: number
          applicant_mobile?: string
          applicant_name?: string
          approved_agent_id?: string | null
          created_at?: string
          education_qualification?: string
          id?: string
          panchayath_id?: string
          parent_agent_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role?: string
          status?: string
          updated_at?: string
          ward?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_registration_applications_approved_agent_id_fkey"
            columns: ["approved_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_applications_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_applications_parent_agent_id_fkey"
            columns: ["parent_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_applications_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_roles"
            referencedColumns: ["key"]
          },
        ]
      }
      agent_registration_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          panchayath_id: string | null
          target_role: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          panchayath_id?: string | null
          target_role: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          panchayath_id?: string | null
          target_role?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_registration_campaigns_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_campaigns_target_role_fkey"
            columns: ["target_role"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_roles"
            referencedColumns: ["key"]
          },
        ]
      }
      agent_registration_questions: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          question_text: string
          question_type: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          question_text: string
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          question_text?: string
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_registration_questions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "agent_registration_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_registration_submissions: {
        Row: {
          admin_note: string | null
          answers: NonNullable<Json>
          applicant_mobile: string
          applicant_name: string
          approved_agent_id: string | null
          campaign_id: string
          created_at: string
          id: string
          panchayath_id: string
          parent_agent_id: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          ward: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          answers?: NonNullable<Json>
          applicant_mobile: string
          applicant_name: string
          approved_agent_id?: string | null
          campaign_id: string
          created_at?: string
          id?: string
          panchayath_id: string
          parent_agent_id?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          ward: string
        }
        Update: {
          admin_note?: string | null
          answers?: NonNullable<Json>
          applicant_mobile?: string
          applicant_name?: string
          approved_agent_id?: string | null
          campaign_id?: string
          created_at?: string
          id?: string
          panchayath_id?: string
          parent_agent_id?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          ward?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_registration_submissions_approved_agent_id_fkey"
            columns: ["approved_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_submissions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "agent_registration_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_submissions_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_registration_submissions_parent_agent_id_fkey"
            columns: ["parent_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_wallet_transactions: {
        Row: {
          agent_id: string
          amount: number
          created_at: string
          created_by: string | null
          description: string | null
          from_date: string | null
          id: string
          to_date: string | null
          transaction_type: string
          transfer_date: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          from_date?: string | null
          id?: string
          to_date?: string | null
          transaction_type?: string
          transfer_date: string
        }
        Update: {
          agent_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          from_date?: string | null
          id?: string
          to_date?: string | null
          transaction_type?: string
          transfer_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_wallet_transactions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_work_logs: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          updated_at: string
          work_date: string
          work_details: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          updated_at?: string
          work_date?: string
          work_details?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          work_date?: string
          work_details?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_work_logs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_collections: {
        Row: {
          amount: number
          collected_by: string
          collected_by_name: string | null
          created_at: string
          division_id: string
          id: string
          member_id: string | null
          mobile: string
          notes: string | null
          panchayath_id: string | null
          panchayath_name: string | null
          person_name: string
          receipt_number: string | null
          status: Database["public"]["Enums"]["cash_collection_status"]
          submitted_at: string | null
          submitted_by: string | null
          submitted_by_name: string | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          verified_by_name: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          collected_by: string
          collected_by_name?: string | null
          created_at?: string
          division_id: string
          id?: string
          member_id?: string | null
          mobile: string
          notes?: string | null
          panchayath_id?: string | null
          panchayath_name?: string | null
          person_name: string
          receipt_number?: string | null
          status?: Database["public"]["Enums"]["cash_collection_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          submitted_by_name?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          verified_by_name?: string | null
        }
        Update: {
          amount?: number
          collected_by?: string
          collected_by_name?: string | null
          created_at?: string
          division_id?: string
          id?: string
          member_id?: string | null
          mobile?: string
          notes?: string | null
          panchayath_id?: string | null
          panchayath_name?: string | null
          person_name?: string
          receipt_number?: string | null
          status?: Database["public"]["Enums"]["cash_collection_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          submitted_by_name?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          verified_by_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_collections_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_collections_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_collections_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      clusters: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          name_ml: string | null
          panchayath_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_ml?: string | null
          panchayath_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_ml?: string | null
          panchayath_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clusters_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      deleted_agents_archive: {
        Row: {
          agent_data: NonNullable<Json>
          agent_id: string
          agent_mobile: string | null
          agent_name: string | null
          agent_role: string | null
          child_agent_ids: string[]
          deleted_at: string
          deleted_by: string | null
          id: string
          related_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          agent_data: NonNullable<Json>
          agent_id: string
          agent_mobile?: string | null
          agent_name?: string | null
          agent_role?: string | null
          child_agent_ids?: string[]
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          related_data?: NonNullable<Json>
        }
        Update: {
          agent_data?: NonNullable<Json>
          agent_id?: string
          agent_mobile?: string | null
          agent_name?: string | null
          agent_role?: string | null
          child_agent_ids?: string[]
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          related_data?: NonNullable<Json>
        }
        Relationships: []
      }
      department_members: {
        Row: {
          agent_id: string
          can_view_all: boolean
          created_at: string
          department_id: string
          id: string
          is_active: boolean
          member_role: string
          pin_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          can_view_all?: boolean
          created_at?: string
          department_id: string
          id?: string
          is_active?: boolean
          member_role?: string
          pin_hash: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          can_view_all?: boolean
          created_at?: string
          department_id?: string
          id?: string
          is_active?: boolean
          member_role?: string
          pin_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "department_members_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      department_plans: {
        Row: {
          created_at: string
          created_by_member_id: string | null
          department_id: string
          description: string | null
          id: string
          is_public: boolean
          remarks: string | null
          status: string
          target_date: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_member_id?: string | null
          department_id: string
          description?: string | null
          id?: string
          is_public?: boolean
          remarks?: string | null
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_member_id?: string | null
          department_id?: string
          description?: string | null
          id?: string
          is_public?: boolean
          remarks?: string | null
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      department_tasks: {
        Row: {
          assigned_agent_id: string
          completed_at: string | null
          created_at: string
          created_by_member_id: string | null
          department_id: string
          description: string | null
          due_date: string | null
          id: string
          remarks: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_agent_id: string
          completed_at?: string | null
          created_at?: string
          created_by_member_id?: string | null
          department_id: string
          description?: string | null
          due_date?: string | null
          id?: string
          remarks?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_agent_id?: string
          completed_at?: string | null
          created_at?: string
          created_by_member_id?: string | null
          department_id?: string
          description?: string | null
          due_date?: string | null
          id?: string
          remarks?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      department_todos: {
        Row: {
          completed_at: string | null
          completed_by_member_id: string | null
          created_at: string
          created_by_member_id: string | null
          department_id: string
          description: string | null
          due_date: string | null
          id: string
          is_completed: boolean
          is_public: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completed_by_member_id?: string | null
          created_at?: string
          created_by_member_id?: string | null
          department_id: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean
          is_public?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          completed_by_member_id?: string | null
          created_at?: string
          created_by_member_id?: string | null
          department_id?: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean
          is_public?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      department_work_logs: {
        Row: {
          created_at: string
          created_by_member_id: string | null
          department_id: string
          id: string
          is_public: boolean
          member_id: string
          updated_at: string
          work_date: string
          work_details: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_member_id?: string | null
          department_id: string
          id?: string
          is_public?: boolean
          member_id: string
          updated_at?: string
          work_date?: string
          work_details?: string
        }
        Update: {
          created_at?: string
          created_by_member_id?: string | null
          department_id?: string
          id?: string
          is_public?: boolean
          member_id?: string
          updated_at?: string
          work_date?: string
          work_details?: string
        }
        Relationships: [
          {
            foreignKeyName: "department_work_logs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "department_work_logs_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "department_members"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      districts: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          state: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          state: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          state?: string
        }
        Relationships: []
      }
      divisions: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          name_ml: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_ml?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_ml?: string | null
        }
        Relationships: []
      }
      members: {
        Row: {
          added_by: string | null
          cluster_id: string
          created_at: string | null
          division_id: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean | null
          panchayath_id: string
          phone: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          cluster_id: string
          created_at?: string | null
          division_id: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean | null
          panchayath_id: string
          phone?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          added_by?: string | null
          cluster_id?: string
          created_at?: string | null
          division_id?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean | null
          panchayath_id?: string
          phone?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "members_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      old_payments: {
        Row: {
          approved_by: string | null
          approved_date: string | null
          batch_id: string | null
          category: string | null
          created_at: string
          fee_paid: number | null
          id: string
          mobile: string
          name: string
          raw_data: Json | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          approved_date?: string | null
          batch_id?: string | null
          category?: string | null
          created_at?: string
          fee_paid?: number | null
          id?: string
          mobile?: string
          name?: string
          raw_data?: Json | null
          uploaded_by?: string | null
        }
        Update: {
          approved_by?: string | null
          approved_date?: string | null
          batch_id?: string | null
          category?: string | null
          created_at?: string
          fee_paid?: number | null
          id?: string
          mobile?: string
          name?: string
          raw_data?: Json | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      panchayath_notes: {
        Row: {
          author_mobile: string | null
          author_name: string | null
          created_at: string
          id: string
          note: string
          note_date: string
          panchayath_id: string
          updated_at: string
          ward_number: string | null
        }
        ComputedFields: never
        Insert: {
          author_mobile?: string | null
          author_name?: string | null
          created_at?: string
          id?: string
          note: string
          note_date?: string
          panchayath_id: string
          updated_at?: string
          ward_number?: string | null
        }
        Update: {
          author_mobile?: string | null
          author_name?: string | null
          created_at?: string
          id?: string
          note?: string
          note_date?: string
          panchayath_id?: string
          updated_at?: string
          ward_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_notes_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_office_announcements: {
        Row: {
          author_agent_id: string
          body: string
          created_at: string
          id: string
          is_published: boolean
          panchayath_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_agent_id: string
          body: string
          created_at?: string
          id?: string
          is_published?: boolean
          panchayath_id: string
          title: string
          updated_at?: string
        }
        Update: {
          author_agent_id?: string
          body?: string
          created_at?: string
          id?: string
          is_published?: boolean
          panchayath_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_office_announcements_author_agent_id_fkey"
            columns: ["author_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_office_announcements_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_office_attendance: {
        Row: {
          agent_id: string
          check_in_at: string
          created_at: string
          id: string
          updated_at: string
          work_date: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          check_in_at?: string
          created_at?: string
          id?: string
          updated_at?: string
          work_date: string
        }
        Update: {
          agent_id?: string
          check_in_at?: string
          created_at?: string
          id?: string
          updated_at?: string
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_office_attendance_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_office_magic_word_views: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          magic_word_id: string
          seen_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          magic_word_id: string
          seen_at?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          magic_word_id?: string
          seen_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_office_magic_word_views_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_office_magic_word_views_magic_word_id_fkey"
            columns: ["magic_word_id"]
            isOneToOne: false
            referencedRelation: "panchayath_virtual_office_magic_words"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_office_magic_words: {
        Row: {
          author_admin_id: string | null
          author_agent_id: string | null
          author_user_id: string | null
          body: string
          content_type: string
          created_at: string
          id: string
          image_url: string | null
          panchayath_id: string
          title: string
          updated_at: string
          word_date: string
        }
        ComputedFields: never
        Insert: {
          author_admin_id?: string | null
          author_agent_id?: string | null
          author_user_id?: string | null
          body: string
          content_type?: string
          created_at?: string
          id?: string
          image_url?: string | null
          panchayath_id: string
          title: string
          updated_at?: string
          word_date: string
        }
        Update: {
          author_admin_id?: string | null
          author_agent_id?: string | null
          author_user_id?: string | null
          body?: string
          content_type?: string
          created_at?: string
          id?: string
          image_url?: string | null
          panchayath_id?: string
          title?: string
          updated_at?: string
          word_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_office_magic_words_author_admin_id_fkey"
            columns: ["author_admin_id"]
            isOneToOne: false
            referencedRelation: "admins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_office_magic_words_author_agent_id_fkey"
            columns: ["author_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_office_magic_words_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_office_public: {
        Row: {
          code: string | null
          district: string | null
          office_manager_mobile: string | null
          office_manager_name: string | null
          office_manager_role: string | null
          office_manager_ward: string | null
          office_secretary_mobile: string | null
          office_secretary_name: string | null
          office_secretary_role: string | null
          office_secretary_ward: string | null
          panchayath_id: string
          panchayath_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          district?: string | null
          office_manager_mobile?: string | null
          office_manager_name?: string | null
          office_manager_role?: string | null
          office_manager_ward?: string | null
          office_secretary_mobile?: string | null
          office_secretary_name?: string | null
          office_secretary_role?: string | null
          office_secretary_ward?: string | null
          panchayath_id: string
          panchayath_name: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          district?: string | null
          office_manager_mobile?: string | null
          office_manager_name?: string | null
          office_manager_role?: string | null
          office_manager_ward?: string | null
          office_secretary_mobile?: string | null
          office_secretary_name?: string | null
          office_secretary_role?: string | null
          office_secretary_ward?: string | null
          panchayath_id?: string
          panchayath_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_office_public_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: true
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayath_virtual_offices: {
        Row: {
          assigned_by: string | null
          created_at: string
          office_manager_agent_id: string | null
          office_secretary_agent_id: string | null
          panchayath_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          office_manager_agent_id?: string | null
          office_secretary_agent_id?: string | null
          panchayath_id: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          office_manager_agent_id?: string | null
          office_secretary_agent_id?: string | null
          panchayath_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "panchayath_virtual_offices_office_manager_agent_id_fkey"
            columns: ["office_manager_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_offices_office_secretary_agent_id_fkey"
            columns: ["office_secretary_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panchayath_virtual_offices_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: true
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      panchayaths: {
        Row: {
          code: string | null
          created_at: string | null
          district: string | null
          id: string
          is_active: boolean | null
          name: string
          name_ml: string | null
          state: string | null
          ward: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string | null
          district?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_ml?: string | null
          state?: string | null
          ward?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string | null
          district?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_ml?: string | null
          state?: string | null
          ward?: string | null
        }
        Relationships: []
      }
      payout_commission_rates: {
        Row: {
          id: string
          percentage: number
          role: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          percentage?: number
          role: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          percentage?: number
          role?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pennyekart_agent_roles: {
        Row: {
          color: string | null
          created_at: string
          is_active: boolean
          is_system: boolean
          key: string
          name: string
          name_ml: string | null
          parent_key: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          is_active?: boolean
          is_system?: boolean
          key: string
          name: string
          name_ml?: string | null
          parent_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          is_active?: boolean
          is_system?: boolean
          key?: string
          name?: string
          name_ml?: string | null
          parent_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pennyekart_agent_roles_parent_key_fkey"
            columns: ["parent_key"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_roles"
            referencedColumns: ["key"]
          },
        ]
      }
      pennyekart_agent_task_feedback: {
        Row: {
          agent_id: string
          created_at: string
          feedback_by: string | null
          id: string
          remarks: string | null
          status: string
          task_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          feedback_by?: string | null
          id?: string
          remarks?: string | null
          status?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          feedback_by?: string | null
          id?: string
          remarks?: string | null
          status?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pennyekart_agent_task_feedback_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pennyekart_agent_task_feedback_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      pennyekart_agent_tasks: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          panchayath_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          panchayath_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          panchayath_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pennyekart_agent_tasks_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      pennyekart_agents: {
        Row: {
          age: number | null
          created_at: string | null
          created_by: string | null
          customer_count: number | null
          education_qualification: string | null
          id: string
          is_active: boolean | null
          mobile: string
          name: string
          panchayath_id: string
          parent_agent_id: string | null
          responsible_panchayath_ids: string[] | null
          responsible_wards: string[] | null
          role: string
          updated_at: string | null
          ward: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          created_at?: string | null
          created_by?: string | null
          customer_count?: number | null
          education_qualification?: string | null
          id?: string
          is_active?: boolean | null
          mobile: string
          name: string
          panchayath_id: string
          parent_agent_id?: string | null
          responsible_panchayath_ids?: string[] | null
          responsible_wards?: string[] | null
          role: string
          updated_at?: string | null
          ward: string
        }
        Update: {
          age?: number | null
          created_at?: string | null
          created_by?: string | null
          customer_count?: number | null
          education_qualification?: string | null
          id?: string
          is_active?: boolean | null
          mobile?: string
          name?: string
          panchayath_id?: string
          parent_agent_id?: string | null
          responsible_panchayath_ids?: string[] | null
          responsible_wards?: string[] | null
          role?: string
          updated_at?: string | null
          ward?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_pennyekart_agents_role"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_roles"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "pennyekart_agents_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pennyekart_agents_parent_agent_id_fkey"
            columns: ["parent_agent_id"]
            isOneToOne: false
            referencedRelation: "pennyekart_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      pennyekart_categories: {
        Row: {
          category_type: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          item_count: string | null
          margin_percentage: number
          name: string
          sort_order: number
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          category_type?: string | null
          icon?: string | null
          id: string
          image_url?: string | null
          is_active?: boolean
          item_count?: string | null
          margin_percentage?: number
          name: string
          sort_order?: number
          synced_at?: string
        }
        Update: {
          category_type?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          item_count?: string | null
          margin_percentage?: number
          name?: string
          sort_order?: number
          synced_at?: string
        }
        Relationships: []
      }
      pennyekart_orders: {
        Row: {
          collected_amount: number
          cost_amount: number
          customer_name: string | null
          customer_phone: string | null
          delivery: string | null
          delivery_address: string | null
          district: string | null
          godown: string | null
          godown_type: string | null
          id: string
          items: Json | null
          net_profit: number
          panchayath_name: string | null
          payment_method: string | null
          profit_amount: number
          raw_data: Json | null
          self_pickup: string | null
          source_created_at: string | null
          status: string | null
          synced_at: string
          total_amount: number
          uploaded_at: string | null
          ward: string | null
        }
        ComputedFields: never
        Insert: {
          collected_amount?: number
          cost_amount?: number
          customer_name?: string | null
          customer_phone?: string | null
          delivery?: string | null
          delivery_address?: string | null
          district?: string | null
          godown?: string | null
          godown_type?: string | null
          id: string
          items?: Json | null
          net_profit?: number
          panchayath_name?: string | null
          payment_method?: string | null
          profit_amount?: number
          raw_data?: Json | null
          self_pickup?: string | null
          source_created_at?: string | null
          status?: string | null
          synced_at?: string
          total_amount?: number
          uploaded_at?: string | null
          ward?: string | null
        }
        Update: {
          collected_amount?: number
          cost_amount?: number
          customer_name?: string | null
          customer_phone?: string | null
          delivery?: string | null
          delivery_address?: string | null
          district?: string | null
          godown?: string | null
          godown_type?: string | null
          id?: string
          items?: Json | null
          net_profit?: number
          panchayath_name?: string | null
          payment_method?: string | null
          profit_amount?: number
          raw_data?: Json | null
          self_pickup?: string | null
          source_created_at?: string | null
          status?: string | null
          synced_at?: string
          total_amount?: number
          uploaded_at?: string | null
          ward?: string | null
        }
        Relationships: []
      }
      pennyekart_product_variants: {
        Row: {
          id: string
          is_active: boolean
          mrp: number
          price: number
          product_id: string
          stock: number
          synced_at: string
          variant_label: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          is_active?: boolean
          mrp?: number
          price?: number
          product_id: string
          stock?: number
          synced_at?: string
          variant_label?: string | null
        }
        Update: {
          id?: string
          is_active?: boolean
          mrp?: number
          price?: number
          product_id?: string
          stock?: number
          synced_at?: string
          variant_label?: string | null
        }
        Relationships: []
      }
      pennyekart_products: {
        Row: {
          category: string
          coming_soon: boolean
          discount_rate: number
          featured_discount_type: string | null
          featured_discount_value: number
          id: string
          is_active: boolean
          margin_percentage: number | null
          mrp: number
          name: string
          price: number
          purchase_rate: number
          section: string | null
          source_created_at: string | null
          stock: number
          synced_at: string
          wallet_points: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          coming_soon?: boolean
          discount_rate?: number
          featured_discount_type?: string | null
          featured_discount_value?: number
          id: string
          is_active?: boolean
          margin_percentage?: number | null
          mrp?: number
          name: string
          price?: number
          purchase_rate?: number
          section?: string | null
          source_created_at?: string | null
          stock?: number
          synced_at?: string
          wallet_points?: number
        }
        Update: {
          category?: string
          coming_soon?: boolean
          discount_rate?: number
          featured_discount_type?: string | null
          featured_discount_value?: number
          id?: string
          is_active?: boolean
          margin_percentage?: number | null
          mrp?: number
          name?: string
          price?: number
          purchase_rate?: number
          section?: string | null
          source_created_at?: string | null
          stock?: number
          synced_at?: string
          wallet_points?: number
        }
        Relationships: []
      }
      pennyekart_role_cards: {
        Row: {
          badge_text: string | null
          benefits: string[]
          created_at: string
          description: string
          id: string
          is_active: boolean
          panchayath_id: string | null
          requirements: string[]
          responsibilities: string[]
          role: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_text?: string | null
          benefits?: string[]
          created_at?: string
          description: string
          id?: string
          is_active?: boolean
          panchayath_id?: string | null
          requirements?: string[]
          responsibilities?: string[]
          role: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          badge_text?: string | null
          benefits?: string[]
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          panchayath_id?: string | null
          requirements?: string[]
          responsibilities?: string[]
          role?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pennyekart_role_cards_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pennyekart_role_cards_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "pennyekart_agent_roles"
            referencedColumns: ["key"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      program_advertisements: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          poster_url: string | null
          program_id: string
          title: string | null
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          poster_url?: string | null
          program_id: string
          title?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          poster_url?: string | null
          program_id?: string
          title?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_advertisements_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_announcements: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          poster_url: string | null
          program_id: string
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          poster_url?: string | null
          program_id: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          poster_url?: string | null
          program_id?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_announcements_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_form_questions: {
        Row: {
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          program_id: string
          question_text: string
          question_type: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          program_id: string
          question_text: string
          question_type: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          program_id?: string
          question_text?: string
          question_type?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "program_form_questions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_modules: {
        Row: {
          created_at: string
          id: string
          is_published: boolean
          module_type: string
          program_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_published?: boolean
          module_type: string
          program_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_published?: boolean
          module_type?: string
          program_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_modules_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_registrations: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: string
          max_score: number | null
          percentage: number | null
          program_id: string
          rank: number | null
          total_score: number | null
          verification_scores: Json | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          max_score?: number | null
          percentage?: number | null
          program_id: string
          rank?: number | null
          total_score?: number | null
          verification_scores?: Json | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          max_score?: number | null
          percentage?: number | null
          program_id?: string
          rank?: number | null
          total_score?: number | null
          verification_scores?: Json | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_registrations_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          all_panchayaths: boolean
          created_at: string
          created_by: string
          description: string | null
          division_id: string
          end_date: string | null
          id: string
          is_active: boolean
          name: string
          panchayath_id: string | null
          start_date: string | null
          updated_at: string
          verification_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          all_panchayaths?: boolean
          created_at?: string
          created_by: string
          description?: string | null
          division_id: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name: string
          panchayath_id?: string | null
          start_date?: string | null
          updated_at?: string
          verification_enabled?: boolean
        }
        Update: {
          all_panchayaths?: boolean
          created_at?: string
          created_by?: string
          description?: string | null
          division_id?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name?: string
          panchayath_id?: string | null
          start_date?: string | null
          updated_at?: string
          verification_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "programs_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programs_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      samrambhaka_budget_plans: {
        Row: {
          created_at: string
          elife_share: number
          id: string
          is_active: boolean
          key: string
          label: string
          own_share: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          elife_share?: number
          id?: string
          is_active?: boolean
          key: string
          label: string
          own_share?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          elife_share?: number
          id?: string
          is_active?: boolean
          key?: string
          label?: string
          own_share?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      training_lessons: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          duration_minutes: number
          id: string
          lesson_type: string
          sort_order: number
          title: string
          training_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          duration_minutes?: number
          id?: string
          lesson_type?: string
          sort_order?: number
          title: string
          training_id: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          duration_minutes?: number
          id?: string
          lesson_type?: string
          sort_order?: number
          title?: string
          training_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_lessons_training_id_fkey"
            columns: ["training_id"]
            isOneToOne: false
            referencedRelation: "trainings"
            referencedColumns: ["id"]
          },
        ]
      }
      training_progress: {
        Row: {
          completed_at: string
          id: string
          learner_key: string
          lesson_id: string
          training_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          learner_key: string
          lesson_id: string
          training_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          learner_key?: string
          lesson_id?: string
          training_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "training_lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_progress_training_id_fkey"
            columns: ["training_id"]
            isOneToOne: false
            referencedRelation: "trainings"
            referencedColumns: ["id"]
          },
        ]
      }
      trainings: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          division_id: string | null
          id: string
          is_public: boolean
          is_published: boolean
          sort_order: number
          title: string
          title_ml: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          division_id?: string | null
          id?: string
          is_public?: boolean
          is_published?: boolean
          sort_order?: number
          title: string
          title_ml?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          division_id?: string | null
          id?: string
          is_public?: boolean
          is_published?: boolean
          sort_order?: number
          title?: string
          title_ml?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trainings_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      ward_services: {
        Row: {
          contact_name: string | null
          created_at: string
          details: string | null
          id: string
          is_active: boolean
          mobile: string
          panchayath_id: string
          service_category: string
          title: string
          updated_at: string
          ward_number: string
        }
        ComputedFields: never
        Insert: {
          contact_name?: string | null
          created_at?: string
          details?: string | null
          id?: string
          is_active?: boolean
          mobile: string
          panchayath_id: string
          service_category: string
          title: string
          updated_at?: string
          ward_number: string
        }
        Update: {
          contact_name?: string | null
          created_at?: string
          details?: string | null
          id?: string
          is_active?: boolean
          mobile?: string
          panchayath_id?: string
          service_category?: string
          title?: string
          updated_at?: string
          ward_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "ward_services_panchayath_id_fkey"
            columns: ["panchayath_id"]
            isOneToOne: false
            referencedRelation: "panchayaths"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_bot_commands: {
        Row: {
          alt_keyword: string | null
          created_at: string
          id: string
          is_active: boolean
          keyword: string
          label: string
          response_text: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_keyword?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          keyword: string
          label: string
          response_text: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          alt_keyword?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          keyword?: string
          label?: string
          response_text?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_virtual_office_agents: {
        Args: { _panchayath_id: string }
        Returns: {
          agent_id: string
          display_name: string
          parent_agent_id: string
          parent_agent_name: string
          parent_role_key: string
          role_key: string
          ward: string
        }[]
      }
      get_public_virtual_office_announcements: {
        Args: { _panchayath_id: string }
        Returns: {
          author_name: string
          body: string
          created_at: string
          id: string
          title: string
        }[]
      }
      get_user_division: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      refresh_panchayath_virtual_office_public: {
        Args: { _panchayath_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "member"
      cash_collection_status: "pending" | "verified" | "submitted"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "admin", "member"],
      cash_collection_status: ["pending", "verified", "submitted"],
    },
  },
} as const
