export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      automation_audit_logs: {
        Row: {
          created_at: string;
          id: string;
          pipeline_scene: string;
          reference_id: string | null;
          response_payload: Json | null;
          status: string;
          step: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          pipeline_scene: string;
          reference_id?: string | null;
          response_payload?: Json | null;
          status: string;
          step: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          pipeline_scene?: string;
          reference_id?: string | null;
          response_payload?: Json | null;
          status?: string;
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
          project_type: string;
          replied_at: string | null;
          replied_by: string | null;
          reply_email_body: string | null;
          reply_email_subject: string | null;
          reviewed_by: string | null;
          scope_details: string;
          status: string;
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
          project_type: string;
          replied_at?: string | null;
          replied_by?: string | null;
          reply_email_body?: string | null;
          reply_email_subject?: string | null;
          reviewed_by?: string | null;
          scope_details: string;
          status?: string;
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
          project_type?: string;
          replied_at?: string | null;
          replied_by?: string | null;
          reply_email_body?: string | null;
          reply_email_subject?: string | null;
          reviewed_by?: string | null;
          scope_details?: string;
          status?: string;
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
          status: string;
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
          status?: string;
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
          status?: string;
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
          pitch_angle: string;
          sent_at: string | null;
          status: string;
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
          pitch_angle: string;
          sent_at?: string | null;
          status?: string;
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
          pitch_angle?: string;
          sent_at?: string | null;
          status?: string;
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
          status: string;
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
          status: string;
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
          status?: string;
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
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      app_role: "admin_user";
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["admin_user"],
    },
  },
} as const;
