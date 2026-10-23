"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  adminUpdateSchema,
  AdminUpdateFormData,
  COMPLAINT_STATUSES,
} from "@/lib/validations/complaint";
import { Complaint, ComplaintStatus } from "@/types/database.types";
import { createClient } from "@/lib/supabase/client";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ShieldCheck, Save, CheckCircle2 } from "lucide-react";

export interface AdminStatusUpdateFormProps {
  complaint: Complaint;
  onUpdated?: (updated: Complaint) => void;
}

export function AdminStatusUpdateForm({
  complaint,
  onUpdated,
}: AdminStatusUpdateFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<AdminUpdateFormData>({
    resolver: zodResolver(adminUpdateSchema),
    defaultValues: {
      status: complaint.status,
      admin_remarks: complaint.admin_remarks || "",
    },
  });

  const onSubmit = async (data: AdminUpdateFormData) => {
    try {
      setIsSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      const remarksToSave =
        data.admin_remarks && data.admin_remarks.trim().length > 0
          ? data.admin_remarks.trim()
          : null;

      const { data: updatedData, error } = await supabase
        .from("complaints")
        .update({
          status: data.status as ComplaintStatus,
          admin_remarks: remarksToSave,
        })
        .eq("id", complaint.id)
        .select("*, profiles(*)")
        .single();

      if (error) {
        throw new Error(error.message || "Failed to update complaint status.");
      }

      setSaveSuccess(true);
      if (onUpdated && updatedData) {
        onUpdated(updatedData as Complaint);
      }
      router.refresh();

      // Clear success indicator after 4 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 4000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {saveSuccess && (
        <InlineAlert
          type="success"
          title="Status Updated Successfully"
          message="The complaint status and administrator remarks have been updated in the database and synchronized to the citizen in real time."
        />
      )}

      {saveError && (
        <InlineAlert
          type="error"
          title="Update Failed"
          message={saveError}
          onClose={() => setSaveError(null)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Complaint Status"
          required
          {...register("status")}
          error={errors.status?.message}
          options={COMPLAINT_STATUSES.map((status) => ({
            value: status,
            label: status,
          }))}
          helperText="Change status to notify citizen of progress."
        />
      </div>

      <Textarea
        label="Administrator Remarks / Action Notes"
        placeholder="e.g. Sanitation crew #12 dispatched with vacuum truck. Estimated cleanup within 4 hours..."
        rows={4}
        {...register("admin_remarks")}
        error={errors.admin_remarks?.message}
        helperText="Explain the resolution status or reason for action taken. Visible to the citizen."
      />

      <div className="pt-2 flex items-center justify-end gap-3">
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSaving}
          className="gap-2"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </div>
    </form>
  );
}
