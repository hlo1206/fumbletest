import { Router, type IRouter } from "express";
import { supabase } from "../lib/supabase";
import {
  ListTemplatesParams,
  ListTemplatesResponse,
  CreateTemplateParams,
  CreateTemplateBody,
  GetTemplateParams,
  GetTemplateResponse,
  UpdateTemplateParams,
  UpdateTemplateBody,
  UpdateTemplateResponse,
  DeleteTemplateParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/guilds/:guildId/templates", async (req, res): Promise<void> => {
  const params = ListTemplatesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (!supabase) {
    res.json([]);
    return;
  }

  const { data, error } = await supabase
    .from("message_templates")
    .select("*")
    .eq("guild_id", params.data.guildId)
    .order("created_at", { ascending: false });

  if (error) {
    req.log.error({ error }, "Failed to fetch templates");
    res.status(500).json({ error: "Failed to fetch templates" });
    return;
  }

  const templates = (data ?? []).map(mapTemplate);
  res.json(ListTemplatesResponse.parse(templates));
});

router.post("/guilds/:guildId/templates", async (req, res): Promise<void> => {
  const params = CreateTemplateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = CreateTemplateBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  if (!supabase) {
    res.status(503).json({ error: "Supabase not configured" });
    return;
  }

  const { data, error } = await supabase
    .from("message_templates")
    .insert({
      guild_id: params.data.guildId,
      name: body.data.name,
      type: body.data.type,
      content: body.data.content ?? null,
      embed: body.data.embed ?? null,
      buttons: body.data.buttons ?? [],
      sticky_channel_id: body.data.stickyChannelId ?? null,
    })
    .select("*")
    .single();

  if (error) {
    req.log.error({ error }, "Failed to create template");
    if (error.code === "23505") {
      res.status(409).json({ error: "Template name must be unique per server" });
      return;
    }
    res.status(500).json({ error: "Failed to create template" });
    return;
  }

  res.status(201).json(GetTemplateResponse.parse(mapTemplate(data)));
});

router.get(
  "/guilds/:guildId/templates/:templateId",
  async (req, res): Promise<void> => {
    const params = GetTemplateParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    if (!supabase) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { data, error } = await supabase
      .from("message_templates")
      .select("*")
      .eq("id", params.data.templateId)
      .eq("guild_id", params.data.guildId)
      .single();

    if (error || !data) {
      res.status(404).json({ error: "Template not found" });
      return;
    }

    res.json(GetTemplateResponse.parse(mapTemplate(data)));
  }
);

router.put(
  "/guilds/:guildId/templates/:templateId",
  async (req, res): Promise<void> => {
    const params = UpdateTemplateParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = UpdateTemplateBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    if (!supabase) {
      res.status(503).json({ error: "Supabase not configured" });
      return;
    }

    const updateData: Record<string, unknown> = {};
    if (body.data.name != null) updateData.name = body.data.name;
    if (body.data.type != null) updateData.type = body.data.type;
    if (body.data.content !== undefined) updateData.content = body.data.content;
    if (body.data.embed !== undefined) updateData.embed = body.data.embed;
    if (body.data.buttons !== undefined) updateData.buttons = body.data.buttons;
    if (body.data.stickyChannelId !== undefined)
      updateData.sticky_channel_id = body.data.stickyChannelId;

    const { data, error } = await supabase
      .from("message_templates")
      .update(updateData)
      .eq("id", params.data.templateId)
      .eq("guild_id", params.data.guildId)
      .select("*")
      .single();

    if (error || !data) {
      req.log.error({ error }, "Failed to update template");
      res.status(404).json({ error: "Template not found or update failed" });
      return;
    }

    res.json(UpdateTemplateResponse.parse(mapTemplate(data)));
  }
);

router.delete(
  "/guilds/:guildId/templates/:templateId",
  async (req, res): Promise<void> => {
    const params = DeleteTemplateParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    if (!supabase) {
      res.status(503).json({ error: "Supabase not configured" });
      return;
    }

    const { error } = await supabase
      .from("message_templates")
      .delete()
      .eq("id", params.data.templateId)
      .eq("guild_id", params.data.guildId);

    if (error) {
      req.log.error({ error }, "Failed to delete template");
      res.status(500).json({ error: "Failed to delete template" });
      return;
    }

    res.sendStatus(204);
  }
);

function mapTemplate(row: Record<string, unknown>) {
  return {
    id: row.id,
    guildId: row.guild_id,
    name: row.name,
    type: row.type,
    content: row.content ?? null,
    embed: row.embed ?? null,
    buttons: row.buttons ?? [],
    stickyChannelId: row.sticky_channel_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export default router;
