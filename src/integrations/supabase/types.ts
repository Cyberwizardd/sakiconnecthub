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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          marketplace_item_id: string | null
          participant_one: string
          participant_two: string
          property_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          marketplace_item_id?: string | null
          participant_one: string
          participant_two: string
          property_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          marketplace_item_id?: string | null
          participant_one?: string
          participant_two?: string
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_marketplace_item_id_fkey"
            columns: ["marketplace_item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      email_blocklist: {
        Row: {
          created_at: string
          email: string
          id: string
          reason: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          marketplace_item_id: string | null
          property_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          marketplace_item_id?: string | null
          property_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          marketplace_item_id?: string | null
          property_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_marketplace_item_id_fkey"
            columns: ["marketplace_item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_items: {
        Row: {
          address: string | null
          category: Database["public"]["Enums"]["marketplace_category"]
          city: string
          condition: Database["public"]["Enums"]["item_condition"]
          created_at: string
          description: string | null
          id: string
          images: string[] | null
          negotiable: boolean | null
          price: number
          seller_id: string
          state: string
          status: Database["public"]["Enums"]["listing_status"]
          title: string
          updated_at: string
          video_url: string | null
          views: number
        }
        Insert: {
          address?: string | null
          category: Database["public"]["Enums"]["marketplace_category"]
          city?: string
          condition?: Database["public"]["Enums"]["item_condition"]
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          negotiable?: boolean | null
          price: number
          seller_id: string
          state?: string
          status?: Database["public"]["Enums"]["listing_status"]
          title: string
          updated_at?: string
          video_url?: string | null
          views?: number
        }
        Update: {
          address?: string | null
          category?: Database["public"]["Enums"]["marketplace_category"]
          city?: string
          condition?: Database["public"]["Enums"]["item_condition"]
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          negotiable?: boolean | null
          price?: number
          seller_id?: string
          state?: string
          status?: Database["public"]["Enums"]["listing_status"]
          title?: string
          updated_at?: string
          video_url?: string | null
          views?: number
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read: boolean
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read?: boolean
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read?: boolean
          sender_id?: string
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
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string
          display_name: string | null
          id: string
          phone: string | null
          state: string | null
          updated_at: string
          username: string | null
          verified: boolean
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          phone?: string | null
          state?: string | null
          updated_at?: string
          username?: string | null
          verified?: boolean
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string | null
          state?: string | null
          updated_at?: string
          username?: string | null
          verified?: boolean
        }
        Relationships: []
      }
      properties: {
        Row: {
          address: string
          amenities: string[] | null
          area_sqm: number | null
          bathrooms: number | null
          bedrooms: number | null
          city: string
          created_at: string
          description: string | null
          furnished: boolean | null
          id: string
          images: string[] | null
          owner_id: string
          price: number
          price_period: Database["public"]["Enums"]["price_period"]
          property_type: Database["public"]["Enums"]["property_type"]
          state: string
          status: Database["public"]["Enums"]["listing_status"]
          title: string
          toilets: number | null
          updated_at: string
          verified: boolean
          views: number
          ward: string | null
        }
        Insert: {
          address: string
          amenities?: string[] | null
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string
          created_at?: string
          description?: string | null
          furnished?: boolean | null
          id?: string
          images?: string[] | null
          owner_id: string
          price: number
          price_period?: Database["public"]["Enums"]["price_period"]
          property_type: Database["public"]["Enums"]["property_type"]
          state?: string
          status?: Database["public"]["Enums"]["listing_status"]
          title: string
          toilets?: number | null
          updated_at?: string
          verified?: boolean
          views?: number
          ward?: string | null
        }
        Update: {
          address?: string
          amenities?: string[] | null
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string
          created_at?: string
          description?: string | null
          furnished?: boolean | null
          id?: string
          images?: string[] | null
          owner_id?: string
          price?: number
          price_period?: Database["public"]["Enums"]["price_period"]
          property_type?: Database["public"]["Enums"]["property_type"]
          state?: string
          status?: Database["public"]["Enums"]["listing_status"]
          title?: string
          toilets?: number | null
          updated_at?: string
          verified?: boolean
          views?: number
          ward?: string | null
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
      verifications: {
        Row: {
          admin_notes: string | null
          banned_until: string | null
          created_at: string
          dob: string | null
          full_name: string
          gender: string | null
          given_name: string | null
          id: string
          id_document_url: string | null
          id_type: string
          office_address: string | null
          passport_photo_url: string | null
          permanently_banned: boolean
          phone: string | null
          proof_document_url: string | null
          rejection_count: number
          requested_role: Database["public"]["Enums"]["app_role"]
          selfie_url: string | null
          status: Database["public"]["Enums"]["verification_status"]
          surname: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          banned_until?: string | null
          created_at?: string
          dob?: string | null
          full_name: string
          gender?: string | null
          given_name?: string | null
          id?: string
          id_document_url?: string | null
          id_type: string
          office_address?: string | null
          passport_photo_url?: string | null
          permanently_banned?: boolean
          phone?: string | null
          proof_document_url?: string | null
          rejection_count?: number
          requested_role?: Database["public"]["Enums"]["app_role"]
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          surname?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          banned_until?: string | null
          created_at?: string
          dob?: string | null
          full_name?: string
          gender?: string | null
          given_name?: string | null
          id?: string
          id_document_url?: string | null
          id_type?: string
          office_address?: string | null
          passport_photo_url?: string | null
          permanently_banned?: boolean
          phone?: string | null
          proof_document_url?: string | null
          rejection_count?: number
          requested_role?: Database["public"]["Enums"]["app_role"]
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          surname?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_email_by_username: { Args: { _username: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "agent" | "owner" | "user"
      item_condition:
        | "new"
        | "used"
        | "refurbished"
        | "service"
        | "fairly_used"
        | "pre_order"
        | "uk_used"
      listing_status: "active" | "inactive" | "rented" | "sold"
      marketplace_category:
        | "electronics"
        | "fashion"
        | "home_kitchen"
        | "services"
        | "vehicles"
        | "phones"
        | "food"
        | "beauty"
        | "other"
        | "furniture"
        | "shoe"
        | "cloth"
        | "hair"
      price_period: "yearly" | "monthly" | "one_time"
      property_type:
        | "apartment"
        | "house"
        | "shop"
        | "land"
        | "office"
        | "self_contain"
        | "duplex"
      verification_status: "pending" | "approved" | "rejected"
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
      app_role: ["admin", "agent", "owner", "user"],
      item_condition: [
        "new",
        "used",
        "refurbished",
        "service",
        "fairly_used",
        "pre_order",
        "uk_used",
      ],
      listing_status: ["active", "inactive", "rented", "sold"],
      marketplace_category: [
        "electronics",
        "fashion",
        "home_kitchen",
        "services",
        "vehicles",
        "phones",
        "food",
        "beauty",
        "other",
        "furniture",
        "shoe",
        "cloth",
        "hair",
      ],
      price_period: ["yearly", "monthly", "one_time"],
      property_type: [
        "apartment",
        "house",
        "shop",
        "land",
        "office",
        "self_contain",
        "duplex",
      ],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const
