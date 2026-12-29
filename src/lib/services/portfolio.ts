import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

export type PortfolioStatus = Database["public"]["Enums"]["portfolio_status"];

export interface PortfolioItemRecord {
  id: string;
  inquiry_id: string | null;
  slug: string;
  title: string;
  category: string;
  location: string;
  status: PortfolioStatus;
  summary: string;
  tags: string[];
  live_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioItemInput {
  inquiry_id?: string | null;
  slug: string;
  title: string;
  category: string;
  location: string;
  status: PortfolioStatus;
  summary: string;
  tags: string[];
  live_url?: string | null;
  sort_order?: number;
  is_published?: boolean;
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

export async function getAllPortfolioItemsAction(): Promise<{
  success: boolean;
  data?: PortfolioItemRecord[];
  error?: string;
}> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: (data ?? []) as PortfolioItemRecord[] };
}

export async function createPortfolioItemAction(
  input: PortfolioItemInput,
): Promise<{
  success: boolean;
  data?: PortfolioItemRecord;
  error?: string;
}> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .insert({
      inquiry_id: input.inquiry_id ?? null,
      slug: input.slug,
      title: input.title,
      category: input.category,
      location: input.location,
      status: input.status,
      summary: input.summary,
      tags: input.tags,
      live_url: input.live_url || null,
      sort_order: input.sort_order ?? 0,
      is_published: input.is_published ?? true,
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data as PortfolioItemRecord };
}

export async function updatePortfolioItemAction(
  id: string,
  updates: Partial<PortfolioItemInput>,
): Promise<{
  success: boolean;
  data?: PortfolioItemRecord;
  error?: string;
}> {
  const { data, error } = await supabase
    .from("portfolio_items")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data as PortfolioItemRecord };
}
