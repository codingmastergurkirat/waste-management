"use client";

import * as React from "react";
import Link from "next/link";
import { Complaint } from "@/types/database.types";
import { createClient } from "@/lib/supabase/client";
import { ComplaintCard } from "@/components/complaints/ComplaintCard";
import { ComplaintTable } from "@/components/complaints/ComplaintTable";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import {
  WASTE_CATEGORIES,
  COMPLAINT_STATUSES,
} from "@/lib/validations/complaint";
import { Filter, RotateCcw, Inbox } from "lucide-react";

export interface AdminComplaintsListProps {
  initialComplaints: Complaint[];
}

export function AdminComplaintsList({
  initialComplaints,
}: AdminComplaintsListProps) {
  const [complaints, setComplaints] = React.useState<Complaint[]>(initialComplaints);
  const [selectedStatus, setSelectedStatus] = React.useState<string>("All");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [searchQuery, setSearchQuery] = React.useState<string>("");

  const supabase = createClient();

  // Realtime subscription for admin complaints
  React.useEffect(() => {
    const channel = supabase
      .channel("admin-complaints-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "complaints",
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newComplaint = payload.new as Complaint;
            // Fetch profile for the new complaint
            const { data: profile } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", newComplaint.user_id)
              .single();
            setComplaints((prev) => [
              { ...newComplaint, profiles: profile },
              ...prev,
            ]);
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Complaint;
            setComplaints((prev) =>
              prev.map((c) =>
                c.id === updated.id ? { ...c, ...updated } : c
              )
            );
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setComplaints((prev) => prev.filter((c) => c.id !== oldId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Filtering
  const filteredComplaints = React.useMemo(() => {
    return complaints.filter((c) => {
      if (selectedStatus !== "All" && c.status !== selectedStatus) {
        return false;
      }
      if (selectedCategory !== "All" && c.waste_type !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTitle = c.title.toLowerCase().includes(query);
        const matchesLocation = c.location.toLowerCase().includes(query);
        const matchesCitizen =
          c.profiles?.full_name?.toLowerCase().includes(query) ||
          c.profiles?.email?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesLocation && !matchesCitizen) {
          return false;
        }
      }
      return true;
    });
  }, [complaints, selectedStatus, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSelectedStatus("All");
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-beige-soft/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="lg:col-span-2">
            <Input
              label="Search All Complaints"
              placeholder="Filter by title, street, or citizen name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div>
            <Select
              label="Status Filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {COMPLAINT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Select
              label="Category Filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {WASTE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-brand-secondary">
          <div>
            Showing <strong className="text-brand-text">{filteredComplaints.length}</strong> of{" "}
            {complaints.length} total municipal complaints
          </div>
          {(selectedStatus !== "All" || selectedCategory !== "All" || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-sky-600 hover:text-sky-700 underline flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Complaints Presentation */}
      {filteredComplaints.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-beige-soft/90 shadow-xs space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Inbox className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-brand-text">
            No complaints found
          </h3>
          <p className="text-sm text-brand-secondary max-w-sm mx-auto">
            No waste reports match the selected filters.
          </p>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Clear Filters
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile view: Stacked cards */}
          <div className="block lg:hidden space-y-4">
            {filteredComplaints.map((c) => (
              <div key={c.id} className="relative">
                <ComplaintCard complaint={c} hrefPrefix="/admin/complaints" />
                <div className="px-5 py-2 bg-slate-50 border-x border-b border-beige-soft/90 rounded-b-2xl -mt-2 text-xs text-brand-secondary flex items-center justify-between">
                  <span>Reported by:</span>
                  <span className="font-semibold text-brand-text">
                    {c.profiles?.full_name || "Citizen"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop view: Clean Table */}
          <div className="hidden lg:block">
            <ComplaintTable
              complaints={filteredComplaints}
              hrefPrefix="/admin/complaints"
              showCitizenInfo={true}
            />
          </div>
        </>
      )}
    </div>
  );
}
