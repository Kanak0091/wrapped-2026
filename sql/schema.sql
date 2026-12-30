-- 1. Stores the global count of Vision Cards created 
CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY,
    cards_created INTEGER NOT NULL DEFAULT 0
);

-- Insert the single counter row (id = 1) if it doesn't exist yet 
INSERT INTO stats (id, cards_created)
VALUES (1,0)
ON CONFLICT (id) DO NOTHING ;

-- 2. Store public 2027 wishes posted to the Wish Wall
CREATE TABLE IF NOT EXISTS wishes (
    id SERIAL PRIMARY KEY,
    message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 160),
    vibe VARCHAR(20) NOT NULL DEFAULT 'Dreamer',
    ip_hash VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speed up loading the newest wishes first 
CREATE INDEX IF NOT EXISTS idx_wishes_created_at
ON wishes (created_at DESC);