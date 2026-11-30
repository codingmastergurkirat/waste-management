"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import {
  complaintSchema,
  ComplaintFormData,
  WASTE_CATEGORIES,
} from "@/lib/validations/complaint";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { InlineAlert } from "@/components/ui/InlineAlert";
import {
  UploadCloud,
  X,
  FileCheck,
  AlertCircle,
  ArrowRight,
  Send,
  MapPin,
  Navigation,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export function ComplaintForm() {
  const { user } = useUser();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = React.useState(false);
  const [pendingFormData, setPendingFormData] =
    React.useState<ComplaintFormData | null>(null);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [createdComplaintId, setCreatedComplaintId] = React.useState<string | null>(
    null
  );

  // Geolocation state
  const [isLocating, setIsLocating] = React.useState(false);
  const [geoStatus, setGeoStatus] = React.useState<"idle" | "success" | "failed">(
    "idle"
  );
  const [coords, setCoords] = React.useState<{ lat: number; lng: number } | null>(
    null
  );

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      title: "",
      description: "",
      waste_type: "Household Waste",
      location: "",
      latitude: null,
      longitude: null,
    },
  });

  // Attempt automatic geolocation on mount
  React.useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("failed");
      return;
    }

    setIsLocating(true);
    setGeoStatus("idle");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoords({ lat, lng });
        setValue("latitude", lat);
        setValue("longitude", lng);

        try {
          // Attempt reverse geocoding via OpenStreetMap Nominatim
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { "Accept-Language": "en" } }
          );
          if (res.ok) {
            const data = await res.json();
            if (data.display_name) {
              setValue("location", data.display_name);
              setGeoStatus("success");
              setIsLocating(false);
              return;
            }
          }
        } catch {
          // Fallback if reverse geocode fails
        }

        setValue("location", `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        setGeoStatus("success");
        setIsLocating(false);
      },
      (error) => {
        console.warn("Geolocation detection failed:", error.message);
        setGeoStatus("failed");
        setIsLocating(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Handle file selection with validation (Max 5MB, JPG/PNG/WebP)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedMimeTypes.includes(file.type)) {
      setFileError("Please upload a JPG, PNG, or WebP image file.");
      return;
    }

    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSizeBytes) {
      setFileError("Image size must be 5 MB or less.");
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

  // Called when form passes client-side validation: open confirmation dialog
  const onFormValid = (data: ComplaintFormData) => {
    setPendingFormData(data);
    setIsConfirmModalOpen(true);
  };

  // Called when user clicks "Confirm & Submit" inside modal
  const handleConfirmedSubmit = async () => {
    if (!pendingFormData) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      let uploadedImageUrl: string | null = null;

      // 1. Upload image to Supabase Storage if attached
      if (selectedFile) {
        const fileExt = selectedFile.name.split(".").pop();
        const userId = user?.id || "anonymous";
        const fileName = `${userId}/${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 8)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("complaint-images")
          .upload(fileName, selectedFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Failed to upload photo: ${uploadError.message}`);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("complaint-images").getPublicUrl(fileName);

        uploadedImageUrl = publicUrl;
      }

      // 2. Insert complaint record via server API
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pendingFormData,
          latitude: coords?.lat || pendingFormData.latitude || null,
          longitude: coords?.lng || pendingFormData.longitude || null,
          image_url: uploadedImageUrl,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || "Failed to create complaint record.");
      }

      setCreatedComplaintId(resData.id);
      setIsConfirmModalOpen(false);
      reset();
      handleRemoveImage();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setSubmitError(msg);
      setIsConfirmModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Inline Feedback Alerts */}
      {submitError && (
        <InlineAlert
          type="error"
          title="Submission Failed"
          message={submitError}
          onClose={() => setSubmitError(null)}
        />
      )}

      {createdComplaintId && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <FileCheck className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-base font-bold text-emerald-950">
                Complaint Submitted Successfully
              </h4>
              <p className="text-sm text-emerald-900 leading-relaxed">
                Your report has been logged and assigned status{" "}
                <span className="font-semibold text-emerald-950 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                  Submitted
                </span>
                . Our municipal operations team will review and dispatch workers.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href={`/complaints/${createdComplaintId}`}>
              <Button variant="primary" size="sm" className="gap-1.5">
                <span>View Submitted Report</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCreatedComplaintId(null)}
            >
              Submit Another Report
            </Button>
          </div>
        </div>
      )}

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit(onFormValid)} className="space-y-5">
        <Input
          label="Complaint Title"
          placeholder="e.g. Overflowing container on 5th Street"
          required
          {...register("title")}
          error={errors.title?.message}
          helperText="A clear, concise summary of the waste issue (5-100 characters)."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Select
            label="Waste Category"
            required
            {...register("waste_type")}
            error={errors.waste_type?.message}
            options={WASTE_CATEGORIES.map((cat) => ({
              value: cat,
              label: cat,
            }))}
            helperText="Select the type of waste requiring collection."
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-800">
                Location or Address <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={detectLocation}
                disabled={isLocating}
                className="text-xs font-semibold text-emerald-900 hover:text-emerald-950 flex items-center gap-1 transition-colors"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" /> Locating...
                  </>
                ) : (
                  <>
                    <Navigation className="w-3 h-3" /> Auto-Detect GPS
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <Input
                placeholder="e.g. 142 Elm Street, near City Park entrance"
                required
                {...register("location")}
                error={errors.location?.message}
              />
            </div>

            {geoStatus === "success" && (
              <p className="text-[11px] text-emerald-800 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                Location detected automatically via device GPS.
              </p>
            )}

            {geoStatus === "failed" && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Automatic location detection unavailable or permission denied. Please enter your location manually above.
                </span>
              </div>
            )}
          </div>
        </div>

        <Textarea
          label="Detailed Description"
          placeholder="Provide helpful context: volume of waste, potential hazards, duration it has been sitting, accessibility notes..."
          rows={4}
          required
          {...register("description")}
          error={errors.description?.message}
          helperText="Explain the problem in detail (10-1000 characters)."
        />

        {/* Optional Image Upload Section */}
        <div className="space-y-2 text-left">
          <label className="block text-sm font-semibold text-slate-800">
            Attach Photo (Optional)
          </label>
          <p className="text-xs text-slate-500">
            Photos help municipal crews identify the exact issue and estimate equipment needs. Max 5 MB (JPG, PNG, WebP).
          </p>

          {!previewUrl ? (
            <label
              htmlFor="complaint-photo-upload"
              className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-emerald-700 rounded-xl bg-slate-50 hover:bg-emerald-50/30 cursor-pointer transition-colors"
            >
              <UploadCloud className="w-8 h-8 text-emerald-800 mb-2" />
              <p className="text-sm font-semibold text-slate-800">
                Click to browse or drop an image
              </p>
              <p className="text-xs text-slate-400 mt-1">PNG, JPG, or WebP up to 5MB</p>
              <input
                id="complaint-photo-upload"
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
                  alt="Complaint Preview"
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

        {/* Action Button */}
        <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
          <Link href="/dashboard">
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            className="gap-2"
          >
            <Send className="w-4 h-4" />
            Review & Submit Complaint
          </Button>
        </div>
      </form>

      {/* Confirmation Dialog before Final Submission */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => !isSubmitting && setIsConfirmModalOpen(false)}
        title="Confirm Report Submission"
        description="Please confirm that the information provided below is accurate before submitting to municipal administrators."
        maxWidth="lg"
      >
        <div className="space-y-4 py-2 text-sm text-slate-800">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <div>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                Title
              </span>
              <p className="font-bold text-base text-slate-900">{pendingFormData?.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 font-medium uppercase tracking-wider">
                  Category
                </span>
                <p className="font-semibold text-slate-800">
                  {pendingFormData?.waste_type}
                </p>
              </div>
              <div>
                <span className="text-slate-500 font-medium uppercase tracking-wider">
                  Location
                </span>
                <p className="font-semibold text-slate-800">
                  {pendingFormData?.location}
                </p>
              </div>
            </div>
            {coords && (
              <div className="text-xs text-slate-500">
                <span>GPS Coordinates: </span>
                <span className="font-mono text-slate-700">
                  {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                </span>
              </div>
            )}
            <div>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                Description
              </span>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {pendingFormData?.description}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                Photo Attachment
              </span>
              <p className="text-xs font-medium text-slate-800">
                {selectedFile
                  ? `${selectedFile.name} (${(selectedFile.size / 1024 / 1024).toFixed(2)} MB)`
                  : "None attached"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsConfirmModalOpen(false)}
            >
              Edit Details
            </Button>
            <Button
              variant="primary"
              type="button"
              isLoading={isSubmitting}
              onClick={handleConfirmedSubmit}
              className="gap-2"
            >
              <Send className="w-4 h-4" />
              Confirm & Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
