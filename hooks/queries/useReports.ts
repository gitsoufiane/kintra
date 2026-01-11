import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import { createReport } from "@/lib/queries/api/reports";
import { CreateReportInput, Report } from "@/types";

/**
 * Hook for creating a report (content moderation)
 */
export function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateReportInput) => createReport(input),
    onSuccess: () => {
      // Invalidate reports list cache
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}
