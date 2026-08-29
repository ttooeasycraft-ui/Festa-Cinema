import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { eq, desc, sql, and } from "drizzle-orm";
import {
  db,
  usersTable,
  chatMessagesTable,
  watchPartyStateTable,
  pollOptionsTable,
  pollsTable,
  pollVotesTable,
} from "@workspace/db";
import { sessionMiddleware } from "./session";
import { logger } from "./logger";

// Link/URL detection pattern
const URL_PATTERN =
  /(https?:\/\/|www\.|[a-zA-Z0-9-]+\.(com|net|org|io|co|br|gov|edu|tv|me|info|biz|app|dev|xyz|club|online|site|tech)(\s|$|\/|:|\?|#))/i;

let viewerCount = 0;
let io: Server | null = null;

export function getIo(): Server | null {
  return io;
}

async function ensureWatchPartyState() {
  const [state] = await db.select().from(watchPartyStateTable).limit(1);
  if (!state) {
    await db.insert(watchPartyStateTable).values({
      title: "Próxima série ou anime em breve · Beta",
      currentTimestamp: 0,
      isPlaying: false,
      likes: 0,
      views: 0,
    });
  }
}

export function initializeSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: "*", credentials: true },
    path: "/socket.io",
  });

  // Share express-session with socket.io
  io.use((socket, next) => {
    sessionMiddleware(socket.request as any, {} as any, next as any);
  });

  // Periodic video sync broadcast every 2 seconds
  setInterval(async () => {
    try {
      const [state] = await db.select().from(watchPartyStateTable).limit(1);
      if (!state) return;

      let currentTimestamp = state.currentTimestamp;

      if (state.isPlaying) {
        const elapsed =
          (Date.now() - new Date(state.lastSyncAt).getTime()) / 1000;
        currentTimestamp = state.currentTimestamp + elapsed;
        // Update timestamp in DB
        await db
          .update(watchPartyStateTable)
          .set({
            currentTimestamp,
            lastSyncAt: new Date(),
          })
          .where(eq(watchPartyStateTable.id, state.id));
      }

      io?.emit("session:sync", {
        videoUrl: state.videoUrl,
        title: state.title,
        currentTimestamp,
        isPlaying: state.isPlaying,
      });
    } catch (err) {
      logger.error({ err }, "Error in sync timer");
    }
  }, 2000);

  io.on("connection", (socket) => {
    viewerCount++;
    io?.emit("viewers:count", { count: viewerCount });
    logger.info({ socketId: socket.id, viewerCount }, "Client connected");

    // Increment view count
    db.update(watchPartyStateTable)
      .set({ views: sql`${watchPartyStateTable.views} + 1` })
      .where(eq(watchPartyStateTable.id, 1))
      .catch((err) => logger.error({ err }, "Error incrementing views"));

    // Send current state to the new client immediately
    db.select()
      .from(watchPartyStateTable)
      .limit(1)
      .then(([state]) => {
        if (state) {
          socket.emit("session:sync", {
            videoUrl: state.videoUrl,
            title: state.title,
            currentTimestamp: state.currentTimestamp,
            isPlaying: state.isPlaying,
          });
        }
      })
      .catch((err) =>
        logger.error({ err }, "Error sending initial session state")
      );

    // Handle chat messages
    socket.on("chat:send", async (data: { content: string }) => {
      try {
        const req = socket.request as any;
        const userId: number | undefined = req.session?.userId;

        if (!userId) {
          socket.emit("chat:error", { message: "Você precisa estar logado para enviar mensagens" });
          return;
        }

        const content = typeof data?.content === "string" ? data.content.trim() : "";

        if (!content) return;

        if (content.length > 500) {
          socket.emit("chat:error", { message: "Mensagem muito longa" });
          return;
        }

        // Block links
        if (URL_PATTERN.test(content)) {
          socket.emit("chat:error", { message: "Links não são permitidos no chat" });
          return;
        }

        // Get user info
        const [user] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, userId))
          .limit(1);

        if (!user) return;

        // Save to DB
        const [message] = await db
          .insert(chatMessagesTable)
          .values({ userId, content })
          .returning();

        // Broadcast to all clients
        io?.emit("chat:message", {
          id: message.id,
          userId: message.userId,
          discordId: user.discordId,
          username: user.username,
          avatar: user.avatar,
          content: message.content,
          createdAt: message.createdAt.toISOString(),
        });
      } catch (err) {
        logger.error({ err }, "Error handling chat:send");
      }
    });

    // Handle play/pause from client
    socket.on(
      "session:play_pause",
      async (data: { isPlaying: boolean; currentTimestamp: number }) => {
        try {
          if (
            typeof data?.isPlaying !== "boolean" ||
            typeof data?.currentTimestamp !== "number"
          )
            return;

          await db.update(watchPartyStateTable).set({
            isPlaying: data.isPlaying,
            currentTimestamp: data.currentTimestamp,
            lastSyncAt: new Date(),
          });

          io?.emit("session:sync", {
            currentTimestamp: data.currentTimestamp,
            isPlaying: data.isPlaying,
          });
        } catch (err) {
          logger.error({ err }, "Error handling session:play_pause");
        }
      }
    );

    socket.on("disconnect", () => {
      viewerCount = Math.max(0, viewerCount - 1);
      io?.emit("viewers:count", { count: viewerCount });
      logger.info({ socketId: socket.id, viewerCount }, "Client disconnected");
    });
  });

  // Ensure initial state exists
  ensureWatchPartyState().catch((err) =>
    logger.error({ err }, "Error ensuring watch party state")
  );

  return io;
}
