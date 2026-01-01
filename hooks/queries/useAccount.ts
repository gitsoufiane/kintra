import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAccount } from "@/lib/queries/api/account";

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      // Clear all cached queries
      queryClient.clear();
    },
  });
}
