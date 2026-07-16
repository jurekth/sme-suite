import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { orpc } from "@/utils/orpc";

export function useProjectUpdateMutation(refetchProject: () => void) {
  return useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully");
        refetchProject();
      },
      onError: (error) => toast.error(error.message),
    }),
  );
}
