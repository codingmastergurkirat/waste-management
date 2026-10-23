export type UserRole = "citizen" | "admin";

export type WasteCategory =
  | "Household Waste"
  | "Plastic Waste"
  | "Organic Waste"
  | "Construction Waste"
  | "Hazardous Waste"
  | "Other";

export type ComplaintStatus =
  | "Submitted"
  | "In Progress"
  | "Resolved"
  | "Rejected";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Complaint {
  id: string;
  user_id: string;
  title: string;
  description: string;
  waste_type: WasteCategory;
  location: string;
  image_url: string | null;
  status: ComplaintStatus;
  admin_remarks: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Profile | null;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      complaints: {
        Row: Complaint;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description: string;
          waste_type: WasteCategory;
          location: string;
          image_url?: string | null;
          status?: ComplaintStatus;
          admin_remarks?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          waste_type?: WasteCategory;
          location?: string;
          image_url?: string | null;
          status?: ComplaintStatus;
          admin_remarks?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaints_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
