import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const DISCORD_CLIENT_ID = process.env["DISCORD_CLIENT_ID"];
const DISCORD_CLIENT_SECRET = process.env["DISCORD_CLIENT_SECRET"];
const DISCORD_REDIRECT_URI = process.env["DISCORD_REDIRECT_URI"];

if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET || !DISCORD_REDIRECT_URI) {
  logger.warn(
    "Discord OAuth credentials are not fully configured. Auth routes will not work."
  );
}

// GET /api/auth/discord — redirect to Discord OAuth
router.get("/auth/discord", (req, res): void => {
  if (!DISCORD_CLIENT_ID || !DISCORD_REDIRECT_URI) {
    res.status(503).json({ error: "Discord OAuth not configured" });
    return;
  }

  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify",
  });

  res.redirect(`https://discord.com/api/oauth2/authorize?${params.toString()}`);
});

// GET /api/auth/discord/callback — OAuth callback
router.get("/auth/discord/callback", async (req, res): Promise<void> => {
  if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET || !DISCORD_REDIRECT_URI) {
    res.status(503).json({ error: "Discord OAuth not configured" });
    return;
  }

  const code = req.query["code"];

  if (typeof code !== "string" || !code) {
    res.redirect("/?error=missing_code");
    return;
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch(
      "https://discord.com/api/oauth2/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: DISCORD_CLIENT_ID,
          client_secret: DISCORD_CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: DISCORD_REDIRECT_URI,
        }),
      }
    );

    if (!tokenResponse.ok) {
      const err = await tokenResponse.text();
      req.log.error({ err }, "Failed to exchange Discord code");
      res.redirect("/?error=token_exchange_failed");
      return;
    }

    const tokenData = (await tokenResponse.json()) as {
      access_token: string;
      refresh_token: string;
      token_type: string;
    };

    // Fetch Discord user
    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userResponse.ok) {
      req.log.error("Failed to fetch Discord user");
      res.redirect("/?error=user_fetch_failed");
      return;
    }

    const discordUser = (await userResponse.json()) as {
      id: string;
      username: string;
      discriminator: string;
      avatar: string | null;
    };

    // Upsert user in DB
    const [existingUser] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.discordId, discordUser.id))
      .limit(1);

    let dbUser;
    if (existingUser) {
      [dbUser] = await db
        .update(usersTable)
        .set({
          username: discordUser.username,
          discriminator: discordUser.discriminator || "0",
          avatar: discordUser.avatar,
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
        })
        .where(eq(usersTable.id, existingUser.id))
        .returning();
    } else {
      [dbUser] = await db
        .insert(usersTable)
        .values({
          discordId: discordUser.id,
          username: discordUser.username,
          discriminator: discordUser.discriminator || "0",
          avatar: discordUser.avatar,
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
        })
        .returning();
    }

    // Set session
    req.session.userId = dbUser.id;
    await new Promise<void>((resolve, reject) => {
      req.session.save((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    req.log.info({ userId: dbUser.id }, "User logged in via Discord");
    res.redirect("/");
  } catch (err) {
    req.log.error({ err }, "Discord OAuth error");
    res.redirect("/?error=oauth_error");
  }
});

// GET /api/auth/me — get current user
router.get("/auth/me", async (req, res): Promise<void> => {
  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const [user] = await db
      .select({
        id: usersTable.id,
        discordId: usersTable.discordId,
        username: usersTable.username,
        discriminator: usersTable.discriminator,
        avatar: usersTable.avatar,
      })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) {
      req.session.destroy(() => {});
      res.status(401).json({ error: "User not found" });
      return;
    }

    res.json(user);
  } catch (err) {
    req.log.error({ err }, "Error fetching user");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/auth/logout — logout
router.post("/auth/logout", (req, res): void => {
  req.session.destroy((err) => {
    if (err) {
      req.log.error({ err }, "Error destroying session");
    }
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
});

export default router;
