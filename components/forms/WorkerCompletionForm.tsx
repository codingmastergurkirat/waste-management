"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Complaint } from "@/types/database.types";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { InlineAlert } from "@/components/ui/InlineAlert";
import {
  UploadCloud,
  X,
  CheckCircle2,
  Camera,
  AlertCircle,
  Save,
} from "lucide-react";

export interface WorkerCompletionFormProps {
  complaint: Complaint;
  onCompleted?: (updated: Complaint) => void;
}

export function WorkerCompletionForm({
  complaint,
  onCompleted,
}: WorkerCompletionFormProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState("");

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isSuccess, setIsSuccess] = React.useState(false);

  const supabase = createClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedMimeTypes.includes(file.type)) {
      setFileError("Please upload a JPG, PNG, or WebP photo.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileError("Photo must be 5 MB or less.");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedFile) {
      setFileError("You must upload a photo demonstrating the completed cleanup.");
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Upload cleanup completion photo to Supabase storage
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `completion/${complaint.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("completion-images")
        .upload(fileName, selectedFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Failed to upload cleanup photo: ${uploadError.message}`);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("completion-images").getPublicUrl(fileName);

      // 2. Submit completion via API
      const res = await fetch(`/api/worker/tasks/${complaint.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completion_image_url: publicUrl,
          notes,
        }),
      });

      const resData = await res.json();

      if (!res.ok) {
        throw new Error(resData.error || "Failed to mark task as resolved.");
      }

      setIsSuccess(true);
      if (onCompleted && resData.complaint) {
        onCompleted(resData.complaint as Complaint);
      }
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess || complaint.status === "Resolved") {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-950 font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-800" />
          <span>Task Marked as Resolved</span>
        </div>
        <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
          The completion photo and notes have been verified and submitted. The status is now synchronized live to the administrator portal and reporting citizen.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMsg && (
        <InlineAlert
          type="error"
          title="Completion Failed"
          message={errorMsg}
          onClose={() => setErrorMsg(null)}
        />
      )}

      {/* Completion Photo Upload */}
      <div className="space-y-2 text-left">
        <label className="block text-sm font-semibold text-slate-800">
          Upload Cleanup Verification Photo <span className="text-rose-500">*</span>
        </label>
        <p className="text-xs text-slate-500">
          Take a clear photo of the cleaned site to prove the task has been fulfilled. Max 5 MB.
        </p>

        {!previewUrl ? (
          <label
            htmlFor="worker-completion-photo"
            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-emerald-700 rounded-xl bg-slate-50 hover:bg-emerald-50/30 cursor-pointer transition-colors"
          >
            <Camera className="w-8 h-8 text-emerald-800 mb-2" />
            <p className="text-sm font-semibold text-slate-800">
              Click to select cleanup photo
            </p>
            <p className="text-xs text-slate-400 mt-1">PNG, JPG, or WebP up to 5MB</p>
            <input
              id="worker-completion-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        ) : (
          <div className="relative w-full max-w-sm rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
            <div className="relative w-full h-52">
              <Image
                src={previewUrl}
                alt="Cleanup verification"
                fill
                className="object-cover"
              />
            </div>
            <div className="p-3 bg-white flex items-center justify-between border-t border-slate-100">
              <span className="text-xs text-slate-500 truncate max-w-[200px]">
                {selectedFile?.name}
              </span>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 p-1 rounded"
              >
                <X className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        )}

        {fileError && (
          <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {fileError}
          </p>
        )}
      </div>

      <Textarea
        label="Worker Completion Remarks / Notes (Optional)"
        placeholder="e.g. Cleared 150kg of plastic and organic waste. Area swept and disinfected."
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        helperText="Add any details about equipment used or notes for the municipal administrator."
      />

      <div className="pt-2 flex items-center justify-end gap-3">
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          className="gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          Mark Task Complete
        </Button>
      </div>
    </form>
  );
}
