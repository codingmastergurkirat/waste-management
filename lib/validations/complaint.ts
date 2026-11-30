import { z } from "zod";

export const WASTE_CATEGORIES = [
  "Household Waste",
  "Plastic Waste",
  "Organic Waste",
  "Construction Waste",
  "Hazardous Waste",
  "Other",
] as const;

export const COMPLAINT_STATUSES = [
  "Submitted",
  "In Progress",
  "Resolved",
  "Rejected",
] as const;

export const complaintSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be 1000 characters or fewer"),
  waste_type: z.enum(WASTE_CATEGORIES, {
    errorMap: () => ({ message: "Please select a valid waste category" }),
  }),
  location: z
    .string()
    .trim()
    .min(3, "Location or address must be at least 3 characters")
    .max(200, "Location must be 200 characters or fewer"),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export type ComplaintFormData = z.infer<typeof complaintSchema>;

export const adminUpdateSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES, {
    errorMap: () => ({ message: "Please select a valid status" }),
  }),
  assigned_worker_id: z.string().optional().nullable(),
  admin_remarks: z
    .string()
    .trim()
    .max(1000, "Remarks must be 1000 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type AdminUpdateFormData = z.infer<typeof adminUpdateSchema>;
