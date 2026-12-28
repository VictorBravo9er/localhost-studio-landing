-- ==============================================================================
-- LocalHost Studio — Local Development Seed Data
-- Idempotent seed script executed during `supabase db reset`.
-- Seeds strictly:
--   1. The 3 founding client slots in public.portfolio_items
--   2. The 2 co-founder admin accounts in auth.users / auth.identities
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Founding Client Slots (public.portfolio_items)
-- ------------------------------------------------------------------------------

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
    'Sibsagar, Assam',
    'founding-slot'::public.portfolio_status,
    'Reserved for an inaugural Sibsagar restaurant, cafe, or homestay partner seeking a bilingual web presence, digital menu, and WhatsApp ordering flow.',
    ARRAY['Founding Rate', 'WhatsApp Menu', 'SEO & Maps'],
    NULL,
    1,
    true
),
(
    'founding-slot-2',
    'Founding Client Slot #2',
    'Clinics & Diagnostics',
    'Dibrugarh, Assam',
    'founding-slot'::public.portfolio_status,
    'Reserved for a Dibrugarh clinic, dental practice, or diagnostic centre ready to streamline patient enquiries, appointment booking, and mobile speed.',
    ARRAY['Founding Rate', 'Booking Flow', 'Mobile-First'],
    NULL,
    2,
    true
),
(
    'founding-slot-3',
    'Founding Client Slot #3',
    'Handloom, Retail & Local Shops',
    'Jorhat, Assam',
    'founding-slot'::public.portfolio_status,
    'Reserved for a Jorhat handloom store, jeweller, or sweet shop needing a fast product catalogue, UPI checkout, and WhatsApp order alerts.',
    ARRAY['Founding Rate', 'UPI Storefront', 'Fast Turnaround'],
    NULL,
    3,
    true
)
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. Two-User Admin Accounts (auth.users & auth.identities)
-- ------------------------------------------------------------------------------

SET search_path = public, extensions, auth;

DO $$
DECLARE
    _dev RECORD;
    _encrypted_pw TEXT;
    _default_pw TEXT := 'localhost_admin_change_me_2026!';
BEGIN
    _encrypted_pw := crypt(_default_pw, gen_salt('bf'));

    FOR _dev IN
        SELECT * FROM (VALUES
            ('a0000000-0000-0000-0000-000000000002'::uuid, 'rupam.krishna999@gmail.com', 'Rupam Krishna Bharali'),
            ('a0000000-0000-0000-0000-000000000003'::uuid, 'vikramjitborah@gmail.com', 'Vikramjit Borah')
        ) AS t(id, email, display_name)
    LOOP
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = _dev.email) THEN
            INSERT INTO auth.users (
                instance_id,
                id,
                aud,
                role,
                email,
                encrypted_password,
                email_confirmed_at,
                raw_app_meta_data,
                raw_user_meta_data,
                created_at,
                updated_at,
                confirmation_token,
                recovery_token,
                email_change_token_new,
                email_change,
                email_change_token_current,
                phone_change,
                phone_change_token,
                reauthentication_token
            ) VALUES (
                '00000000-0000-0000-0000-000000000000',
                _dev.id,
                'authenticated',
                'authenticated',
                _dev.email,
                _encrypted_pw,
                now(),
                '{"provider": "email", "providers": ["email"], "role": "admin_user"}'::jsonb,
                jsonb_build_object('name', _dev.display_name),
                now(),
                now(),
                encode(gen_random_bytes(32), 'hex'),
                '',
                '',
                '',
                '',
                '',
                '',
                ''
            );

            INSERT INTO auth.identities (
                id,
                user_id,
                identity_data,
                provider,
                provider_id,
                last_sign_in_at,
                created_at,
                updated_at
            ) VALUES (
                _dev.id,
                _dev.id,
                format('{"sub":"%s","email":"%s"}', _dev.id, _dev.email)::jsonb,
                'email',
                _dev.email,
                now(),
                now(),
                now()
            )
            ON CONFLICT DO NOTHING;
        ELSE
            UPDATE auth.users
            SET
                role = 'authenticated',
                raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin_user"}'::jsonb,
                raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('name', _dev.display_name),
                confirmation_token = COALESCE(confirmation_token, ''),
                recovery_token = COALESCE(recovery_token, ''),
                email_change_token_new = COALESCE(email_change_token_new, ''),
                email_change = COALESCE(email_change, ''),
                email_change_token_current = COALESCE(email_change_token_current, ''),
                phone_change = COALESCE(phone_change, ''),
                phone_change_token = COALESCE(phone_change_token, ''),
                reauthentication_token = COALESCE(reauthentication_token, ''),
                updated_at = now()
            WHERE email = _dev.email;
        END IF;
    END LOOP;
END $$;

RESET search_path;
