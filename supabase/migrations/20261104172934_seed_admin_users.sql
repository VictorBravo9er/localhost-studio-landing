-- ==============================================================================
-- Migration: Seed Admin Users (auth.users)
-- Description:
--   Creates or updates admin user accounts in auth.users and assigns their
--   native PostgreSQL role to 'admin_user', granting full RLS bypass.
-- ==============================================================================

-- Enable pgcrypto for password hashing if needed
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
DECLARE
    -- Configure your admin user details below
    _admin_email TEXT := 'admin@localhoststudio.app';
    _admin_password TEXT := 'localhost_admin_change_me_2026!';
    _admin_id UUID := 'a0000000-0000-0000-0000-000000000001'::uuid;
    _encrypted_pw TEXT;
BEGIN
    _encrypted_pw := crypt(_admin_password, gen_salt('bf'));

    -- 1. Insert or update the admin user in auth.users with role = 'admin_user'
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = _admin_email) THEN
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
            confirmation_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            _admin_id,
            'authenticated',
            'admin_user',
            _admin_email,
            _encrypted_pw,
            now(),
            '{"provider": "email", "providers": ["email"], "role": "admin_user"}'::jsonb,
            '{"name": "LocalHost Admin"}'::jsonb,
            now(),
            now(),
            encode(gen_random_bytes(32), 'hex')
        );

        -- Insert corresponding identity record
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
            _admin_id,
            _admin_id,
            format('{"sub":"%s","email":"%s"}', _admin_id, _admin_email)::jsonb,
            'email',
            _admin_email,
            now(),
            now(),
            now()
        );
    ELSE
        -- If user exists already, upgrade role to 'admin_user'
        UPDATE auth.users
        SET
            role = 'admin_user',
            raw_app_meta_data = raw_app_meta_data || '{"role": "admin_user"}'::jsonb,
            updated_at = now()
        WHERE email = _admin_email;
    END IF;
END $$;

