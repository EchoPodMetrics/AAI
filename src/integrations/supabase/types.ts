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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      agent_matches: {
        Row: {
          candidate_external_id: string | null
          candidate_user_id: string | null
          created_at: string | null
          id: string
          reasons: string[] | null
          score: number | null
          task_id: string | null
          user_id: string | null
        }
        Insert: {
          candidate_external_id?: string | null
          candidate_user_id?: string | null
          created_at?: string | null
          id?: string
          reasons?: string[] | null
          score?: number | null
          task_id?: string | null
          user_id?: string | null
        }
        Update: {
          candidate_external_id?: string | null
          candidate_user_id?: string | null
          created_at?: string | null
          id?: string
          reasons?: string[] | null
          score?: number | null
          task_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_matches_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_task_steps: {
        Row: {
          created_at: string | null
          id: string
          label: string | null
          payload: Json | null
          status: string | null
          step_no: number | null
          task_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          label?: string | null
          payload?: Json | null
          status?: string | null
          step_no?: number | null
          task_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          label?: string | null
          payload?: Json | null
          status?: string | null
          step_no?: number | null
          task_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_task_steps_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_tasks: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string
          input_audio_seconds: number | null
          input_text: string | null
          persona_id: string | null
          result_summary: string | null
          status: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          input_audio_seconds?: number | null
          input_text?: string | null
          persona_id?: string | null
          result_summary?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          input_audio_seconds?: number | null
          input_text?: string | null
          persona_id?: string | null
          result_summary?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_tasks_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personas"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_user_profiles: {
        Row: {
          age: number | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          embedding: string | null
          gender: string | null
          interests: string[] | null
          location: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          age?: number | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          embedding?: string | null
          gender?: string | null
          interests?: string[] | null
          location?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          age?: number | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          embedding?: string | null
          gender?: string | null
          interests?: string[] | null
          location?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_concierge_communications: {
        Row: {
          analysis_results: Json
          communication_type: string
          created_at: string
          from_user_id: string
          id: string
          processed_at: string | null
          shared_data: Json
          to_user_id: string
        }
        Insert: {
          analysis_results?: Json
          communication_type?: string
          created_at?: string
          from_user_id: string
          id?: string
          processed_at?: string | null
          shared_data?: Json
          to_user_id: string
        }
        Update: {
          analysis_results?: Json
          communication_type?: string
          created_at?: string
          from_user_id?: string
          id?: string
          processed_at?: string | null
          shared_data?: Json
          to_user_id?: string
        }
        Relationships: []
      }
      ai_conversation_suggestions: {
        Row: {
          context_data: Json | null
          conversation_id: string
          created_at: string
          id: string
          is_used: boolean
          suggestion_text: string
          suggestion_type: string
          user_id: string
        }
        Insert: {
          context_data?: Json | null
          conversation_id: string
          created_at?: string
          id?: string
          is_used?: boolean
          suggestion_text: string
          suggestion_type?: string
          user_id: string
        }
        Update: {
          context_data?: Json | null
          conversation_id?: string
          created_at?: string
          id?: string
          is_used?: boolean
          suggestion_text?: string
          suggestion_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversation_suggestions_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_personas: {
        Row: {
          archetype: string | null
          bio: string | null
          created_at: string | null
          embedding: string | null
          gender: string | null
          id: string
          interests: string[] | null
          is_active: boolean | null
          location: string | null
          name: string
          traits: Json | null
          updated_at: string | null
        }
        Insert: {
          archetype?: string | null
          bio?: string | null
          created_at?: string | null
          embedding?: string | null
          gender?: string | null
          id?: string
          interests?: string[] | null
          is_active?: boolean | null
          location?: string | null
          name: string
          traits?: Json | null
          updated_at?: string | null
        }
        Update: {
          archetype?: string | null
          bio?: string | null
          created_at?: string | null
          embedding?: string | null
          gender?: string | null
          id?: string
          interests?: string[] | null
          is_active?: boolean | null
          location?: string | null
          name?: string
          traits?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      app_feature_flags: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      beta_test_invites: {
        Row: {
          created_at: string
          email: string
          expires_at: string | null
          invited_by: string | null
          note: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string | null
          invited_by?: string | null
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string | null
          invited_by?: string | null
          note?: string | null
        }
        Relationships: []
      }
      beta_testers: {
        Row: {
          expires_at: string | null
          granted_at: string
          tier: string
          user_id: string
        }
        Insert: {
          expires_at?: string | null
          granted_at?: string
          tier?: string
          user_id: string
        }
        Update: {
          expires_at?: string | null
          granted_at?: string
          tier?: string
          user_id?: string
        }
        Relationships: []
      }
      biometric_verification_logs: {
        Row: {
          confidence_score: number | null
          created_at: string
          id: string
          metadata: Json
          success: boolean
          user_id: string
          verification_method: string | null
          verification_type: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          id?: string
          metadata?: Json
          success: boolean
          user_id: string
          verification_method?: string | null
          verification_type: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          id?: string
          metadata?: Json
          success?: boolean
          user_id?: string
          verification_method?: string | null
          verification_type?: string
        }
        Relationships: []
      }
      blocked_users: {
        Row: {
          blocked_user_id: string | null
          blocker_id: string | null
          created_at: string
          id: string
          reason: string | null
        }
        Insert: {
          blocked_user_id?: string | null
          blocker_id?: string | null
          created_at?: string
          id?: string
          reason?: string | null
        }
        Update: {
          blocked_user_id?: string | null
          blocker_id?: string | null
          created_at?: string
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      booking_fees: {
        Row: {
          booking_id: string | null
          currency: string | null
          fee_cents: number
          id: string
          paypal_capture_id: string | null
          paypal_order_id: string | null
          status: string | null
        }
        Insert: {
          booking_id?: string | null
          currency?: string | null
          fee_cents: number
          id?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          status?: string | null
        }
        Update: {
          booking_id?: string | null
          currency?: string | null
          fee_cents?: number
          id?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_fees_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_fees_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "v_booking_fee_preview"
            referencedColumns: ["booking_id"]
          },
        ]
      }
      bookings: {
        Row: {
          amount_cents: number
          business_id: string | null
          created_at: string | null
          currency: string | null
          id: string
          start_time: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount_cents: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          start_time?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          start_time?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_bookings: {
        Row: {
          booking_amount_cents: number
          business_name: string
          created_at: string | null
          currency: string | null
          fee_cents: number
          id: string
          provider: string | null
          provider_ref: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          booking_amount_cents: number
          business_name: string
          created_at?: string | null
          currency?: string | null
          fee_cents: number
          id?: string
          provider?: string | null
          provider_ref?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          booking_amount_cents?: number
          business_name?: string
          created_at?: string | null
          currency?: string | null
          fee_cents?: number
          id?: string
          provider?: string | null
          provider_ref?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      businesses: {
        Row: {
          contact_email: string | null
          created_at: string | null
          id: string
          name: string
          paypal_merchant_id: string | null
        }
        Insert: {
          contact_email?: string | null
          created_at?: string | null
          id?: string
          name: string
          paypal_merchant_id?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string | null
          id?: string
          name?: string
          paypal_merchant_id?: string | null
        }
        Relationships: []
      }
      cloaked_matches: {
        Row: {
          compatibility_score_id: string | null
          created_at: string
          id: string
          interaction_level: string
          revealed_at: string | null
          status: string
          updated_at: string
          user_1_cloaked_name: string | null
          user_1_id: string
          user_2_cloaked_name: string | null
          user_2_id: string
        }
        Insert: {
          compatibility_score_id?: string | null
          created_at?: string
          id?: string
          interaction_level?: string
          revealed_at?: string | null
          status?: string
          updated_at?: string
          user_1_cloaked_name?: string | null
          user_1_id: string
          user_2_cloaked_name?: string | null
          user_2_id: string
        }
        Update: {
          compatibility_score_id?: string | null
          created_at?: string
          id?: string
          interaction_level?: string
          revealed_at?: string | null
          status?: string
          updated_at?: string
          user_1_cloaked_name?: string | null
          user_1_id?: string
          user_2_cloaked_name?: string | null
          user_2_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cloaked_matches_compatibility_score_id_fkey"
            columns: ["compatibility_score_id"]
            isOneToOne: false
            referencedRelation: "compatibility_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      compatibility_factors: {
        Row: {
          created_at: string
          explanation: string | null
          factor_name: string
          factor_type: string
          id: string
          match_id: string
          score: number
          weight: number | null
        }
        Insert: {
          created_at?: string
          explanation?: string | null
          factor_name: string
          factor_type: string
          id?: string
          match_id: string
          score?: number
          weight?: number | null
        }
        Update: {
          created_at?: string
          explanation?: string | null
          factor_name?: string
          factor_type?: string
          id?: string
          match_id?: string
          score?: number
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "compatibility_factors_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      compatibility_scores: {
        Row: {
          ai_analysis_report: Json
          compatibility_breakdown: Json
          created_at: string
          id: string
          overall_compatibility_percentage: number
          updated_at: string
          user_1_id: string
          user_2_id: string
        }
        Insert: {
          ai_analysis_report?: Json
          compatibility_breakdown?: Json
          created_at?: string
          id?: string
          overall_compatibility_percentage?: number
          updated_at?: string
          user_1_id: string
          user_2_id: string
        }
        Update: {
          ai_analysis_report?: Json
          compatibility_breakdown?: Json
          created_at?: string
          id?: string
          overall_compatibility_percentage?: number
          updated_at?: string
          user_1_id?: string
          user_2_id?: string
        }
        Relationships: []
      }
      concierge_activity_log: {
        Row: {
          activity_type: string
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          activity_type: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      concierge_conversations: {
        Row: {
          conversation_data: Json
          created_at: string
          id: string
          last_message_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          conversation_data?: Json
          created_at?: string
          id?: string
          last_message_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          conversation_data?: Json
          created_at?: string
          id?: string
          last_message_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      concierge_personalities: {
        Row: {
          avatar_emoji: string | null
          avatar_url: string | null
          communication_style: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_public: boolean | null
          name: string
          personality_type: string | null
          price: number | null
          service_type: string | null
          traits: Json | null
          updated_at: string
          voice_id: string | null
          voice_sample_generated_at: string | null
          voice_sample_url: string | null
        }
        Insert: {
          avatar_emoji?: string | null
          avatar_url?: string | null
          communication_style?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_public?: boolean | null
          name: string
          personality_type?: string | null
          price?: number | null
          service_type?: string | null
          traits?: Json | null
          updated_at?: string
          voice_id?: string | null
          voice_sample_generated_at?: string | null
          voice_sample_url?: string | null
        }
        Update: {
          avatar_emoji?: string | null
          avatar_url?: string | null
          communication_style?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_public?: boolean | null
          name?: string
          personality_type?: string | null
          price?: number | null
          service_type?: string | null
          traits?: Json | null
          updated_at?: string
          voice_id?: string | null
          voice_sample_generated_at?: string | null
          voice_sample_url?: string | null
        }
        Relationships: []
      }
      concierge_request_charges: {
        Row: {
          amount: number
          charged_at: string
          created_at: string
          id: string
          payment_status: string
          personality_id: string | null
          request_details: Json
          request_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          charged_at?: string
          created_at?: string
          id?: string
          payment_status?: string
          personality_id?: string | null
          request_details?: Json
          request_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          charged_at?: string
          created_at?: string
          id?: string
          payment_status?: string
          personality_id?: string | null
          request_details?: Json
          request_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "concierge_request_charges_personality_id_fkey"
            columns: ["personality_id"]
            isOneToOne: false
            referencedRelation: "concierge_personalities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "concierge_request_charges_personality_id_fkey"
            columns: ["personality_id"]
            isOneToOne: false
            referencedRelation: "concierge_personalities_public"
            referencedColumns: ["id"]
          },
        ]
      }
      content_moderation_queue: {
        Row: {
          content_id: string | null
          content_text: string | null
          content_type: string
          created_at: string
          id: string
          moderation_status: string | null
          updated_at: string
          user_id: string
          violation_types: Json | null
        }
        Insert: {
          content_id?: string | null
          content_text?: string | null
          content_type: string
          created_at?: string
          id?: string
          moderation_status?: string | null
          updated_at?: string
          user_id: string
          violation_types?: Json | null
        }
        Update: {
          content_id?: string | null
          content_text?: string | null
          content_type?: string
          created_at?: string
          id?: string
          moderation_status?: string | null
          updated_at?: string
          user_id?: string
          violation_types?: Json | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          blocked_by: string | null
          created_at: string
          id: string
          is_blocked: boolean
          last_message_at: string | null
          participant_1_id: string
          participant_2_id: string
          updated_at: string
        }
        Insert: {
          blocked_by?: string | null
          created_at?: string
          id?: string
          is_blocked?: boolean
          last_message_at?: string | null
          participant_1_id: string
          participant_2_id: string
          updated_at?: string
        }
        Update: {
          blocked_by?: string | null
          created_at?: string
          id?: string
          is_blocked?: boolean
          last_message_at?: string | null
          participant_1_id?: string
          participant_2_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      flow_validation_results: {
        Row: {
          created_at: string
          dependencies: Json | null
          error_rate: number
          flow_name: string
          id: string
          response_time: number
          result_details: Json | null
          status: string
          step_name: string
          tested_at: string
        }
        Insert: {
          created_at?: string
          dependencies?: Json | null
          error_rate?: number
          flow_name: string
          id?: string
          response_time?: number
          result_details?: Json | null
          status: string
          step_name: string
          tested_at?: string
        }
        Update: {
          created_at?: string
          dependencies?: Json | null
          error_rate?: number
          flow_name?: string
          id?: string
          response_time?: number
          result_details?: Json | null
          status?: string
          step_name?: string
          tested_at?: string
        }
        Relationships: []
      }
      fraud_detection_logs: {
        Row: {
          ai_risk: number
          analysis_data: Json
          behavior_risk: number
          created_at: string
          device_risk: number
          event_type: string
          id: string
          location_risk: number
          overall_risk: number
          recommended_action: string
          risk_factors: Json
          user_id: string
        }
        Insert: {
          ai_risk?: number
          analysis_data?: Json
          behavior_risk?: number
          created_at?: string
          device_risk?: number
          event_type: string
          id?: string
          location_risk?: number
          overall_risk?: number
          recommended_action?: string
          risk_factors?: Json
          user_id: string
        }
        Update: {
          ai_risk?: number
          analysis_data?: Json
          behavior_risk?: number
          created_at?: string
          device_risk?: number
          event_type?: string
          id?: string
          location_risk?: number
          overall_risk?: number
          recommended_action?: string
          risk_factors?: Json
          user_id?: string
        }
        Relationships: []
      }
      launch_metrics: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          metric_name: string
          metric_type: string
          metric_value: number
          recorded_at: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_name: string
          metric_type: string
          metric_value: number
          recorded_at?: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          metric_name?: string
          metric_type?: string
          metric_value?: number
          recorded_at?: string
          status?: string
        }
        Relationships: []
      }
      launch_phases: {
        Row: {
          completed_at: string | null
          completion_percent: number
          created_at: string
          id: string
          metadata: Json | null
          phase_name: string
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          completion_percent?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          phase_name: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          completion_percent?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          phase_name?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      match_interactions: {
        Row: {
          created_at: string
          id: string
          interaction_data: Json | null
          interaction_type: string
          match_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          interaction_data?: Json | null
          interaction_type: string
          match_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interaction_data?: Json | null
          interaction_type?: string
          match_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_interactions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          key: string
          label: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          key: string
          label: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          key?: string
          label?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      matches: {
        Row: {
          ai_insights: Json | null
          compatibility_score: number
          created_at: string
          expires_at: string | null
          id: string
          interaction_data: Json | null
          match_reasoning: Json | null
          match_type_id: string | null
          matched_user_id: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_insights?: Json | null
          compatibility_score?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          interaction_data?: Json | null
          match_reasoning?: Json | null
          match_type_id?: string | null
          matched_user_id: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_insights?: Json | null
          compatibility_score?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          interaction_data?: Json | null
          match_reasoning?: Json | null
          match_type_id?: string | null
          matched_user_id?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_match_type_id_fkey"
            columns: ["match_type_id"]
            isOneToOne: false
            referencedRelation: "match_types"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          message_type: string
          metadata: Json | null
          read_at: string | null
          sender_id: string
          updated_at: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message_type?: string
          metadata?: Json | null
          read_at?: string | null
          sender_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message_type?: string
          metadata?: Json | null
          read_at?: string | null
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      multiplayer_swipe_sessions: {
        Row: {
          created_at: string
          current_item_index: number
          id: string
          is_active: boolean
          items: Json
          match_id: string
          participant_1_id: string | null
          participant_1_swipes: Json
          participant_2_id: string | null
          participant_2_swipes: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_item_index?: number
          id?: string
          is_active?: boolean
          items?: Json
          match_id: string
          participant_1_id?: string | null
          participant_1_swipes?: Json
          participant_2_id?: string | null
          participant_2_swipes?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_item_index?: number
          id?: string
          is_active?: boolean
          items?: Json
          match_id?: string
          participant_1_id?: string | null
          participant_1_swipes?: Json
          participant_2_id?: string | null
          participant_2_swipes?: Json
          updated_at?: string
        }
        Relationships: []
      }
      onboarding_progress: {
        Row: {
          completed_steps: Json | null
          created_at: string
          current_step: string
          has_selected_concierge: boolean | null
          has_uploaded_photos: boolean | null
          id: string
          profile_completion_score: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_steps?: Json | null
          created_at?: string
          current_step?: string
          has_selected_concierge?: boolean | null
          has_uploaded_photos?: boolean | null
          id?: string
          profile_completion_score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_steps?: Json | null
          created_at?: string
          current_step?: string
          has_selected_concierge?: boolean | null
          has_uploaded_photos?: boolean | null
          id?: string
          profile_completion_score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      one_time_products: {
        Row: {
          created_at: string | null
          currency: string | null
          id: string
          name: string
          paypal_product_id: string | null
          price_cents: number
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          id?: string
          name: string
          paypal_product_id?: string | null
          price_cents: number
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          id?: string
          name?: string
          paypal_product_id?: string | null
          price_cents?: number
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      payg_payments: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string | null
          id: string
          paypal_order_id: string | null
          paypal_payment_id: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          amount_cents?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          paypal_order_id?: string | null
          paypal_payment_id?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          paypal_order_id?: string | null
          paypal_payment_id?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      personas: {
        Row: {
          capabilities: Json | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string | null
          slug: string | null
        }
        Insert: {
          capabilities?: Json | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string | null
          slug?: string | null
        }
        Update: {
          capabilities?: Json | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      photo_access_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          match_id: string | null
          metadata: Json | null
          target_user_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          match_id?: string | null
          metadata?: Json | null
          target_user_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          match_id?: string | null
          metadata?: Json | null
          target_user_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      photo_analysis: {
        Row: {
          analysis_confidence: number | null
          analysis_data: Json | null
          contains_human: boolean
          created_at: string
          id: string
          photo_url: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_confidence?: number | null
          analysis_data?: Json | null
          contains_human?: boolean
          created_at?: string
          id?: string
          photo_url: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_confidence?: number | null
          analysis_data?: Json | null
          contains_human?: boolean
          created_at?: string
          id?: string
          photo_url?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      plan_allowances: {
        Row: {
          monthly: Json | null
          plan_name: string
          weekly: Json | null
        }
        Insert: {
          monthly?: Json | null
          plan_name: string
          weekly?: Json | null
        }
        Update: {
          monthly?: Json | null
          plan_name?: string
          weekly?: Json | null
        }
        Relationships: []
      }
      plan_limits: {
        Row: {
          monthly_matches_max: number | null
          notes: string | null
          payg_price_cents: number | null
          plan: Database["public"]["Enums"]["plan_tier"]
          weekly_matches_max: number | null
          weekly_request_quota: number | null
        }
        Insert: {
          monthly_matches_max?: number | null
          notes?: string | null
          payg_price_cents?: number | null
          plan: Database["public"]["Enums"]["plan_tier"]
          weekly_matches_max?: number | null
          weekly_request_quota?: number | null
        }
        Update: {
          monthly_matches_max?: number | null
          notes?: string | null
          payg_price_cents?: number | null
          plan?: Database["public"]["Enums"]["plan_tier"]
          weekly_matches_max?: number | null
          weekly_request_quota?: number | null
        }
        Relationships: []
      }
      preference_categories: {
        Row: {
          category_name: string
          created_at: string
          description: string | null
          display_name: string
          id: string
          is_active: boolean | null
          priority_weight: number | null
        }
        Insert: {
          category_name: string
          created_at?: string
          description?: string | null
          display_name: string
          id?: string
          is_active?: boolean | null
          priority_weight?: number | null
        }
        Update: {
          category_name?: string
          created_at?: string
          description?: string | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          priority_weight?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          avatar_url: string | null
          bio: string | null
          cloaked_name: string | null
          created_at: string
          display_name: string | null
          education_level: string | null
          height: number | null
          id: string
          interests: Json | null
          location: string | null
          photos: Json | null
          preferred_currency: string | null
          profession: string | null
          profile_completion_score: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          cloaked_name?: string | null
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          height?: number | null
          id?: string
          interests?: Json | null
          location?: string | null
          photos?: Json | null
          preferred_currency?: string | null
          profession?: string | null
          profile_completion_score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          cloaked_name?: string | null
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          height?: number | null
          id?: string
          interests?: Json | null
          location?: string | null
          photos?: Json | null
          preferred_currency?: string | null
          profession?: string | null
          profile_completion_score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limit_events: {
        Row: {
          created_at: string
          id: string
          scope: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          scope: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          scope?: string
          user_id?: string
        }
        Relationships: []
      }
      request_ledger: {
        Row: {
          created_at: string | null
          currency: string | null
          id: number
          kind: Database["public"]["Enums"]["request_kind"]
          provider: string | null
          provider_ref: string | null
          status: string | null
          unit_price_cents: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          id?: number
          kind: Database["public"]["Enums"]["request_kind"]
          provider?: string | null
          provider_ref?: string | null
          status?: string | null
          unit_price_cents: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          id?: number
          kind?: Database["public"]["Enums"]["request_kind"]
          provider?: string | null
          provider_ref?: string | null
          status?: string | null
          unit_price_cents?: number
          user_id?: string
        }
        Relationships: []
      }
      safety_reports: {
        Row: {
          created_at: string
          description: string | null
          evidence_urls: string[] | null
          id: string
          report_type: string
          reported_user_id: string | null
          reporter_id: string | null
          resolution_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          status: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          evidence_urls?: string[] | null
          id?: string
          report_type: string
          reported_user_id?: string | null
          reporter_id?: string | null
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          evidence_urls?: string[] | null
          id?: string
          report_type?: string
          reported_user_id?: string | null
          reporter_id?: string | null
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          details: Json | null
          event_type: string
          id: string
          severity: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          severity?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          severity?: string
          user_id?: string | null
        }
        Relationships: []
      }
      soft_launch_metrics: {
        Row: {
          active_users: number
          conversion_rate: number
          created_at: string
          customer_satisfaction: number
          error_rate: number
          id: string
          recorded_at: string
          response_time: number
          revenue_generated: number
          system_load: number
          uptime_percentage: number
        }
        Insert: {
          active_users?: number
          conversion_rate?: number
          created_at?: string
          customer_satisfaction?: number
          error_rate?: number
          id?: string
          recorded_at?: string
          response_time?: number
          revenue_generated?: number
          system_load?: number
          uptime_percentage?: number
        }
        Update: {
          active_users?: number
          conversion_rate?: number
          created_at?: string
          customer_satisfaction?: number
          error_rate?: number
          id?: string
          recorded_at?: string
          response_time?: number
          revenue_generated?: number
          system_load?: number
          uptime_percentage?: number
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          billing_interval: string | null
          created_at: string
          currency: string
          description: string | null
          features: Json | null
          id: string
          included_requests_per_month: number | null
          is_active: boolean
          name: string
          overage_price_cents: number | null
          paypal_plan_id: string | null
          per_request_price_cents: number | null
          sort_order: number | null
          stripe_price_id: string | null
          total_monthly_price: number
          total_monthly_price_cents: number | null
          updated_at: string
        }
        Insert: {
          billing_interval?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          features?: Json | null
          id?: string
          included_requests_per_month?: number | null
          is_active?: boolean
          name: string
          overage_price_cents?: number | null
          paypal_plan_id?: string | null
          per_request_price_cents?: number | null
          sort_order?: number | null
          stripe_price_id?: string | null
          total_monthly_price: number
          total_monthly_price_cents?: number | null
          updated_at?: string
        }
        Update: {
          billing_interval?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          features?: Json | null
          id?: string
          included_requests_per_month?: number | null
          is_active?: boolean
          name?: string
          overage_price_cents?: number | null
          paypal_plan_id?: string | null
          per_request_price_cents?: number | null
          sort_order?: number | null
          stripe_price_id?: string | null
          total_monthly_price?: number
          total_monthly_price_cents?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      swipe_preferences: {
        Row: {
          category: string
          confidence_score: number | null
          created_at: string
          id: string
          image_url: string | null
          item_name: string
          preference_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          confidence_score?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          item_name: string
          preference_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          confidence_score?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          item_name?: string
          preference_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      swipe_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          session_cost_cents: number
          swipes_purchased: number
          swipes_used: number
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          session_cost_cents?: number
          swipes_purchased?: number
          swipes_used?: number
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          session_cost_cents?: number
          swipes_purchased?: number
          swipes_used?: number
          user_id?: string
        }
        Relationships: []
      }
      system_integrations_health: {
        Row: {
          created_at: string
          id: string
          integration_name: string
          is_critical_path: boolean
          last_check_at: string
          metadata: Json | null
          response_time: number
          status: string
          updated_at: string
          uptime_percentage: number
        }
        Insert: {
          created_at?: string
          id?: string
          integration_name: string
          is_critical_path?: boolean
          last_check_at?: string
          metadata?: Json | null
          response_time?: number
          status?: string
          updated_at?: string
          uptime_percentage?: number
        }
        Update: {
          created_at?: string
          id?: string
          integration_name?: string
          is_critical_path?: boolean
          last_check_at?: string
          metadata?: Json | null
          response_time?: number
          status?: string
          updated_at?: string
          uptime_percentage?: number
        }
        Relationships: []
      }
      usage_counters: {
        Row: {
          amount: number
          created_at: string | null
          id: number
          kind: string
          period: string
          period_start: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: number
          kind: string
          period: string
          period_start: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: number
          kind?: string
          period?: string
          period_start?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_biometric_credentials: {
        Row: {
          authenticator_data: number[] | null
          created_at: string
          credential_id: string
          credential_type: string
          enrolled_at: string
          face_analysis: string | null
          face_encoding: number[] | null
          id: string
          is_active: boolean
          last_used: string | null
          public_key_data: number[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          authenticator_data?: number[] | null
          created_at?: string
          credential_id: string
          credential_type: string
          enrolled_at?: string
          face_analysis?: string | null
          face_encoding?: number[] | null
          id?: string
          is_active?: boolean
          last_used?: string | null
          public_key_data?: number[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          authenticator_data?: number[] | null
          created_at?: string
          credential_id?: string
          credential_type?: string
          enrolled_at?: string
          face_analysis?: string | null
          face_encoding?: number[] | null
          id?: string
          is_active?: boolean
          last_used?: string | null
          public_key_data?: number[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_concierge_selections: {
        Row: {
          created_at: string
          custom_name: string | null
          id: string
          is_active: boolean
          payment_method: string | null
          personality_id: string | null
          price_paid: number | null
          selected_at: string
          service_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          custom_name?: string | null
          id?: string
          is_active?: boolean
          payment_method?: string | null
          personality_id?: string | null
          price_paid?: number | null
          selected_at?: string
          service_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_name?: string | null
          id?: string
          is_active?: boolean
          payment_method?: string | null
          personality_id?: string | null
          price_paid?: number | null
          selected_at?: string
          service_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_concierge_selections_personality_id_fkey"
            columns: ["personality_id"]
            isOneToOne: false
            referencedRelation: "concierge_personalities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_concierge_selections_personality_id_fkey"
            columns: ["personality_id"]
            isOneToOne: false
            referencedRelation: "concierge_personalities_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_devices: {
        Row: {
          browser_info: string | null
          created_at: string
          device_fingerprint: string
          device_name: string | null
          first_seen: string
          id: string
          is_trusted: boolean
          last_seen: string
          os_info: string | null
          screen_resolution: string | null
          timezone_offset: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          browser_info?: string | null
          created_at?: string
          device_fingerprint: string
          device_name?: string | null
          first_seen?: string
          id?: string
          is_trusted?: boolean
          last_seen?: string
          os_info?: string | null
          screen_resolution?: string | null
          timezone_offset?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          browser_info?: string | null
          created_at?: string
          device_fingerprint?: string
          device_name?: string | null
          first_seen?: string
          id?: string
          is_trusted?: boolean
          last_seen?: string
          os_info?: string | null
          screen_resolution?: string | null
          timezone_offset?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_ex_photos: {
        Row: {
          analysis_confidence: number | null
          analysis_data: Json | null
          created_at: string
          id: string
          is_analyzed: boolean | null
          photo_url: string
          updated_at: string
          user_id: string
          visual_features: Json | null
        }
        Insert: {
          analysis_confidence?: number | null
          analysis_data?: Json | null
          created_at?: string
          id?: string
          is_analyzed?: boolean | null
          photo_url: string
          updated_at?: string
          user_id: string
          visual_features?: Json | null
        }
        Update: {
          analysis_confidence?: number | null
          analysis_data?: Json | null
          created_at?: string
          id?: string
          is_analyzed?: boolean | null
          photo_url?: string
          updated_at?: string
          user_id?: string
          visual_features?: Json | null
        }
        Relationships: []
      }
      user_locations: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          first_seen: string
          id: string
          ip_address: string
          is_proxy: boolean | null
          is_tor: boolean | null
          last_seen: string
          latitude: number | null
          longitude: number | null
          region: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          first_seen?: string
          id?: string
          ip_address: string
          is_proxy?: boolean | null
          is_tor?: boolean | null
          last_seen?: string
          latitude?: number | null
          longitude?: number | null
          region?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          first_seen?: string
          id?: string
          ip_address?: string
          is_proxy?: boolean | null
          is_tor?: boolean | null
          last_seen?: string
          latitude?: number | null
          longitude?: number | null
          region?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_match_allocations: {
        Row: {
          allocated_at: string | null
          candidate_id: string
          candidate_type: Database["public"]["Enums"]["candidate_type"]
          consumed: boolean | null
          expires_at: string | null
          id: number
          reason: string | null
          score: number
          user_id: string
        }
        Insert: {
          allocated_at?: string | null
          candidate_id: string
          candidate_type: Database["public"]["Enums"]["candidate_type"]
          consumed?: boolean | null
          expires_at?: string | null
          id?: number
          reason?: string | null
          score: number
          user_id: string
        }
        Update: {
          allocated_at?: string | null
          candidate_id?: string
          candidate_type?: Database["public"]["Enums"]["candidate_type"]
          consumed?: boolean | null
          expires_at?: string | null
          id?: number
          reason?: string | null
          score?: number
          user_id?: string
        }
        Relationships: []
      }
      user_match_preferences: {
        Row: {
          created_at: string
          match_type_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          match_type_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          match_type_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_match_preferences_match_type_id_fkey"
            columns: ["match_type_id"]
            isOneToOne: false
            referencedRelation: "match_types"
            referencedColumns: ["id"]
          },
        ]
      }
      user_matches: {
        Row: {
          a_confirm_met: boolean | null
          b_confirm_met: boolean | null
          created_at: string | null
          id: string
          matched_at: string | null
          revealed_at: string | null
          status: string | null
          updated_at: string | null
          user_a: string
          user_b: string
        }
        Insert: {
          a_confirm_met?: boolean | null
          b_confirm_met?: boolean | null
          created_at?: string | null
          id?: string
          matched_at?: string | null
          revealed_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_a: string
          user_b: string
        }
        Update: {
          a_confirm_met?: boolean | null
          b_confirm_met?: boolean | null
          created_at?: string | null
          id?: string
          matched_at?: string | null
          revealed_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_a?: string
          user_b?: string
        }
        Relationships: []
      }
      user_matching_preferences: {
        Row: {
          age_range_max: number | null
          age_range_min: number | null
          created_at: string
          id: string
          location_radius: number | null
          personality_compatibility_weights: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          age_range_max?: number | null
          age_range_min?: number | null
          created_at?: string
          id?: string
          location_radius?: number | null
          personality_compatibility_weights?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age_range_max?: number | null
          age_range_min?: number | null
          created_at?: string
          id?: string
          location_radius?: number | null
          personality_compatibility_weights?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_personality_changes: {
        Row: {
          avatar_id: string | null
          change_type: string
          cost_cents: number | null
          created_at: string
          id: string
          personality_type: string
          updated_at: string
          user_id: string
          voice_id: string | null
        }
        Insert: {
          avatar_id?: string | null
          change_type?: string
          cost_cents?: number | null
          created_at?: string
          id?: string
          personality_type: string
          updated_at?: string
          user_id: string
          voice_id?: string | null
        }
        Update: {
          avatar_id?: string | null
          change_type?: string
          cost_cents?: number | null
          created_at?: string
          id?: string
          personality_type?: string
          updated_at?: string
          user_id?: string
          voice_id?: string | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          created_at: string
          id: string
          is_dealbreaker: boolean | null
          preference_data: Json
          preference_type: string
          priority_weight: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_dealbreaker?: boolean | null
          preference_data?: Json
          preference_type: string
          priority_weight?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_dealbreaker?: boolean | null
          preference_data?: Json
          preference_type?: string
          priority_weight?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_presence: {
        Row: {
          is_online: boolean
          last_seen: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          is_online?: boolean
          last_seen?: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          is_online?: boolean
          last_seen?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          bio: string | null
          display_name: string | null
          embedding: string | null
          gender: string | null
          interests: string[] | null
          location: string | null
          looking_for: Json | null
          traits: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          bio?: string | null
          display_name?: string | null
          embedding?: string | null
          gender?: string | null
          interests?: string[] | null
          location?: string | null
          looking_for?: Json | null
          traits?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bio?: string | null
          display_name?: string | null
          embedding?: string | null
          gender?: string | null
          interests?: string[] | null
          location?: string | null
          looking_for?: Json | null
          traits?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_purchases: {
        Row: {
          amount_paid_cents: number | null
          created_at: string | null
          currency: string | null
          id: string
          paypal_capture_id: string | null
          paypal_order_id: string | null
          product_slug: string
          status: string | null
          user_id: string | null
        }
        Insert: {
          amount_paid_cents?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          product_slug: string
          status?: string | null
          user_id?: string | null
        }
        Update: {
          amount_paid_cents?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          product_slug?: string
          status?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_request_counters: {
        Row: {
          period_start: string
          updated_at: string
          used_requests: number
          user_id: string
        }
        Insert: {
          period_start?: string
          updated_at?: string
          used_requests?: number
          user_id: string
        }
        Update: {
          period_start?: string
          updated_at?: string
          used_requests?: number
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_social_connections: {
        Row: {
          connection_data: Json | null
          created_at: string
          id: string
          platform: string
          platform_user_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          connection_data?: Json | null
          created_at?: string
          id?: string
          platform: string
          platform_user_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connection_data?: Json | null
          created_at?: string
          id?: string
          platform?: string
          platform_user_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          cancelled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          paypal_plan_id: string | null
          paypal_status: string | null
          paypal_subscription_id: string | null
          plan: Database["public"]["Enums"]["plan_tier"] | null
          provider: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_plan_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          paypal_plan_id?: string | null
          paypal_status?: string | null
          paypal_subscription_id?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          provider?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          paypal_plan_id?: string | null
          paypal_status?: string | null
          paypal_subscription_id?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          provider?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_subscription_plan_id_fkey"
            columns: ["subscription_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_verifications: {
        Row: {
          created_at: string
          id: string
          reviewer_notes: string | null
          status: string
          updated_at: string
          user_id: string
          verification_data: Json | null
          verification_type: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
          verification_data?: Json | null
          verification_type: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verification_data?: Json | null
          verification_type?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      user_visual_preferences: {
        Row: {
          body_type_preferences: Json | null
          color_preferences: Json | null
          confidence_score: number | null
          created_at: string
          facial_features: Json | null
          id: string
          overall_attractiveness_factors: Json | null
          style_preferences: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          body_type_preferences?: Json | null
          color_preferences?: Json | null
          confidence_score?: number | null
          created_at?: string
          facial_features?: Json | null
          id?: string
          overall_attractiveness_factors?: Json | null
          style_preferences?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body_type_preferences?: Json | null
          color_preferences?: Json | null
          confidence_score?: number | null
          created_at?: string
          facial_features?: Json | null
          id?: string
          overall_attractiveness_factors?: Json | null
          style_preferences?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_wallet: {
        Row: {
          free_request_credits: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          free_request_credits?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          free_request_credits?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      video_calls: {
        Row: {
          call_status: string
          call_type: string
          caller_id: string | null
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          receiver_id: string | null
          room_id: string | null
          started_at: string | null
        }
        Insert: {
          call_status?: string
          call_type?: string
          caller_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          receiver_id?: string | null
          room_id?: string | null
          started_at?: string | null
        }
        Update: {
          call_status?: string
          call_type?: string
          caller_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          receiver_id?: string | null
          room_id?: string | null
          started_at?: string | null
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance_cents: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance_cents?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance_cents?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      concierge_personalities_public: {
        Row: {
          avatar_emoji: string | null
          avatar_url: string | null
          description: string | null
          id: string | null
          is_active: boolean | null
          is_public: boolean | null
          name: string | null
          price: number | null
          service_type: string | null
          voice_id: string | null
          voice_sample_url: string | null
        }
        Insert: {
          avatar_emoji?: string | null
          avatar_url?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          is_public?: boolean | null
          name?: string | null
          price?: number | null
          service_type?: string | null
          voice_id?: string | null
          voice_sample_url?: string | null
        }
        Update: {
          avatar_emoji?: string | null
          avatar_url?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          is_public?: boolean | null
          name?: string | null
          price?: number | null
          service_type?: string | null
          voice_id?: string | null
          voice_sample_url?: string | null
        }
        Relationships: []
      }
      my_tester_status: {
        Row: {
          expires_at: string | null
          granted_at: string | null
          tier: string | null
          user_id: string | null
        }
        Insert: {
          expires_at?: string | null
          granted_at?: string | null
          tier?: string | null
          user_id?: string | null
        }
        Update: {
          expires_at?: string | null
          granted_at?: string | null
          tier?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          age: number | null
          cloaked_name: string | null
          interests: Json | null
          location: string | null
          profession: string | null
          profile_completion_score: number | null
          user_id: string | null
        }
        Insert: {
          age?: number | null
          cloaked_name?: string | null
          interests?: Json | null
          location?: string | null
          profession?: string | null
          profile_completion_score?: number | null
          user_id?: string | null
        }
        Update: {
          age?: number | null
          cloaked_name?: string | null
          interests?: Json | null
          location?: string | null
          profession?: string | null
          profile_completion_score?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      v_booking_fee_preview: {
        Row: {
          booking_id: string | null
          fee_cents: number | null
        }
        Insert: {
          booking_id?: string | null
          fee_cents?: never
        }
        Update: {
          booking_id?: string | null
          fee_cents?: never
        }
        Relationships: []
      }
    }
    Functions: {
      binary_quantize: {
        Args: { "": string } | { "": unknown }
        Returns: unknown
      }
      change_personality_with_charging: {
        Args: {
          p_custom_name?: string
          p_personality_id: string
          p_service_type: string
        }
        Returns: Json
      }
      check_and_debit_request: {
        Args: { p_user_id: string }
        Returns: {
          allowed: boolean
          needs_payg: boolean
          reason: string
        }[]
      }
      get_or_create_conversation: {
        Args: { user1_id: string; user2_id: string }
        Returns: string
      }
      get_pending_concierge_charges: {
        Args: { p_end?: string; p_start?: string } | { user_uuid: string }
        Returns: {
          charge_amount: number
          charged_at: string
          id: string
          payment_status: string
        }[]
      }
      get_user_social_token_status: {
        Args: { user_uuid: string }
        Returns: {
          has_access_token: boolean
          platform: string
          status: string
        }[]
      }
      halfvec_avg: {
        Args: { "": number[] }
        Returns: unknown
      }
      halfvec_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      halfvec_send: {
        Args: { "": unknown }
        Returns: string
      }
      halfvec_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hnsw_bit_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnsw_halfvec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnsw_sparsevec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnswhandler: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflat_bit_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflat_halfvec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflathandler: {
        Args: { "": unknown }
        Returns: unknown
      }
      l2_norm: {
        Args: { "": unknown } | { "": unknown }
        Returns: number
      }
      l2_normalize: {
        Args: { "": string } | { "": unknown } | { "": unknown }
        Returns: unknown
      }
      search_candidates: {
        Args: {
          location_filter?: string
          max_results?: number
          query_embedding: string
        }
        Returns: {
          reasons: string[]
          similarity: number
          user_id: string
        }[]
      }
      sparsevec_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      sparsevec_send: {
        Args: { "": unknown }
        Returns: string
      }
      sparsevec_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      track_concierge_usage: {
        Args: {
          request_cost?: number
          target_user_id: string
          tier_name: string
        }
        Returns: boolean
      }
      vector_avg: {
        Args: { "": number[] }
        Returns: string
      }
      vector_dims: {
        Args: { "": string } | { "": unknown }
        Returns: number
      }
      vector_norm: {
        Args: { "": string }
        Returns: number
      }
      vector_out: {
        Args: { "": string }
        Returns: unknown
      }
      vector_send: {
        Args: { "": string }
        Returns: string
      }
      vector_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      candidate_type: "user" | "persona"
      plan_tier:
        | "free"
        | "base5"
        | "essential19"
        | "perfect29"
        | "premium49"
        | "elite199"
        | "payg"
      request_kind: "match" | "concierge" | "booking_fee"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "moderator", "user"],
      candidate_type: ["user", "persona"],
      plan_tier: [
        "free",
        "base5",
        "essential19",
        "perfect29",
        "premium49",
        "elite199",
        "payg",
      ],
      request_kind: ["match", "concierge", "booking_fee"],
    },
  },
} as const
