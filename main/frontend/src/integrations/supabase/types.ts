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
      appointments: {
        Row: {
          appointment_date: string
          case_id: string | null
          counsellor_id: string | null
          created_at: string
          id: string
          lawyer_id: string | null
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          appointment_date: string
          case_id?: string | null
          counsellor_id?: string | null
          created_at?: string
          id?: string
          lawyer_id?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          appointment_date?: string
          case_id?: string | null
          counsellor_id?: string | null
          created_at?: string
          id?: string
          lawyer_id?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_counsellor_id_fkey"
            columns: ["counsellor_id"]
            isOneToOne: false
            referencedRelation: "medical_counsellors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          case_number: string | null
          case_type: string
          court_name: string | null
          court_type: string | null
          created_at: string
          description: string | null
          id: string
          next_hearing_date: string | null
          state: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          case_number?: string | null
          case_type: string
          court_name?: string | null
          court_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          next_hearing_date?: string | null
          state?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          case_number?: string | null
          case_type?: string
          court_name?: string | null
          court_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          next_hearing_date?: string | null
          state?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chatbot_config: {
        Row: {
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      court_cases: {
        Row: {
          case_category: string | null
          case_number: string
          case_title: string
          court_name: string
          court_type: string
          created_at: string
          district: string | null
          filing_date: string | null
          id: string
          judge_name: string | null
          next_hearing_date: string | null
          petitioner: string | null
          respondent: string | null
          state: string
          status: string
          updated_at: string
        }
        Insert: {
          case_category?: string | null
          case_number: string
          case_title: string
          court_name: string
          court_type: string
          created_at?: string
          district?: string | null
          filing_date?: string | null
          id?: string
          judge_name?: string | null
          next_hearing_date?: string | null
          petitioner?: string | null
          respondent?: string | null
          state: string
          status?: string
          updated_at?: string
        }
        Update: {
          case_category?: string | null
          case_number?: string
          case_title?: string
          court_name?: string
          court_type?: string
          created_at?: string
          district?: string | null
          filing_date?: string | null
          id?: string
          judge_name?: string | null
          next_hearing_date?: string | null
          petitioner?: string | null
          respondent?: string | null
          state?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          case_id: string | null
          category: string | null
          created_at: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          case_id?: string | null
          category?: string | null
          created_at?: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          case_id?: string | null
          category?: string | null
          created_at?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      fir_reports: {
        Row: {
          accused_description: string | null
          accused_name: string | null
          complainant_address: string | null
          complainant_name: string
          complainant_phone: string | null
          created_at: string
          fir_number: string
          id: string
          incident_date: string | null
          incident_location: string | null
          offense_description: string
          offense_type: string
          officer_id: string
          police_station_id: string | null
          sos_alert_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          accused_description?: string | null
          accused_name?: string | null
          complainant_address?: string | null
          complainant_name: string
          complainant_phone?: string | null
          created_at?: string
          fir_number: string
          id?: string
          incident_date?: string | null
          incident_location?: string | null
          offense_description: string
          offense_type: string
          officer_id: string
          police_station_id?: string | null
          sos_alert_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          accused_description?: string | null
          accused_name?: string | null
          complainant_address?: string | null
          complainant_name?: string
          complainant_phone?: string | null
          created_at?: string
          fir_number?: string
          id?: string
          incident_date?: string | null
          incident_location?: string | null
          offense_description?: string
          offense_type?: string
          officer_id?: string
          police_station_id?: string | null
          sos_alert_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fir_reports_police_station_id_fkey"
            columns: ["police_station_id"]
            isOneToOne: false
            referencedRelation: "police_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fir_reports_sos_alert_id_fkey"
            columns: ["sos_alert_id"]
            isOneToOne: false
            referencedRelation: "sos_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyers: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          experience_years: number | null
          id: string
          location: string
          name: string
          phone: string | null
          rating: number | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specialization: string
          user_id: string | null
          verified: boolean | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_years?: number | null
          id?: string
          location: string
          name: string
          phone?: string | null
          rating?: number | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization: string
          user_id?: string | null
          verified?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_years?: number | null
          id?: string
          location?: string
          name?: string
          phone?: string | null
          rating?: number | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization?: string
          user_id?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      medical_counsellors: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          experience_years: number | null
          id: string
          location: string
          name: string
          phone: string | null
          rating: number | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specialization: string
          user_id: string | null
          verified: boolean | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_years?: number | null
          id?: string
          location: string
          name: string
          phone?: string | null
          rating?: number | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization: string
          user_id?: string | null
          verified?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_years?: number | null
          id?: string
          location?: string
          name?: string
          phone?: string | null
          rating?: number | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization?: string
          user_id?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      otp_verifications: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          otp_code: string
          phone: string
          verified: boolean
        }
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          otp_code: string
          phone: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          otp_code?: string
          phone?: string
          verified?: boolean
        }
        Relationships: []
      }
      police_signup_requests: {
        Row: {
          area: string
          badge_number: string
          created_at: string
          designation: string
          district: string
          full_name: string
          id: string
          phone: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          state: string
          station_name: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          area: string
          badge_number: string
          created_at?: string
          designation: string
          district: string
          full_name: string
          id?: string
          phone: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          state: string
          station_name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          area?: string
          badge_number?: string
          created_at?: string
          designation?: string
          district?: string
          full_name?: string
          id?: string
          phone?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          state?: string
          station_name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      police_stations: {
        Row: {
          address: string | null
          area: string
          created_at: string
          district: string
          id: string
          name: string
          phone: string | null
          state: string
          station_code: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          area: string
          created_at?: string
          district: string
          id?: string
          name: string
          phone?: string | null
          state: string
          station_code?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          area?: string
          created_at?: string
          district?: string
          id?: string
          name?: string
          phone?: string | null
          state?: string
          station_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sos_alerts: {
        Row: {
          address: string | null
          admin_notes: string | null
          created_at: string
          digipin: string | null
          forwarded_at: string | null
          forwarded_to_police: boolean
          id: string
          latitude: number
          longitude: number
          nearby_police_stations: Json | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          admin_notes?: string | null
          created_at?: string
          digipin?: string | null
          forwarded_at?: string | null
          forwarded_to_police?: boolean
          id?: string
          latitude: number
          longitude: number
          nearby_police_stations?: Json | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          created_at?: string
          digipin?: string | null
          forwarded_at?: string | null
          forwarded_to_police?: boolean
          id?: string
          latitude?: number
          longitude?: number
          nearby_police_stations?: Json | null
          status?: string
          updated_at?: string
          user_id?: string | null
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "lawyer"
        | "counsellor"
        | "police"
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
      app_role: [
        "admin",
        "moderator",
        "user",
        "lawyer",
        "counsellor",
        "police",
      ],
    },
  },
} as const
