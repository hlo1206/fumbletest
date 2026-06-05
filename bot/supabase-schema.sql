-- ============================================
-- Fumble Bot — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Guilds (registered servers)
-- ============================================
CREATE TABLE IF NOT EXISTS guilds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Message Templates
-- ============================================
CREATE TABLE IF NOT EXISTS message_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guild_id TEXT NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('simple', 'embed')),
  content TEXT,
  embed JSONB,
  buttons JSONB DEFAULT '[]',
  sticky_channel_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guild_id, name)
);

-- ============================================
-- Welcome Settings
-- ============================================
CREATE TABLE IF NOT EXISTS welcome_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT FALSE,
  channel_id TEXT,
  template_id UUID REFERENCES message_templates(id) ON DELETE SET NULL,
  custom_content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Leave Settings
-- ============================================
CREATE TABLE IF NOT EXISTS leave_settings (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT FALSE,
  channel_id TEXT,
  template_id UUID REFERENCES message_templates(id) ON DELETE SET NULL,
  custom_content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Bot Profiles (per-server)
-- ============================================
CREATE TABLE IF NOT EXISTS bot_profiles (
  guild_id TEXT PRIMARY KEY REFERENCES guilds(id) ON DELETE CASCADE,
  nickname TEXT,
  avatar_url TEXT,
  banner_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Auto-update updated_at trigger
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER guilds_updated_at BEFORE UPDATE ON guilds FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER templates_updated_at BEFORE UPDATE ON message_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER welcome_updated_at BEFORE UPDATE ON welcome_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER leave_updated_at BEFORE UPDATE ON leave_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bot_profiles_updated_at BEFORE UPDATE ON bot_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Row Level Security
-- ============================================
ALTER TABLE guilds ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE welcome_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_profiles ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS (bot uses service key)
-- Dashboard uses anon key + Discord user JWT

-- Allow service role full access (bot)
CREATE POLICY "Service role full access" ON guilds FOR ALL TO service_role USING (true);
CREATE POLICY "Service role full access" ON message_templates FOR ALL TO service_role USING (true);
CREATE POLICY "Service role full access" ON welcome_settings FOR ALL TO service_role USING (true);
CREATE POLICY "Service role full access" ON leave_settings FOR ALL TO service_role USING (true);
CREATE POLICY "Service role full access" ON bot_profiles FOR ALL TO service_role USING (true);

-- Authenticated users can read guilds
CREATE POLICY "Auth read guilds" ON guilds FOR SELECT TO authenticated USING (true);

-- Auth users can CRUD their guild's data (guild membership verified in app)
CREATE POLICY "Auth manage templates" ON message_templates FOR ALL TO authenticated USING (true);
CREATE POLICY "Auth manage welcome" ON welcome_settings FOR ALL TO authenticated USING (true);
CREATE POLICY "Auth manage leave" ON leave_settings FOR ALL TO authenticated USING (true);
CREATE POLICY "Auth manage bot_profiles" ON bot_profiles FOR ALL TO authenticated USING (true);
