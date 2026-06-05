import { Router, type IRouter } from "express";
import { supabase } from "../lib/supabase";
import {
  GetBotProfileParams,
  GetBotProfileResponse,
  UpdateBotProfileParams,
  UpdateBotProfileBody,
  UpdateBotProfileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get(
  "/guilds/:guildId/bot-profile",
  async (req, res): Promise<void> => {
    const params = GetBotProfileParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    if (!supabase) {
      res.json({ guildId: params.data.guildId, nickname: null, avatarUrl: null, bannerUrl: null, bio: null });
      return;
    }

    const { data } = await supabase
      .from("bot_profiles")
      .select("*")
      .eq("guild_id", params.data.guildId)
      .single();

    if (!data) {
      res.json({ guildId: params.data.guildId, nickname: null, avatarUrl: null, bannerUrl: null, bio: null });
      return;
    }

    res.json(
      GetBotProfileResponse.parse({
        guildId: data.guild_id,
        nickname: data.nickname ?? null,
        avatarUrl: data.avatar_url ?? null,
        bannerUrl: data.banner_url ?? null,
        bio: data.bio ?? null,
      })
    );
  }
);

router.put(
  "/guilds/:guildId/bot-profile",
  async (req, res): Promise<void> => {
    const params = UpdateBotProfileParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = UpdateBotProfileBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    if (!supabase) {
      res.status(503).json({ error: "Supabase not configured" });
      return;
    }

    const upsertData: Record<string, unknown> = { guild_id: params.data.guildId };
    if (body.data.nickname !== undefined) upsertData.nickname = body.data.nickname;
    if (body.data.avatarUrl !== undefined) upsertData.avatar_url = body.data.avatarUrl;
    if (body.data.bannerUrl !== undefined) upsertData.banner_url = body.data.bannerUrl;
    if (body.data.bio !== undefined) upsertData.bio = body.data.bio;

    const { data, error } = await supabase
      .from("bot_profiles")
      .upsert(upsertData, { onConflict: "guild_id" })
      .select("*")
      .single();

    if (error || !data) {
      req.log.error({ error }, "Failed to update bot profile");
      res.status(500).json({ error: "Failed to update bot profile" });
      return;
    }

    res.json(
      UpdateBotProfileResponse.parse({
        guildId: data.guild_id,
        nickname: data.nickname ?? null,
        avatarUrl: data.avatar_url ?? null,
        bannerUrl: data.banner_url ?? null,
        bio: data.bio ?? null,
      })
    );
  }
);

export default router;
