import { Express, Request, Response } from "express";
import { pool } from "./db";
import { isAuthenticated } from "./auth0Auth";

const IG_APP_ID     = process.env.INSTAGRAM_APP_ID;
const IG_APP_SECRET = process.env.INSTAGRAM_APP_SECRET;
const BASE_URL      = process.env.REPL_SLUG
  ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
  : (process.env.BASE_URL ?? "http://localhost:5000");
const REDIRECT_URI  = `${BASE_URL}/api/auth/instagram/callback`;

async function getBuilderByUserId(userId: string | number) {
  const { rows } = await pool.query(
    `SELECT id, instagram_url, instagram_feed_enabled, instagram_user_id,
            instagram_access_token, business_name
     FROM builders WHERE user_id = $1 LIMIT 1`,
    [userId]
  );
  return rows[0] ?? null;
}

async function fetchAndStoreInstagramPosts(builderId: number, accessToken: string) {
  const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=20&access_token=${accessToken}`;
  const resp = await fetch(url);
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error?.message ?? `Instagram API error ${resp.status}`);
  }
  const data: any = await resp.json();
  const media: any[] = data.data ?? [];

  let inserted = 0;
  for (const post of media) {
    if (post.media_type === "VIDEO") continue;
    const imageUrl = post.media_type === "CAROUSEL_ALBUM"
      ? (post.media_url ?? post.thumbnail_url)
      : post.media_url;
    if (!imageUrl) continue;

    await pool.query(
      `INSERT INTO instagram_feed_posts
         (builder_id, instagram_post_id, image_url, thumbnail_url, caption, permalink, post_type, post_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending')
       ON CONFLICT (instagram_post_id) DO NOTHING`,
      [
        builderId,
        post.id,
        imageUrl,
        post.thumbnail_url ?? null,
        post.caption ?? null,
        post.permalink ?? null,
        post.media_type,
        post.timestamp ? new Date(post.timestamp) : null,
      ]
    );
    inserted++;
  }
  return { total: media.length, inserted };
}

export function setupInstagramRoutes(app: Express) {

  // ── Builder: toggle opt-in ───────────────────────────────────────────────
  app.post("/api/builder/instagram/optin", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const builder = await getBuilderByUserId((req as any).userId);
      if (!builder) return res.status(404).json({ error: "Builder profile not found" });

      const enabled = req.body.enabled === true;
      await pool.query(
        `UPDATE builders SET instagram_feed_enabled = $1, updated_at = NOW() WHERE id = $2`,
        [enabled, builder.id]
      );
      res.json({ success: true, instagram_feed_enabled: enabled });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to update opt-in" });
    }
  });

  // ── Builder: start Instagram OAuth ──────────────────────────────────────
  app.get("/api/auth/instagram", isAuthenticated, (req: Request, res: Response) => {
    if (!IG_APP_ID) {
      return res.status(503).json({
        error: "Instagram API not configured",
        help: "Set INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET environment variables.",
      });
    }
    const state = `${(req as any).userId}_${Date.now()}`;
    const authUrl =
      `https://api.instagram.com/oauth/authorize` +
      `?client_id=${IG_APP_ID}` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&scope=user_profile,user_media` +
      `&response_type=code` +
      `&state=${state}`;
    res.redirect(authUrl);
  });

  // ── Instagram OAuth callback ─────────────────────────────────────────────
  app.get("/api/auth/instagram/callback", async (req: Request, res: Response) => {
    try {
      const { code, state, error: igError } = req.query as Record<string, string>;
      if (igError) {
        return res.redirect(`/builder-dashboard?ig_error=${encodeURIComponent(igError)}`);
      }
      if (!code || !state) return res.status(400).send("Missing code or state");

      const userId = state.split("_")[0];
      const builder = await getBuilderByUserId(userId);
      if (!builder) return res.status(400).send("Builder not found");

      // Exchange code for short-lived token
      const tokenResp = await fetch("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id:     IG_APP_ID!,
          client_secret: IG_APP_SECRET!,
          grant_type:    "authorization_code",
          redirect_uri:  REDIRECT_URI,
          code,
        }),
      });
      const tokenData: any = await tokenResp.json();
      if (!tokenData.access_token) throw new Error("No access_token in response");

      // Exchange for long-lived token (60 days)
      const llResp = await fetch(
        `https://graph.instagram.com/access_token?grant_type=ig_exchange_token` +
        `&client_secret=${IG_APP_SECRET}&access_token=${tokenData.access_token}`
      );
      const llData: any = await llResp.json();
      const longToken = llData.access_token ?? tokenData.access_token;

      // Get IG user ID
      const meResp = await fetch(
        `https://graph.instagram.com/me?fields=id,username&access_token=${longToken}`
      );
      const meData: any = await meResp.json();

      await pool.query(
        `UPDATE builders
         SET instagram_access_token = $1, instagram_user_id = $2,
             instagram_feed_enabled = true, updated_at = NOW()
         WHERE id = $3`,
        [longToken, meData.id ?? null, builder.id]
      );

      res.redirect("/builder-dashboard?ig_connected=1");
    } catch (e: any) {
      console.error("Instagram OAuth callback error:", e);
      res.redirect(`/builder-dashboard?ig_error=${encodeURIComponent(e.message ?? "unknown")}`);
    }
  });

  // ── Builder: sync posts now ──────────────────────────────────────────────
  app.post("/api/builder/instagram/sync", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const builder = await getBuilderByUserId((req as any).userId);
      if (!builder) return res.status(404).json({ error: "Builder profile not found" });
      if (!builder.instagram_feed_enabled)
        return res.status(400).json({ error: "Instagram feed not opted in" });
      if (!builder.instagram_access_token)
        return res.status(400).json({ error: "Instagram account not connected" });

      const result = await fetchAndStoreInstagramPosts(builder.id, builder.instagram_access_token);
      res.json({ success: true, ...result, message: `${result.inserted} new post(s) added to the approval queue.` });
    } catch (e: any) {
      console.error("Instagram sync error:", e);
      res.status(500).json({ error: e.message ?? "Failed to sync posts" });
    }
  });

  // ── Builder: get own posts (with status) ────────────────────────────────
  app.get("/api/builder/instagram/posts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const builder = await getBuilderByUserId((req as any).userId);
      if (!builder) return res.status(404).json({ error: "Builder profile not found" });

      const { rows } = await pool.query(
        `SELECT * FROM instagram_feed_posts WHERE builder_id = $1 ORDER BY post_date DESC NULLS LAST LIMIT 50`,
        [builder.id]
      );
      res.json({
        posts: rows,
        connected: !!builder.instagram_access_token,
        enabled:   builder.instagram_feed_enabled,
      });
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  // ── Public: approved builder feed ───────────────────────────────────────
  app.get("/api/feed", async (req: Request, res: Response) => {
    try {
      const page   = Math.max(1, parseInt((req.query.page as string) ?? "1"));
      const limit  = Math.min(48, parseInt((req.query.limit as string) ?? "24"));
      const offset = (page - 1) * limit;
      const builderId = req.query.builder_id ? parseInt(req.query.builder_id as string) : null;

      const params: any[] = [limit, offset];
      const builderFilter = builderId ? `AND p.builder_id = $${params.push(builderId)}` : "";

      const { rows } = await pool.query(
        `SELECT p.*, b.business_name, b.location, b.instagram_url,
                b.id as builder_id
         FROM instagram_feed_posts p
         JOIN builders b ON b.id = p.builder_id
         WHERE p.status = 'approved' AND b.instagram_feed_enabled = true
         ${builderFilter}
         ORDER BY p.post_date DESC NULLS LAST
         LIMIT $1 OFFSET $2`,
        params
      );

      const { rows: countRows } = await pool.query(
        `SELECT COUNT(*) FROM instagram_feed_posts p
         JOIN builders b ON b.id = p.builder_id
         WHERE p.status = 'approved' AND b.instagram_feed_enabled = true
         ${builderId ? "AND p.builder_id = $1" : ""}`,
        builderId ? [builderId] : []
      );

      res.json({
        posts: rows,
        total: parseInt(countRows[0].count),
        page,
        pages: Math.ceil(parseInt(countRows[0].count) / limit),
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to fetch feed" });
    }
  });

  // ── Admin: sync a specific builder's posts ──────────────────────────────
  // (also registered via adminRoutes for convenience — this version is open
  //  to the admin panel via the shared pool)
  app.post("/api/admin/instagram-queue/sync/:builderId", async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT id, instagram_access_token, instagram_feed_enabled FROM builders WHERE id = $1`,
        [req.params.builderId]
      );
      const b = rows[0];
      if (!b) return res.status(404).json({ error: "Builder not found" });
      if (!b.instagram_access_token)
        return res.status(400).json({ error: "Builder has not connected their Instagram account" });

      const result = await fetchAndStoreInstagramPosts(b.id, b.instagram_access_token);
      res.json({ success: true, ...result });
    } catch (e: any) {
      res.status(500).json({ error: e.message ?? "Sync failed" });
    }
  });
}
