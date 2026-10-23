"use client";

import * as React from "react";
import Link from "next/link";
import { Complaint, ComplaintStatus, WasteCategory } from "@/types/database.types";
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
import {
  Search,
  PlusCircle,
  LayoutGrid,
  Table as TableIcon,
  Filter,
  RotateCcw,
} from "lucide-react";

export interface ComplaintsListClientProps {
  initialComplaints: Complaint[];
  userId: string;
}

export function ComplaintsListClient({
  initialComplaints,
  userId,
}: ComplaintsListClientProps) {
  const [complaints, setComplaints] = React.useState<Complaint[]>(initialComplaints);
  const [selectedStatus, setSelectedStatus] = React.useState<string>("All");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [viewMode, setViewMode] = React.useState<"grid" | "table">("grid");

  const supabase = createClient();

  // Supabase Realtime subscription to synchronize complaints when admin updates them
  React.useEffect(() => {
    const channel = supabase
      .channel(`citizen-complaints-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "complaints",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newComplaint = payload.new as Complaint;
            setComplaints((prev) => [newComplaint, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Complaint;
            setComplaints((prev) =>
              prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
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
  }, [supabase, userId]);

  // Filtering
  const filteredComplaints = React.useMemo(() => {
    return complaints.filter((c) => {
      // Status filter
      if (selectedStatus !== "All" && c.status !== selectedStatus) {
        return false;
      }
      // Category filter
      if (selectedCategory !== "All" && c.waste_type !== selectedCategory) {
        return false;
      }
      // Search query (title or location)
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTitle = c.title.toLowerCase().includes(query);
        const matchesLocation = c.location.toLowerCase().includes(query);
        if (!matchesTitle && !matchesLocation) {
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
      {/* Search & Filter Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-beige-soft/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Search */}
          <div className="lg:col-span-2">
            <Input
              label="Search Reports"
              placeholder="Search by title or street address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div>
            <Select
              label="Filter by Status"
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

          {/* Category Filter */}
          <div>
            <Select
              label="Filter by Category"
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

        {/* View toggle & Filter status line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-brand-secondary">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-brand-text">{filteredComplaints.length}</strong> of{" "}
              {complaints.length} complaints
            </span>
            {(selectedStatus !== "All" || selectedCategory !== "All" || searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-sky-600 hover:text-sky-700 underline flex items-center gap-1 font-semibold ml-2"
              >
                <RotateCcw className="w-3 h-3" /> Reset filters
              </button>
            )}
          </div>

          {/* View Mode Toggle for desktop */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-medium transition-colors ${
                viewMode === "grid"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-md flex items-center gap-1 text-xs font-medium transition-colors ${
                viewMode === "table"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Complaints List Display */}
      {filteredComplaints.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-beige-soft/90 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Filter className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-lg font-bold text-brand-text">
              No matching complaints
            </h3>
            <p className="text-sm text-brand-secondary">
              Try adjusting your search keywords, clearing status filters, or report a
              new waste issue.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Reset Filters
            </Button>
            <Link href="/complaints/new">
              <Button variant="primary" size="sm" className="gap-1.5">
                <PlusCircle className="w-4 h-4" />
                Report Waste
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile view is always stacked cards */}
          <div className="block sm:hidden space-y-4">
            {filteredComplaints.map((c) => (
              <ComplaintCard key={c.id} complaint={c} hrefPrefix="/complaints" />
            ))}
          </div>

          {/* Desktop view respects viewMode (grid or table) */}
          <div className="hidden sm:block">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredComplaints.map((c) => (
                  <ComplaintCard key={c.id} complaint={c} hrefPrefix="/complaints" />
                ))}
              </div>
            ) : (
              <ComplaintTable complaints={filteredComplaints} hrefPrefix="/complaints" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
