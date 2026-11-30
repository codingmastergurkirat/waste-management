export type UserRole = "citizen" | "worker" | "admin";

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

export interface User {
  id: string;
  clerk_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

// Profile alias for seamless compatibility
export type Profile = User;

export interface Complaint {
  id: string;
  user_id: string;
  title: string;
  description: string;
  waste_type: WasteCategory;
  location: string;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  status: ComplaintStatus;
  assigned_worker_id: string | null;
  admin_remarks: string | null;
  completion_image_url: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  users?: User | null;
  profiles?: User | null; // Compatibility alias
  assigned_worker?: User | null;
}

export interface TaskAssignment {
  id: string;
  complaint_id: string;
  worker_id: string;
  assigned_by: string | null;
  assigned_at: string;
  notes: string | null;
  worker?: User | null;
  complaint?: Complaint | null;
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
      users: {
        Row: User;
        Insert: {
          id?: string;
          clerk_id: string;
          full_name: string;
          email: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          clerk_id?: string;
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
          latitude?: number | null;
          longitude?: number | null;
          image_url?: string | null;
          status?: ComplaintStatus;
          assigned_worker_id?: string | null;
          admin_remarks?: string | null;
          completion_image_url?: string | null;
          completed_at?: string | null;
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
          latitude?: number | null;
          longitude?: number | null;
          image_url?: string | null;
          status?: ComplaintStatus;
          assigned_worker_id?: string | null;
          admin_remarks?: string | null;
          completion_image_url?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaints_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_assigned_worker_id_fkey";
            columns: ["assigned_worker_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      task_assignments: {
        Row: TaskAssignment;
        Insert: {
          id?: string;
          complaint_id: string;
          worker_id: string;
          assigned_by?: string | null;
          assigned_at?: string;
          notes?: string | null;
        };
        Update: {
          id?: string;
          complaint_id?: string;
          worker_id?: string;
          assigned_by?: string | null;
          assigned_at?: string;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "task_assignments_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_assignments_worker_id_fkey";
            columns: ["worker_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: Record<string, never>;
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
