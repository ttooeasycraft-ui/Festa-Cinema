import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import {
  db,
  watchPartyStateTable,
  sessionLikesTable,
} from "@workspace/db";
import { getIo } from "../lib/socketServer";

const router: IRouter = Router();

async function getOrCreateState() {
  let [state] = await db.select().from(watchPartyStateTable).limit(1);
  if (!state) {
    [state] = await db
      .insert(watchPartyStateTable)
      .values({
        title: "Próxima série ou anime em breve · Beta",
        currentTimestamp: 0,
        isPlaying: false,
        likes: 0,
        views: 0,
      })
      .returning();
  }
  return state;
}

// GET /api/session — get current watch party state
router.get("/session", async (req, res): Promise<void> => {
  try {
    const state = await getOrCreateState();
    const userId = req.session.userId;

    let userLiked = false;
    if (userId) {
      const [like] = await db
        .select()
        .from(sessionLikesTable)
        .where(eq(sessionLikesTable.userId, userId))
        .limit(1);
      userLiked = !!like;
    }

    // If playing, advance timestamp
    let currentTimestamp = state.currentTimestamp;
    if (state.isPlaying) {
      const elapsed =
        (Date.now() - new Date(state.lastSyncAt).getTime()) / 1000;
      currentTimestamp = state.currentTimestamp + elapsed;
    }

    res.json({
      videoUrl: state.videoUrl,
      title: state.title,
      currentTimestamp,
      isPlaying: state.isPlaying,
      likes: state.likes,
      views: state.views,
      userLiked,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching session");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/session/like — toggle like
router.post("/session/like", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const state = await getOrCreateState();

    const [existingLike] = await db
      .select()
      .from(sessionLikesTable)
      .where(eq(sessionLikesTable.userId, userId))
      .limit(1);

    let userLiked: boolean;

    if (existingLike) {
      // Unlike
      await db
        .delete(sessionLikesTable)
        .where(eq(sessionLikesTable.userId, userId));
      await db
        .update(watchPartyStateTable)
        .set({ likes: sql`GREATEST(${watchPartyStateTable.likes} - 1, 0)` })
        .where(eq(watchPartyStateTable.id, state.id));
      userLiked = false;
    } else {
      // Like
      await db.insert(sessionLikesTable).values({ userId });
      await db
        .update(watchPartyStateTable)
        .set({ likes: sql`${watchPartyStateTable.likes} + 1` })
        .where(eq(watchPartyStateTable.id, state.id));
      userLiked = true;
    }

    const [updated] = await db
      .select({ likes: watchPartyStateTable.likes })
      .from(watchPartyStateTable)
      .where(eq(watchPartyStateTable.id, state.id));

    const likesCount = updated?.likes ?? 0;

    // Broadcast to all clients
    getIo()?.emit("session:like", { likes: likesCount });

    res.json({ likes: likesCount, userLiked });
  } catch (err) {
    req.log.error({ err }, "Error toggling like");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
