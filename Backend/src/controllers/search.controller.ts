import type { Request, Response } from "express";
import { z } from "zod";
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { SearchAgent } from "../agents/Search.agent.js";

const SearchRequestSchema = z.object({
  query: z.string().min(1),
});

export async function searchAgentController(req: Request, res: Response) {
  const parsed = SearchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid request body",
      errors: parsed.error.flatten(),
    });
  }
  // console.log(parsed)

  try {
    const { query } = parsed.data;

    const result = await SearchAgent.invoke({
      messages: [new HumanMessage(query)],
    });

    let list: any = []
    const resultedItemList = result?.messages.filter(msg => msg.hasOwnProperty('tool_call_id')).map((item) => JSON.parse(item?.content)).map((item) => { list = [...list, ...item.data] })

    console.log(list)

    const last = result.messages.at(-1);
    const answer =
      typeof last?.content === "string" ? last.content : JSON.stringify(last?.content ?? "");

    // console.log(answer)

    return res.status(200).json({
      answer,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Search agent failed",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

