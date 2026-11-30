"use client";

import * as React from "react";
import { User } from "@/types/database.types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { formatDate } from "@/lib/utils";
import {
  HardHat,
  UserPlus,
  Copy,
  Check,
  CheckCircle2,
  Calendar,
  Mail,
  ShieldCheck,
  Inbox,
  Lock,
} from "lucide-react";

interface WorkerWithStats extends User {
  total_assigned: number;
  in_progress: number;
  resolved: number;
}

export interface WorkerManagementClientProps {
  initialWorkers: WorkerWithStats[];
}

export function WorkerManagementClient({
  initialWorkers,
}: WorkerManagementClientProps) {
  const [workers, setWorkers] = React.useState<WorkerWithStats[]>(initialWorkers);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Form inputs
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Provisioned credentials banner
  const [createdCredentials, setCreatedCredentials] = React.useState<{
    email: string;
    password: string;
    name: string;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/create-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create worker account");
      }

      setCreatedCredentials({
        name: fullName,
        email,
        password,
      });

      // Append new worker to list
      const newWorker: WorkerWithStats = {
        ...data.worker,
        total_assigned: 0,
        in_progress: 0,
        resolved: 0,
      };
      setWorkers((prev) => [newWorker, ...prev]);

      // Reset form
      setFullName("");
      setEmail("");
      setPassword("");
      setIsCreateModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCredentials = () => {
    if (!createdCredentials) return;
    const text = `Smart Waste Management - Field Worker Credentials\nName: ${createdCredentials.name}\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nLogin at: ${window.location.origin}/login`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold uppercase tracking-wider">
            <HardHat className="w-3.5 h-3.5 text-emerald-800" />
            Field Personnel Directory
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Municipal Field Workers
          </h1>
          <p className="text-sm text-slate-500 max-w-xl">
            Provision and manage field worker accounts. Workers cannot register independently; administrators create accounts and distribute credentials.
          </p>
        </div>

        <div className="shrink-0">
          <Button
            variant="primary"
            size="lg"
            onClick={() => setIsCreateModalOpen(true)}
            className="gap-2 w-full sm:w-auto"
          >
            <UserPlus className="w-5 h-5" />
            Create Worker Account
          </Button>
        </div>
      </div>

      {/* Provisioned credentials banner */}
      {createdCredentials && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4 animate-in fade-in">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-emerald-950">
                  Worker Account Successfully Provisioned
                </h3>
                <p className="text-sm text-emerald-900">
                  Copy and provide these credentials to the worker. They can now log in at the main sign-in page.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={copyCredentials}
              className="gap-1.5 shrink-0 bg-white"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Credentials
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white rounded-xl border border-emerald-200 text-xs font-mono">
            <div>
              <span className="text-slate-400 block font-sans text-[11px]">Worker Name</span>
              <span className="font-bold text-slate-900">{createdCredentials.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-sans text-[11px]">Email / Login</span>
              <span className="font-bold text-slate-900">{createdCredentials.email}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-sans text-[11px]">Password</span>
              <span className="font-bold text-emerald-900">{createdCredentials.password}</span>
            </div>
          </div>
        </div>
      )}

      {/* Workers Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Registered Field Personnel ({workers.length})
          </h2>
        </div>

        {workers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              No field workers created yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create your first worker account above to start assigning cleanup tasks.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th scope="col" className="px-6 py-3.5">
                    Worker
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Assigned Tasks
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    In Progress
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Completed
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Provisioned Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {workers.map((worker) => (
                  <tr key={worker.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-xs">
                          {worker.full_name?.charAt(0) || "W"}
                        </div>
                        <span className="font-semibold text-slate-900">
                          {worker.full_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-xs">
                      {worker.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-bold text-slate-900 text-xs">
                        {worker.total_assigned}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-900">
                        {worker.in_progress} active
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-900">
                        {worker.resolved} cleanups
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                      {formatDate(worker.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Worker Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => !isSubmitting && setIsCreateModalOpen(false)}
        title="Provision Field Worker Account"
        description="Create a new municipal worker account. Credentials will be generated and authenticated securely via Clerk."
        maxWidth="md"
      >
        <form onSubmit={handleCreateWorker} className="space-y-4 py-2">
          {errorMsg && (
            <InlineAlert
              type="error"
              title="Creation Failed"
              message={errorMsg}
              onClose={() => setErrorMsg(null)}
            />
          )}

          <Input
            label="Full Name"
            placeholder="e.g. John Doe"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="worker@wasteoperations.local"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            helperText="The worker will use this email address to sign in."
          />

          <Input
            label="Initial Password"
            type="password"
            placeholder="Minimum 8 characters"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="Provide at least 8 characters. You can share this password with the worker."
          />

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              className="gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Create Worker
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
