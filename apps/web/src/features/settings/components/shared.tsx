import { Trans } from "@lingui/react/macro";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SaveButton({ isPending }: { isPending: boolean }) {
  return (
    <div className="mt-8 flex justify-end">
      <Button type="submit" disabled={isPending} className="h-9 rounded-full px-5">
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? <Trans>Saving...</Trans> : <Trans>Save changes</Trans>}
      </Button>
    </div>
  );
}

export function TabHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
        {title}
      </h1>
      <p className="mb-[28px] text-[15px] font-semibold leading-5 text-[#666]">
        {description}
      </p>
    </>
  );
}
