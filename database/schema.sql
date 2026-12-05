CREATE TABLE IF NOT EXISTS bot_sessions (
    id UUID PRIMARY KEY,

    owner_token_hash CHAR(64) NOT NULL UNIQUE,

    status TEXT NOT NULL DEFAULT 'starting',

    method TEXT NOT NULL
        CHECK (method IN ('qr', 'pair')),

    phone TEXT,

    settings JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    last_connected_at TIMESTAMPTZ,

    ended_at TIMESTAMPTZ,

    last_error TEXT
);

-- Ajoute settings aux anciennes tables si nécessaire.
ALTER TABLE bot_sessions
ADD COLUMN IF NOT EXISTS settings JSONB
NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS bot_sessions_status_idx
ON bot_sessions(status);

CREATE TABLE IF NOT EXISTS baileys_auth_state (
    session_id UUID NOT NULL
        REFERENCES bot_sessions(id)
        ON DELETE CASCADE,

    key_type TEXT NOT NULL,

    key_id TEXT NOT NULL,

    encrypted_value TEXT NOT NULL,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (
        session_id,
        key_type,
        key_id
    )
);

CREATE INDEX IF NOT EXISTS baileys_auth_session_idx
ON baileys_auth_state(session_id);


-- ==================================================
-- THE PAIN MD — PERMANENT PLATFORM STATISTICS
-- ==================================================

CREATE TABLE IF NOT EXISTS platform_stats (
    id SMALLINT PRIMARY KEY CHECK (id = 1),

    total_sessions_created BIGINT NOT NULL DEFAULT 0
);

-- Initialise le compteur une seule fois.
-- Les sessions déjà présentes sont prises en compte.
INSERT INTO platform_stats (
    id,
    total_sessions_created
)
SELECT
    1,
    COUNT(*)
FROM bot_sessions
ON CONFLICT (id) DO NOTHING;


-- Fonction qui augmente le compteur à chaque création.
CREATE OR REPLACE FUNCTION pain_md_count_new_session()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE platform_stats
    SET total_sessions_created = total_sessions_created + 1
    WHERE id = 1;

    RETURN NEW;
END;
$$;


-- Évite de créer plusieurs triggers identiques.
DROP TRIGGER IF EXISTS pain_md_session_created
ON bot_sessions;

CREATE TRIGGER pain_md_session_created
AFTER INSERT ON bot_sessions
FOR EACH ROW
EXECUTE FUNCTION pain_md_count_new_session();
