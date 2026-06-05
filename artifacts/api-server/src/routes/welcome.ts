import { Router, type IRouter } from "express";
import { supabase } from "../lib/supabase";
import {
  GetWelcomeSettingsParams,
  GetWelcomeSettingsResponse,
  UpdateWelcomeSettingsParams,
  UpdateWelcomeSettingsBody,
  UpdateWelcomeSettingsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get(
  "/guilds/:guildId/welcome",
  async (req, res): Promise<void> => {
    const params = GetWelcomeSettingsParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    if (!supabase) {
      res.json({ guildId: params.data.guildId, enabled: false, channelId: null, templateId: null, customContent: null });
      return;
    }

    const { data } = await supabase
      .from("welcome_settings")
      .select("*")
      .eq("guild_id", params.data.guildId)
      .single();

    if (!data) {
      res.json({ guildId: params.data.guildId, enabled: false, channelId: null, templateId: null, customContent: null });
      return;
    }

    res.json(
      GetWelcomeSettingsResponse.parse({
        guildId: data.guild_id,
        enabled: data.enabled,
        channelId: data.channel_id ?? null,
        templateId: data.template_id ?? null,
        customContent: data.custom_content ?? null,
      })
    );
  }
);

router.put(
  "/guilds/:guildId/welcome",
  async (req, res): Promise<void> => {
    const params = UpdateWelcomeSettingsParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = UpdateWelcomeSettingsBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    if (!supabase) {
      res.status(503).json({ error: "Supabase not configured" });
      return;
    }

    const upsertData: Record<string, unknown> = { guild_id: params.data.guildId };
    if (body.data.enabled != null) upsertData.enabled = body.data.enabled;
    if (body.data.channelId !== undefined) upsertData.channel_id = body.data.channelId;
    if (body.data.templateId !== undefined) upsertData.template_id = body.data.templateId;
    if (body.data.customContent !== undefined) upsertData.custom_content = body.data.customContent;

    const { data, error } = await supabase
      .from("welcome_settings")
      .upsert(upsertData, { onConflict: "guild_id" })
      .select("*")
      .single();

    if (error || !data) {
      req.log.error({ error }, "Failed to update welcome settings");
      res.status(500).json({ error: "Failed to update welcome settings" });
      return;
    }

    res.json(
      UpdateWelcomeSettingsResponse.parse({
        guildId: data.guild_id,
        enabled: data.enabled,
        channelId: data.channel_id ?? null,
        templateId: data.template_id ?? null,
        customContent: data.custom_content ?? null,
      })
    );
  }
);

export default router;
