import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Trans, useLingui } from "@lingui/react/macro";
import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { useProjectPlan } from "@/hooks/use-project-plan";
import { orpc } from "@/utils/orpc";

import { TabHeader } from "../shared";
import type { SettingsTabProps } from "../../lib/types";

export function MembersTabForm({ projectId }: SettingsTabProps) {
  const { t } = useLingui();
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;
  const { isPro } = useProjectPlan(projectId);

  const membersQuery = useQuery(
    orpc.projectMember.list.queryOptions({ input: { projectId } }),
  );

  const members = membersQuery.data ?? [];
  const isOwner = members.some(
    (m) => m.role === "owner" && m.userId === currentUserId,
  );

  const [email, setEmail] = useState("");

  const addMember = useMutation(
    orpc.projectMember.add.mutationOptions({
      onSuccess: () => {
        toast.success(t`Member added`);
        setEmail("");
        membersQuery.refetch();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const removeMember = useMutation(
    orpc.projectMember.remove.mutationOptions({
      onSuccess: () => {
        toast.success(t`Member removed`);
        membersQuery.refetch();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    addMember.mutate({ projectId, email: trimmed });
  }

  return (
    <div className="max-w-[628px]">
      <TabHeader title={t`Team`} description={t`Manage who can access and edit this project.`} />

      {isOwner && !isPro && (
        <div className="mb-[28px] rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-4">
          <div className="text-[15px] font-semibold text-[#111]">
            <Trans>Inviting members is a Pro feature</Trans>
          </div>
          <p className="mt-1 text-[13px] font-medium text-[#666]">
            <Trans>Upgrade this project to Pro from the Billing tab to collaborate with teammates. Members you add inherit the project's Pro plan.</Trans>
          </p>
        </div>
      )}

      {isOwner && isPro && (
        <form onSubmit={handleAdd} className="mb-[28px] flex items-end gap-[12px]">
          <div className="flex-1">
            <label className="mb-[8px] block text-[13px] font-semibold text-[#666]">
              <Trans>Add a member by email</Trans>
            </label>
            <Input
              variant="secondary"
              type="email"
              placeholder="teammate@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={addMember.isPending || !email.trim()}
            className="h-9 rounded-full px-5"
          >
            {addMember.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {addMember.isPending ? t`Adding...` : t`Add`}
          </Button>
        </form>
      )}

      <div className="space-y-[12px]">
        {membersQuery.isLoading && (
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#666]">
            <Loader2 className="h-4 w-4 animate-spin" /> <Trans>Loading members...</Trans>
          </div>
        )}

        {members.map((member) => (
          <div
            key={member.userId}
            className="flex items-center justify-between rounded-xl border border-[#e5e5e5] bg-white p-4"
          >
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold text-[#111]">
                {member.name}
              </div>
              <p className="mt-1 truncate text-[13px] font-medium text-[#666]">
                {member.email}
              </p>
            </div>
            <div className="flex items-center gap-[12px]">
              <span className="rounded-full bg-[#f1f1f1] px-[10px] py-[4px] text-[12px] font-semibold capitalize text-[#666]">
                {member.role}
              </span>
              {isOwner && member.role !== "owner" && (
                <button
                  type="button"
                  aria-label={t`Remove ${member.email}`}
                  onClick={() =>
                    removeMember.mutate({ projectId, userId: member.userId })
                  }
                  disabled={removeMember.isPending}
                  className="text-[#999] hover:text-[#e00] disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
