import OpenAI from "openai";
import { addTurn, loadState } from "./store.js";
import { executeTool, SYSTEM_PROMPT, TOOLS } from "./agent.js";

function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function streamRelayResponse(websocket, callSid, messages) {
  const client = getClient();
  const state = loadState();
  if (!client) {
    const fallback = "The live model key is missing. Use the companion page sandbox, or add OPENAI_API_KEY.";
    websocket.send(JSON.stringify({ type: "text", token: fallback, last: true }));
    addTurn(state, "agent", fallback);
    return fallback;
  }

  let fullResponse = "";
  const openaiMessages = [{ role: "system", content: SYSTEM_PROMPT }, ...messages];
  const stream = await client.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 300,
    messages: openaiMessages,
    tools: TOOLS,
    stream: true
  });

  let finishReason = null;
  const toolCalls = {};

  for await (const chunk of stream) {
    const choice = chunk.choices[0];
    const delta = choice.delta;
    finishReason = choice.finish_reason || finishReason;
    if (delta.content) {
      fullResponse += delta.content;
      websocket.send(JSON.stringify({ type: "text", token: delta.content, last: false }));
    }
    if (delta.tool_calls) {
      for (const toolCall of delta.tool_calls) {
        if (!toolCalls[toolCall.index]) {
          toolCalls[toolCall.index] = { id: "", name: "", arguments: "" };
        }
        const entry = toolCalls[toolCall.index];
        if (toolCall.id) entry.id = toolCall.id;
        if (toolCall.function?.name) entry.name = toolCall.function.name;
        if (toolCall.function?.arguments) entry.arguments += toolCall.function.arguments;
      }
    }
  }

  try {
    if (finishReason === "tool_calls" && Object.keys(toolCalls).length > 0) {
      const calls = Object.values(toolCalls);
      openaiMessages.push({
        role: "assistant",
        tool_calls: calls.map((call) => ({
          id: call.id,
          type: "function",
          function: { name: call.name, arguments: call.arguments }
        }))
      });
      for (const call of calls) {
        const args = call.arguments ? JSON.parse(call.arguments) : {};
        const result = executeTool(call.name, args);
        openaiMessages.push({ role: "tool", tool_call_id: call.id, content: result });
      }
      fullResponse = "";
      const followUp = await client.chat.completions.create({
        model: "gpt-4o-mini",
        max_tokens: 300,
        messages: openaiMessages,
        stream: true
      });
      for await (const chunk of followUp) {
        const delta = chunk.choices[0].delta;
        if (delta.content) {
          fullResponse += delta.content;
          websocket.send(JSON.stringify({ type: "text", token: delta.content, last: false }));
        }
      }
    }
  } finally {
    websocket.send(JSON.stringify({ type: "text", token: "", last: true }));
  }

  addTurn(loadState(), "agent", fullResponse);
  console.log(`[${callSid}] agent reply sent`);
  return fullResponse;
}
