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
import { Complaint, User } from "@/types/database.types";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Save, HardHat } from "lucide-react";

export interface AdminStatusUpdateFormProps {
  complaint: Complaint;
  workers?: User[];
  onUpdated?: (updated: Complaint) => void;
}

export function AdminStatusUpdateForm({
  complaint,
  workers = [],
  onUpdated,
}: AdminStatusUpdateFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AdminUpdateFormData>({
    resolver: zodResolver(adminUpdateSchema),
    defaultValues: {
      status: complaint.status,
      assigned_worker_id: complaint.assigned_worker_id || "",
      admin_remarks: complaint.admin_remarks || "",
    },
  });

  const onSubmit = async (data: AdminUpdateFormData) => {
    try {
      setIsSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      const res = await fetch(`/api/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: data.status,
          admin_remarks: data.admin_remarks,
          assigned_worker_id: data.assigned_worker_id || null,
        }),
      });

      const resData = await res.json();

      if (!res.ok) {
        throw new Error(resData.error || "Failed to update complaint status.");
      }

      setSaveSuccess(true);
      if (onUpdated && resData.complaint) {
        onUpdated(resData.complaint as Complaint);
      }
      router.refresh();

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

  const workerOptions = [
    { value: "", label: "-- Unassigned --" },
    ...workers.map((w) => ({
      value: w.id,
      label: `${w.full_name} (${w.email})`,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {saveSuccess && (
        <InlineAlert
          type="success"
          title="Status Updated Successfully"
          message="The complaint status, assigned worker, and remarks have been updated and synchronized in real time."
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
          helperText="Change status to notify citizen and update pipeline."
        />

        <Select
          label="Assign Field Worker"
          {...register("assigned_worker_id")}
          options={workerOptions}
          helperText="Assign a municipal field worker. Assigning a worker will automatically transition status to In Progress."
        />
      </div>

      <Textarea
        label="Administrator Remarks / Action Notes"
        placeholder="e.g. Sanitation crew dispatched with pickup vehicle. Estimated cleanup within 4 hours..."
        rows={4}
        {...register("admin_remarks")}
        error={errors.admin_remarks?.message}
        helperText="Explain the resolution status or action instructions. Visible to both citizen and field personnel."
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
