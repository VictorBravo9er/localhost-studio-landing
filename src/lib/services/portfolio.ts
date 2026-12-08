import { supabase } from "@/lib/supabase/client";

export interface PortfolioItemRecord {
  id: string;
  inquiry_id: string | null;
  slug: string;
  title: string;
  category: string;
  location: string;
  status: "live" | "founding-slot" | "archived";
  summary: string;
  tags: string[];
  live_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Fetches published portfolio items from Supabase ordered by sort_order ASC, created_at ASC.
 * Returns an explicit error message on failure (never falls back to mock data).
 */
export async function getPublishedPortfolioItems(): Promise<{
  success: boolean;
  data?: PortfolioItemRecord[];
  error?: string;
}> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("*")
    .eq("is_published", true)
    .neq("status", "archived")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: (data ?? []) as PortfolioItemRecord[] };
}
