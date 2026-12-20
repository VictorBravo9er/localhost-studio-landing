-- Migration: create_portfolio_items_table
-- Description:
--   1. Creates public.portfolio_items table linked optionally to inbound_inquiries(id).
--   2. Enables RLS with public SELECT for published items and full access for admin_user.
--   3. Seeds the 3 founding client slots (omitting the self-referential localhost-studio entry).
--   Note: inbound_inquiries.status is an unconstrained TEXT column and supports
--   'request', 'in_progress', and 'completed' alongside existing statuses.

CREATE TABLE IF NOT EXISTS public.portfolio_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    inquiry_id uuid NULL REFERENCES public.inbound_inquiries(id) ON DELETE SET NULL,
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    category text NOT NULL,
    location text NOT NULL,
    status text NOT NULL CHECK (status IN ('live', 'founding-slot', 'archived')),
    summary text NOT NULL,
    tags text[] NOT NULL DEFAULT '{}',
    live_url text NULL,
    sort_order integer NOT NULL DEFAULT 0,
    is_published boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_items_published_order
    ON public.portfolio_items (is_published, sort_order ASC, created_at ASC);

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read of published portfolio items"
    ON public.portfolio_items
    FOR SELECT
    TO anon, authenticated
    USING (is_published = true);

GRANT SELECT ON TABLE public.portfolio_items TO anon, authenticated;
GRANT ALL ON TABLE public.portfolio_items TO admin_user;

INSERT INTO public.portfolio_items (
    slug,
    title,
    category,
    location,
    status,
    summary,
    tags,
    live_url,
    sort_order,
    is_published
) VALUES
(
    'founding-slot-1',
    'Founding Client Slot #1',
    'Hospitality / Local Dining',
    'Bay Area, CA',
    'founding-slot',
    'Reserved for an inaugural Bay Area restaurant, cafe, or hospitality partner seeking a custom web presence, menu experience, and direct reservation flow.',
    ARRAY['Founding Rate', 'Custom Build', 'SEO & Maps'],
    NULL,
    1,
    true
),
(
    'founding-slot-2',
    'Founding Client Slot #2',
    'Health & Wellness / Clinic',
    'Bay Area, CA',
    'founding-slot',
    'Reserved for a local clinic, dental practice, or wellness studio ready to modernize patient intake, booking, and mobile performance.',
    ARRAY['Founding Rate', 'Booking Flow', 'Mobile-First'],
    NULL,
    2,
    true
),
(
    'founding-slot-3',
    'Founding Client Slot #3',
    'Home Services / Trades',
    'Bay Area, CA',
    'founding-slot',
    'Reserved for a local contractor, auto shop, or service business needing a fast lead-capture site and automated quote request pipeline.',
    ARRAY['Founding Rate', 'Lead Capture', 'Fast Turnaround'],
    NULL,
    3,
    true
)
ON CONFLICT (slug) DO NOTHING;
