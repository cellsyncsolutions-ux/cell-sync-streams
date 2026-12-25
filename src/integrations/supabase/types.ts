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
      affiliate_applications: {
        Row: {
          affiliate_id: string | null
          audience: string | null
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id?: string | null
          audience?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          affiliate_id?: string | null
          audience?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_applications_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payouts: {
        Row: {
          affiliate_id: string
          amount: number
          created_at: string
          created_by: string | null
          id: string
          method: string | null
          note: string | null
          paid_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string | null
          note?: string | null
          paid_at?: string
        }
        Update: {
          affiliate_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string | null
          note?: string | null
          paid_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          active: boolean
          commission_rate: number
          created_at: string
          email: string | null
          id: string
          invited_at: string | null
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          email?: string | null
          id?: string
          invited_at?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          email?: string | null
          id?: string
          invited_at?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      back_in_stock_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          notified_at: string | null
          product_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          notified_at?: string | null
          product_id: string
          variant?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          notified_at?: string | null
          product_id?: string
          variant?: string
        }
        Relationships: []
      }
      compliance_consents: {
        Row: {
          accepted_at: string
          created_at: string
          id: string
          language: string | null
          page_url: string | null
          user_agent: string | null
          user_id: string | null
          version: string
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          created_at?: string
          id?: string
          language?: string | null
          page_url?: string | null
          user_agent?: string | null
          user_id?: string | null
          version: string
          visitor_id?: string | null
        }
        Update: {
          accepted_at?: string
          created_at?: string
          id?: string
          language?: string | null
          page_url?: string | null
          user_agent?: string | null
          user_id?: string | null
          version?: string
          visitor_id?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          lang: string | null
          message: string
          name: string
          order_ref: string | null
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          lang?: string | null
          message: string
          name: string
          order_ref?: string | null
          topic?: string
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          lang?: string | null
          message?: string
          name?: string
          order_ref?: string | null
          topic?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          affiliate_id: string | null
          code: string
          created_at: string
          discount_percent: number
          expires_at: string | null
          first_order_only: boolean
          id: string
          max_uses: number | null
          times_used: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          affiliate_id?: string | null
          code: string
          created_at?: string
          discount_percent?: number
          expires_at?: string | null
          first_order_only?: boolean
          id?: string
          max_uses?: number | null
          times_used?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          affiliate_id?: string | null
          code?: string
          created_at?: string
          discount_percent?: number
          expires_at?: string | null
          first_order_only?: boolean
          id?: string
          max_uses?: number | null
          times_used?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_carts: {
        Row: {
          cart_items: NonNullable<Json>
          checkout_id: string | null
          consent_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cart_items?: NonNullable<Json>
          checkout_id?: string | null
          consent_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cart_items?: NonNullable<Json>
          checkout_id?: string | null
          consent_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_carts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
          variant?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          quantity?: number
          unit_price?: number
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_reviews: {
        Row: {
          created_at: string
          id: string
          order_id: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          rating: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          rating?: number
          user_id?: string
        }
        Relationships: []
      }
      order_status_history: {
        Row: {
          created_at: string
          id: string
          order_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          affiliate_commission_rate: number | null
          affiliate_id: string | null
          coupon_code: string | null
          created_at: string
          discount: number
          id: string
          points_earned: number
          points_redeemed: number
          points_reversed: boolean
          refund_processed_at: string | null
          refund_reason: string | null
          refund_requested_at: string | null
          refund_status: string
          shipping_address_line1: string | null
          shipping_address_line2: string | null
          shipping_city: string | null
          shipping_cost: number
          shipping_country: string | null
          shipping_method: string | null
          shipping_name: string | null
          shipping_postal_code: string | null
          shipping_state: string | null
          status: string
          subtotal: number
          total: number
          tracking_carrier: string | null
          tracking_number: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          affiliate_commission_rate?: number | null
          affiliate_id?: string | null
          coupon_code?: string | null
          created_at?: string
          discount?: number
          id?: string
          points_earned?: number
          points_redeemed?: number
          points_reversed?: boolean
          refund_processed_at?: string | null
          refund_reason?: string | null
          refund_requested_at?: string | null
          refund_status?: string
          shipping_address_line1?: string | null
          shipping_address_line2?: string | null
          shipping_city?: string | null
          shipping_cost?: number
          shipping_country?: string | null
          shipping_method?: string | null
          shipping_name?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          status?: string
          subtotal?: number
          total?: number
          tracking_carrier?: string | null
          tracking_number?: string | null
          user_id: string
        }
        Update: {
          affiliate_commission_rate?: number | null
          affiliate_id?: string | null
          coupon_code?: string | null
          created_at?: string
          discount?: number
          id?: string
          points_earned?: number
          points_redeemed?: number
          points_reversed?: boolean
          refund_processed_at?: string | null
          refund_reason?: string | null
          refund_requested_at?: string | null
          refund_status?: string
          shipping_address_line1?: string | null
          shipping_address_line2?: string | null
          shipping_city?: string | null
          shipping_cost?: number
          shipping_country?: string | null
          shipping_method?: string | null
          shipping_name?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          status?: string
          subtotal?: number
          total?: number
          tracking_carrier?: string | null
          tracking_number?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      product_costs: {
        Row: {
          product_id: string
          unit_cost: number
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          unit_cost?: number
          updated_at?: string
          variant?: string
        }
        Update: {
          product_id?: string
          unit_cost?: number
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      product_documents: {
        Row: {
          batch_number: string | null
          created_at: string
          file_path: string
          file_size: number | null
          id: string
          product_id: string
          test_date: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          batch_number?: string | null
          created_at?: string
          file_path: string
          file_size?: number | null
          id?: string
          product_id: string
          test_date?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          batch_number?: string | null
          created_at?: string
          file_path?: string
          file_size?: number | null
          id?: string
          product_id?: string
          test_date?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      product_inventory: {
        Row: {
          available: boolean
          created_at: string
          id: string
          low_stock_threshold: number
          product_id: string
          product_name: string
          quantity: number
          unit_cost: number | null
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          id?: string
          low_stock_threshold?: number
          product_id: string
          product_name: string
          quantity?: number
          unit_cost?: number | null
          updated_at?: string
          variant?: string
        }
        Update: {
          available?: boolean
          created_at?: string
          id?: string
          low_stock_threshold?: number
          product_id?: string
          product_name?: string
          quantity?: number
          unit_cost?: number | null
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          city: string | null
          country: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          points: number
          postal_code: string | null
          state: string | null
          suspended: boolean
          suspended_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          points?: number
          postal_code?: string | null
          state?: string | null
          suspended?: boolean
          suspended_at?: string | null
          updated_at?: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          points?: number
          postal_code?: string | null
          state?: string | null
          suspended?: boolean
          suspended_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_promos: {
        Row: {
          active: boolean
          created_at: string
          ends_at: string | null
          id: string
          link_path: string | null
          message_en: string
          message_es: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          ends_at?: string | null
          id?: string
          link_path?: string | null
          message_en: string
          message_es?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          ends_at?: string | null
          id?: string
          link_path?: string | null
          message_en?: string
          message_es?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sms_subscribers: {
        Row: {
          created_at: string
          id: string
          last_sent_at: string | null
          opted_out: boolean
          phone: string
          source: string | null
          subscribed_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_sent_at?: string | null
          opted_out?: boolean
          phone: string
          source?: string | null
          subscribed_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_sent_at?: string | null
          opted_out?: boolean
          phone?: string
          source?: string | null
          subscribed_at?: string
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
        ComputedFields: never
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
      admin_user_activity: {
        Args: { _limit?: number; _user_id: string }
        Returns: {
          action: string
          event_at: string
          ip_address: string
        }[]
      }
      affiliate_dashboard: { Args: { _affiliate_id?: string }; Returns: Json }
      affiliate_order_commission: {
        Args: { _rate: number; _shipping: number; _total: number }
        Returns: number
      }
      affiliate_order_state: {
        Args: { _refund_status: string; _status: string }
        Returns: string
      }
      check_my_coupon: { Args: { _code: string }; Returns: Json }
      coupon_order_check: {
        Args: { _code: string; _user: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_affiliate_id: { Args: Record<PropertyKey, never>; Returns: string }
      place_checked_order: {
        Args: { item_data: Json; order_data: Json }
        Returns: {
          affiliate_commission_rate: number | null
          affiliate_id: string | null
          coupon_code: string | null
          created_at: string
          discount: number
          id: string
          points_earned: number
          points_redeemed: number
          points_reversed: boolean
          refund_processed_at: string | null
          refund_reason: string | null
          refund_requested_at: string | null
          refund_status: string
          shipping_address_line1: string | null
          shipping_address_line2: string | null
          shipping_city: string | null
          shipping_cost: number
          shipping_country: string | null
          shipping_method: string | null
          shipping_name: string | null
          shipping_postal_code: string | null
          shipping_state: string | null
          status: string
          subtotal: number
          total: number
          tracking_carrier: string | null
          tracking_number: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      product_rating_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          average: number
          product_id: string
          reviews: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
