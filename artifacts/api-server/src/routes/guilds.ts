import { Router, type IRouter } from "express";
import { supabase } from "../lib/supabase";
import {
  ListGuildsResponse,
  GetGuildResponse,
  GetGuildParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/guilds", async (req, res): Promise<void> => {
  if (!supabase) {
    res.json([]);
    return;
  }

  const { data, error } = await supabase
    .from("guilds")
    .select("id, name, icon");

  if (error) {
    req.log.error({ error }, "Failed to fetch guilds");
    res.status(500).json({ error: "Failed to fetch guilds" });
    return;
  }

  const guilds = (data ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    icon: g.icon ?? null,
    hasBot: true,
    isAdmin: true,
    memberCount: null,
  }));

  res.json(ListGuildsResponse.parse(guilds));
});

router.get("/guilds/:guildId", async (req, res): Promise<void> => {
  const params = GetGuildParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (!supabase) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const { data, error } = await supabase
    .from("guilds")
    .select("id, name, icon")
    .eq("id", params.data.guildId)
    .single();

  if (error || !data) {
    res.status(404).json({ error: "Guild not found" });
    return;
  }

  res.json(
    GetGuildResponse.parse({
      id: data.id,
      name: data.name,
      icon: data.icon ?? null,
      hasBot: true,
      isAdmin: true,
      memberCount: null,
    })
  );
});

export default router;
