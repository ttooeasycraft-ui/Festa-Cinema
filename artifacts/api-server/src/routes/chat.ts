import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, chatMessagesTable, usersTable } from "@workspace/db";

const router: IRouter = Router();

// GET /api/chat/messages — get last 50 messages
router.get("/chat/messages", async (req, res): Promise<void> => {
  try {
    const messages = await db
      .select({
        id: chatMessagesTable.id,
        userId: chatMessagesTable.userId,
        discordId: usersTable.discordId,
        username: usersTable.username,
        avatar: usersTable.avatar,
        content: chatMessagesTable.content,
        createdAt: chatMessagesTable.createdAt,
      })
      .from(chatMessagesTable)
      .innerJoin(usersTable, eq(chatMessagesTable.userId, usersTable.id))
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(50);

    // Return in chronological order (oldest first)
    const result = messages.reverse().map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching chat messages");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
