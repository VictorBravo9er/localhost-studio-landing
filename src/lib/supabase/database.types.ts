export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      automation_audit_logs: {
        Row: {
          created_at: string;
          id: string;
          reference_id: string | null;
          reference_table: Database["public"]["Enums"]["audit_reference_table"];
          response_payload: Json | null;
          status: Database["public"]["Enums"]["audit_status"];
          step: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          reference_id?: string | null;
          reference_table: Database["public"]["Enums"]["audit_reference_table"];
          response_payload?: Json | null;
          status: Database["public"]["Enums"]["audit_status"];
          step: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          reference_id?: string | null;
          reference_table?: Database["public"]["Enums"]["audit_reference_table"];
          response_payload?: Json | null;
          status?: Database["public"]["Enums"]["audit_status"];
          step?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          company_name: string;
          created_at: string;
          email: string;
          id: string;
          name: string;
          phone: string | null;
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          company_name: string;
          created_at?: string;
          email: string;
          id?: string;
          name: string;
          phone?: string | null;
          website?: string | null;
        };
        Update: {
          company_name?: string;
          created_at?: string;
          email?: string;
          id?: string;
          name?: string;
          phone?: string | null;
          website?: string | null;
        };
        Relationships: [];
      };
      inbound_inquiries: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          budget_range: string;
          business_type: string;
          client_id: string;
          created_at: string;
          dev_notes: string | null;
          id: string;
          project_type: Database["public"]["Enums"]["project_type"];
          replied_at: string | null;
          replied_by: string | null;
          reply_email_body: string | null;
          reply_email_subject: string | null;
          reviewed_by: string | null;
          scope_details: string;
          status: Database["public"]["Enums"]["inquiry_status"];
          target_timeline: string | null;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          budget_range: string;
          business_type: string;
          client_id: string;
          created_at?: string;
          dev_notes?: string | null;
          id?: string;
          project_type: Database["public"]["Enums"]["project_type"];
          replied_at?: string | null;
          replied_by?: string | null;
          reply_email_body?: string | null;
          reply_email_subject?: string | null;
          reviewed_by?: string | null;
          scope_details: string;
          status?: Database["public"]["Enums"]["inquiry_status"];
          target_timeline?: string | null;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          budget_range?: string;
          business_type?: string;
          client_id?: string;
          created_at?: string;
          dev_notes?: string | null;
          id?: string;
          project_type?: Database["public"]["Enums"]["project_type"];
          replied_at?: string | null;
          replied_by?: string | null;
          reply_email_body?: string | null;
          reply_email_subject?: string | null;
          reviewed_by?: string | null;
          scope_details?: string;
          status?: Database["public"]["Enums"]["inquiry_status"];
          target_timeline?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "inbound_inquiries_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
        ];
      };
      outbound_leads: {
        Row: {
          business_type: string;
          company_name: string;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          current_website_url: string | null;
          has_website: boolean;
          id: string;
          location: string;
          notes_and_pain_points: string | null;
          owner_name: string | null;
          status: Database["public"]["Enums"]["outbound_lead_status"];
        };
        ComputedFields: never;
        Insert: {
          business_type: string;
          company_name: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          current_website_url?: string | null;
          has_website?: boolean;
          id?: string;
          location: string;
          notes_and_pain_points?: string | null;
          owner_name?: string | null;
          status?: Database["public"]["Enums"]["outbound_lead_status"];
        };
        Update: {
          business_type?: string;
          company_name?: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          current_website_url?: string | null;
          has_website?: boolean;
          id?: string;
          location?: string;
          notes_and_pain_points?: string | null;
          owner_name?: string | null;
          status?: Database["public"]["Enums"]["outbound_lead_status"];
        };
        Relationships: [];
      };
      outbound_pitches: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          body: string;
          created_at: string;
          dispatched_by: string | null;
          error_message: string | null;
          id: string;
          lead_id: string;
          llm_model: string;
          pitch_angle: Database["public"]["Enums"]["pitch_angle"];
          sent_at: string | null;
          status: Database["public"]["Enums"]["outbound_pitch_status"];
          subject: string;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          body: string;
          created_at?: string;
          dispatched_by?: string | null;
          error_message?: string | null;
          id?: string;
          lead_id: string;
          llm_model: string;
          pitch_angle: Database["public"]["Enums"]["pitch_angle"];
          sent_at?: string | null;
          status?: Database["public"]["Enums"]["outbound_pitch_status"];
          subject: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          body?: string;
          created_at?: string;
          dispatched_by?: string | null;
          error_message?: string | null;
          id?: string;
          lead_id?: string;
          llm_model?: string;
          pitch_angle?: Database["public"]["Enums"]["pitch_angle"];
          sent_at?: string | null;
          status?: Database["public"]["Enums"]["outbound_pitch_status"];
          subject?: string;
        };
        Relationships: [
          {
            foreignKeyName: "outbound_pitches_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "outbound_leads";
            referencedColumns: ["id"];
          },
        ];
      };
      portfolio_items: {
        Row: {
          category: string;
          created_at: string;
          id: string;
          inquiry_id: string | null;
          is_published: boolean;
          live_url: string | null;
          location: string;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["portfolio_status"];
          summary: string;
          tags: string[];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          id?: string;
          inquiry_id?: string | null;
          is_published?: boolean;
          live_url?: string | null;
          location: string;
          slug: string;
          sort_order?: number;
          status: Database["public"]["Enums"]["portfolio_status"];
          summary: string;
          tags?: string[];
          title: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: string;
          inquiry_id?: string | null;
          is_published?: boolean;
          live_url?: string | null;
          location?: string;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["portfolio_status"];
          summary?: string;
          tags?: string[];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_items_inquiry_id_fkey";
            columns: ["inquiry_id"];
            isOneToOne: false;
            referencedRelation: "inbound_inquiries";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      audit_reference_table:
        | "clients"
        | "inbound_inquiries"
        | "outbound_leads"
        | "outbound_pitches"
        | "portfolio_items";
      audit_status: "success" | "failed";
      inquiry_status:
        | "request"
        | "replied"
        | "in_progress"
        | "completed"
        | "closed";
      outbound_lead_status:
        | "imported"
        | "pitch_generated"
        | "sent"
        | "responded"
        | "bounced";
      outbound_pitch_status: "draft" | "approved" | "sent" | "rejected";
      pitch_angle: "new_website_creation" | "modernization_and_upkeep";
      portfolio_status: "live" | "founding-slot" | "archived";
      project_type:
        | "new_app"
        | "upgrade_redesign"
        | "landing_optimization"
        | "site_rescue"
        | "other";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      audit_reference_table: [
        "clients",
        "inbound_inquiries",
        "outbound_leads",
        "outbound_pitches",
        "portfolio_items",
      ],
      audit_status: ["success", "failed"],
      inquiry_status: [
        "request",
        "replied",
        "in_progress",
        "completed",
        "closed",
      ],
      outbound_lead_status: [
        "imported",
        "pitch_generated",
        "sent",
        "responded",
        "bounced",
      ],
      outbound_pitch_status: ["draft", "approved", "sent", "rejected"],
      pitch_angle: ["new_website_creation", "modernization_and_upkeep"],
      portfolio_status: ["live", "founding-slot", "archived"],
      project_type: [
        "new_app",
        "upgrade_redesign",
        "landing_optimization",
        "site_rescue",
        "other",
      ],
    },
  },
} as const;
