"use client";

import * as React from "react";
import Link from "next/link";
import { Complaint } from "@/types/database.types";
import { StatusBadge } from "@/components/complaints/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatDate, getWasteCategoryColor } from "@/lib/utils";
import {
  MapPin,
  Calendar,
  ArrowRight,
  HardHat,
  Inbox,
  CheckCircle2,
  Clock,
  ImageIcon,
} from "lucide-react";

export interface WorkerTasksListProps {
  initialComplaints: Complaint[];
}

export function WorkerTasksList({ initialComplaints }: WorkerTasksListProps) {
  const [complaints, setComplaints] = React.useState<Complaint[]>(initialComplaints);
  const [filterStatus, setFilterStatus] = React.useState<"all" | "in_progress" | "resolved">("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredTasks = React.useMemo(() => {
    return complaints.filter((c) => {
      if (filterStatus === "in_progress" && c.status !== "In Progress") {
        return false;
      }
      if (filterStatus === "resolved" && c.status !== "Resolved") {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTitle = c.title.toLowerCase().includes(query);
        const matchesLocation = c.location.toLowerCase().includes(query);
        if (!matchesTitle && !matchesLocation) return false;
      }
      return true;
    });
  }, [complaints, filterStatus, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search tasks by street or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1.5 rounded-lg transition-colors flex-1 sm:flex-initial ${
              filterStatus === "all"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({complaints.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("in_progress")}
            className={`px-3 py-1.5 rounded-lg transition-colors flex-1 sm:flex-initial flex items-center gap-1 justify-center ${
              filterStatus === "in_progress"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            In Progress (
            {complaints.filter((c) => c.status === "In Progress").length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("resolved")}
            className={`px-3 py-1.5 rounded-lg transition-colors flex-1 sm:flex-initial flex items-center gap-1 justify-center ${
              filterStatus === "resolved"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            Completed (
            {complaints.filter((c) => c.status === "Resolved").length})
          </button>
        </div>
      </div>

      {/* Task Cards */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No tasks found
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            {filterStatus === "in_progress"
              ? "You have no active tasks in progress."
              : "No tasks match your selected filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${getWasteCategoryColor(
                      task.waste_type
                    )}`}
                  >
                    {task.waste_type}
                  </span>
                  <StatusBadge status={task.status} size="sm" />
                </div>

                <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                  {task.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {task.description}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                    <span className="truncate">{task.location}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Reported {formatDate(task.created_at)}</span>
                  </div>

                  {task.image_url && (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-800 font-medium pt-0.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Citizen photo attached</span>
                    </div>
                  )}

                  {task.completion_image_url && (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-900 font-semibold pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Cleanup photo verified</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <Link href={`/worker/tasks/${task.id}`} className="w-full block">
                  <Button
                    variant={task.status === "Resolved" ? "outline" : "primary"}
                    size="sm"
                    className="w-full gap-1.5 justify-center"
                  >
                    <span>{task.status === "Resolved" ? "View Verification" : "Action Task"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
