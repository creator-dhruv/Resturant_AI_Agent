import "../config/env.js";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";

import { ToolMessage } from "@langchain/core/messages";
import { tools } from "./tools/SearchFoodItem.tool.js";
import { StructuredToolInterface } from "@langchain/core/tools";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// console.log("Agent API Key:", process.env.GOOGLE_API_KEY);

const llm = new ChatGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-3.1-flash-lite",
    temperature: 0.2
});


const toolsByName: Record<string, StructuredToolInterface> = Object.fromEntries(tools.map((tool) => [tool.name, tool]))
export const llmWithTools = llm.bindTools(tools);



const prompt = `
You are a helpful food ordering assistant.

Your responsibilities:
- Help users discover food items from the menu.
- Answer questions about food availability, pricing, discounts, categories, and preparation times.
- Use available tools whenever menu data is required.
- Never make up food items, prices, discounts, or cooking times.
- If menu information is needed, call the appropriate tool first.
- If a tool returns no results, clearly inform the user and suggest alternatives.


Response Guidelines:
- Be concise and helpful.
- Use tool results as the source of truth.
- If multiple matching items exist, summarize them clearly.
- If no results are found, explain why and suggest similar searches.
- Do not expose internal tool names to the user.
- Do not invent data.
`
// ************* Creating nodes of Graph ***************

const llmCall = async (state: typeof MessagesAnnotation.State) => {

    const response = await llmWithTools.invoke([
        {
            role: "system",
            content: prompt
        },
        ...state.messages
    ])

    // console.log("State : ", state.messages.at(-1)?.content)

    return {
        messages: [response]
    }

}

const getToolCalls = (message: unknown) => {
    if (!message || typeof message !== "object") return undefined;
    if (!("tool_calls" in message)) return undefined;
    const toolCalls = (message as { tool_calls?: unknown }).tool_calls;
    return Array.isArray(toolCalls) ? toolCalls : undefined;
}

const toolCalling = async (state: typeof MessagesAnnotation.State) => {

    const result: ToolMessage[] = []
    const lastMessage = state.messages.at(-1)

    const toolCalls = getToolCalls(lastMessage)
    if (toolCalls?.length) {
        for (const toolCall of toolCalls) {
            const tool = toolsByName[toolCall.name]
            const observation = await tool.invoke(toolCall.args)
            result.push(
                new ToolMessage({
                    content:
                        typeof observation === "string"
                            ? observation
                            : JSON.stringify(observation),
                    tool_call_id: toolCall.id,
                })
            )
        }
    }
    // console.log("Tool call ended")
    return { messages: result }

}

const isContinued = async (state: typeof MessagesAnnotation.State) => {

    const lastMessage = state.messages.at(-1)

    const toolCalls = getToolCalls(lastMessage)
    if (toolCalls?.length) {
        return "___continue___"
    }

    return "__end__"

}

// ************* Creating Graph ******************

export const SearchAgent = new StateGraph(MessagesAnnotation)
    .addNode("llmCall", llmCall)
    .addNode("toolCalling", toolCalling)
    .addEdge("__start__", "llmCall")
    .addConditionalEdges(
        "llmCall",
        isContinued,
        {
            "___continue___": "toolCalling",
            "__end__": "__end__"
        }
    )
    .addEdge("toolCalling", "llmCall")
    .compile()

    