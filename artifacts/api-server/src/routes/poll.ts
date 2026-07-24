import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import {
  db,
  pollsTable,
  pollOptionsTable,
  pollVotesTable,
} from "@workspace/db";
import { getIo } from "../lib/socketServer";
import { VotePollOptionParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function buildPollResponse(pollId: number, userId?: number) {
  const [poll] = await db
    .select()
    .from(pollsTable)
    .where(eq(pollsTable.id, pollId))
    .limit(1);

  if (!poll) return null;

  const options = await db
    .select()
    .from(pollOptionsTable)
    .where(eq(pollOptionsTable.pollId, pollId));

  const totalVotes = options.reduce((sum, o) => sum + o.votes, 0);

  let userVotedOptionId: number | null = null;
  if (userId) {
    const [vote] = await db
      .select()
      .from(pollVotesTable)
      .where(
        and(
          eq(pollVotesTable.pollId, pollId),
          eq(pollVotesTable.userId, userId)
        )
      )
      .limit(1);
    if (vote) userVotedOptionId = vote.optionId;
  }

  return {
    id: poll.id,
    question: poll.question,
    options: options.map((o) => ({
      id: o.id,
      text: o.text,
      votes: o.votes,
      percentage:
        totalVotes > 0 ? Math.round((o.votes / totalVotes) * 100) : 0,
    })),
    totalVotes,
    userVotedOptionId,
  };
}

// GET /api/poll — get active poll
router.get("/poll", async (req, res): Promise<void> => {
  try {
    const [poll] = await db
      .select()
      .from(pollsTable)
      .where(eq(pollsTable.isActive, true))
      .limit(1);

    if (!poll) {
      res.status(404).json({ error: "No active poll" });
      return;
    }

    const userId = req.session.userId;
    const result = await buildPollResponse(poll.id, userId);

    if (!result) {
      res.status(404).json({ error: "Poll not found" });
      return;
    }

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching poll");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/poll/:optionId/vote — vote on a poll option
router.post("/poll/:optionId/vote", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const raw = Array.isArray(req.params.optionId)
    ? req.params.optionId[0]
    : req.params.optionId;
  const params = VotePollOptionParams.safeParse({ optionId: raw });
  if (!params.success) {
    res.status(400).json({ error: "Invalid option ID" });
    return;
  }

  const optionId = params.data.optionId;

  try {
    // Find the option and its poll
    const [option] = await db
      .select()
      .from(pollOptionsTable)
      .where(eq(pollOptionsTable.id, optionId))
      .limit(1);

    if (!option) {
      res.status(404).json({ error: "Option not found" });
      return;
    }

    // Find the active poll
    const [poll] = await db
      .select()
      .from(pollsTable)
      .where(
        and(eq(pollsTable.id, option.pollId), eq(pollsTable.isActive, true))
      )
      .limit(1);

    if (!poll) {
      res.status(400).json({ error: "Poll is not active" });
      return;
    }

    // Check if already voted
    const [existingVote] = await db
      .select()
      .from(pollVotesTable)
      .where(
        and(
          eq(pollVotesTable.pollId, poll.id),
          eq(pollVotesTable.userId, userId)
        )
      )
      .limit(1);

    if (existingVote) {
      res.status(400).json({ error: "Você já votou nesta enquete" });
      return;
    }

    // Record vote and increment counter
    await db.insert(pollVotesTable).values({
      pollId: poll.id,
      optionId,
      userId,
    });

    await db
      .update(pollOptionsTable)
      .set({ votes: sql`${pollOptionsTable.votes} + 1` })
      .where(eq(pollOptionsTable.id, optionId));

    const result = await buildPollResponse(poll.id, userId);

    // Broadcast updated poll to all clients
    getIo()?.emit("poll:update", result);

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error voting on poll");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
