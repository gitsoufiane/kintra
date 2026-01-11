import { supabase } from "@/lib/supabase";
import { CreateReportInput, Report } from "@/types";

/**
 * Create a new report for content moderation
 */
export async function createReport(input: CreateReportInput): Promise<Report> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: user.id,
      report_type: input.report_type,
      target_id: input.target_id,
      reason: input.reason,
      description: input.description || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get reports submitted by the current user
 */
export async function getMyReports(): Promise<Report[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .eq("reporter_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}
