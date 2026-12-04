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
      dormitories: {
        Row: {
          available_spots: number
          beds_per_room: number
          created_at: string
          description: string | null
          gender: string
          id: string
          location: string
          meals_included: boolean
          nearby_university: string | null
          phone_number: string | null
          price: number
          status: string
          title: string
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          available_spots?: number
          beds_per_room?: number
          created_at?: string
          description?: string | null
          gender?: string
          id?: string
          location: string
          meals_included?: boolean
          nearby_university?: string | null
          phone_number?: string | null
          price: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          available_spots?: number
          beds_per_room?: number
          created_at?: string
          description?: string | null
          gender?: string
          id?: string
          location?: string
          meals_included?: boolean
          nearby_university?: string | null
          phone_number?: string | null
          price?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      dormitory_images: {
        Row: {
          created_at: string
          dormitory_id: string
          id: string
          image_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dormitory_id: string
          id?: string
          image_url: string
        }
        Update: {
          created_at?: string
          dormitory_id?: string
          id?: string
          image_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "dormitory_images_dormitory_id_fkey"
            columns: ["dormitory_id"]
            isOneToOne: false
            referencedRelation: "dormitories"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_profiles: {
        Row: {
          bio: string | null
          created_at: string
          profile_image: string | null
          updated_at: string
          user_id: string
          verified: boolean
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          profile_image?: string | null
          updated_at?: string
          user_id: string
          verified?: boolean
          verified_at?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          profile_image?: string | null
          updated_at?: string
          user_id?: string
          verified?: boolean
          verified_at?: string | null
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          account_name: string
          account_number: string
          bank_name: string
          created_at: string
          currency: string
          id: string
          instructions: string | null
          listing_price: number
          payment_details_visible: boolean
          payment_enabled: boolean
          payment_methods: string
          payment_required: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_name?: string
          account_number?: string
          bank_name?: string
          created_at?: string
          currency?: string
          id?: string
          instructions?: string | null
          listing_price?: number
          payment_details_visible?: boolean
          payment_enabled?: boolean
          payment_methods?: string
          payment_required?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_name?: string
          account_number?: string
          bank_name?: string
          created_at?: string
          currency?: string
          id?: string
          instructions?: string | null
          listing_price?: number
          payment_details_visible?: boolean
          payment_enabled?: boolean
          payment_methods?: string
          payment_required?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone_number: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          phone_number: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone_number?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          area_sqm: number | null
          bathrooms: number | null
          bedrooms: number | null
          created_at: string
          currency: string
          description: string | null
          floor_number: number | null
          formatted_address: string | null
          id: string
          kitchens: number | null
          latitude: number | null
          living_rooms: number | null
          location: string
          longitude: number | null
          payment_receipt_url: string | null
          phone_number: string
          price: number
          property_type: string
          rental_period: string
          status: string
          title: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          floor_number?: number | null
          formatted_address?: string | null
          id?: string
          kitchens?: number | null
          latitude?: number | null
          living_rooms?: number | null
          location: string
          longitude?: number | null
          payment_receipt_url?: string | null
          phone_number: string
          price: number
          property_type: string
          rental_period?: string
          status?: string
          title: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          area_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          floor_number?: number | null
          formatted_address?: string | null
          id?: string
          kitchens?: number | null
          latitude?: number | null
          living_rooms?: number | null
          location?: string
          longitude?: number | null
          payment_receipt_url?: string | null
          phone_number?: string
          price?: number
          property_type?: string
          rental_period?: string
          status?: string
          title?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      property_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          property_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          property_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_images_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_reviews: {
        Row: {
          accuracy_rating: number
          cleanliness_rating: number
          comment: string | null
          communication_rating: number
          created_at: string
          id: string
          location_rating: number
          property_id: string
          rating: number
          reviewer_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accuracy_rating: number
          cleanliness_rating: number
          comment?: string | null
          communication_rating: number
          created_at?: string
          id?: string
          location_rating: number
          property_id: string
          rating: number
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          accuracy_rating?: number
          cleanliness_rating?: number
          comment?: string | null
          communication_rating?: number
          created_at?: string
          id?: string
          location_rating?: number
          property_id?: string
          rating?: number
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_reviews_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_confirmations: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          property_id: string
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          property_id: string
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          property_id?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rental_confirmations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_housing: {
        Row: {
          available_spots: number
          created_at: string
          description: string | null
          gender: string
          id: string
          location: string
          phone_number: string
          price: number
          status: string
          title: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          available_spots: number
          created_at?: string
          description?: string | null
          gender: string
          id?: string
          location: string
          phone_number: string
          price: number
          status?: string
          title: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          available_spots?: number
          created_at?: string
          description?: string | null
          gender?: string
          id?: string
          location?: string
          phone_number?: string
          price?: number
          status?: string
          title?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      shared_housing_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          shared_housing_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          shared_housing_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          shared_housing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_housing_images_shared_housing_id_fkey"
            columns: ["shared_housing_id"]
            isOneToOne: false
            referencedRelation: "shared_housing"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_advertisers: {
        Args: { _user_ids: string[] }
        Returns: {
          full_name: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }[]
      }
      get_listing_payment_instructions: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_name: string
          account_number: string
          bank_name: string
          currency: string
          instructions: string
          listing_price: number
          payment_details_visible: boolean
          payment_enabled: boolean
          payment_methods: string
          payment_required: boolean
        }[]
      }
      get_owner_public_profile: {
        Args: { _user_id: string }
        Returns: {
          average_rating: number
          bio: string
          full_name: string
          listings_count: number
          member_since: string
          profile_image: string
          reviews_count: number
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
          verified: boolean
        }[]
      }
      get_property_rating_summary: {
        Args: { _property_id: string }
        Returns: {
          accuracy: number
          average_rating: number
          cleanliness: number
          communication: number
          location: number
          review_count: number
        }[]
      }
      get_property_reviews: {
        Args: { _property_id: string }
        Returns: {
          accuracy_rating: number
          cleanliness_rating: number
          comment: string
          communication_rating: number
          created_at: string
          id: string
          location_rating: number
          rating: number
          reviewer_id: string
          reviewer_image: string
          reviewer_name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "tenant" | "owner" | "broker" | "admin"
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
      app_role: ["tenant", "owner", "broker", "admin"],
    },
  },
} as const
