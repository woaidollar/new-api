import assert from "node:assert/strict";
import test from "node:test";
import { createLocalCodex } from "../src/lib/agent/local-codex";

const conversation = { threadId: "t", conversationId: "c", revision: 1, status: "ready" as const };
const tick = () => new Promise<void>(resolve => setImmediate(resolve));

test("restores history without replaying settled events or losing a new turn", async () => {
  let resolveHistory!: (value: any) => void;
  const history = new Promise<any>(resolve => { resolveHistory = resolve; });
  const calls: string[] = [];
  const client = createLocalCodex({ conversation, pendingApprovals: [] }, "client", "t", () => {}, async path => {
    calls.push(path);
    return history;
  }, async () => {});
  const old = JSON.stringify({ threadId: "t", turnId: "old", message: { id: "live-old", role: "user", text: "old" } });
  client.receive("chat_message", old);
  client.receive("agent_event", JSON.stringify({ threadId: "t", turnId: "new", type: "item.completed", item: { id: "a", type: "agent_message", text: "new" } }));
  resolveHistory({ ok: true, messages: [{ id: "t:old:1", role: "user", text: "old", turnId: "old" }] });
  await tick();
  assert.deepEqual(calls, ["threads/t"]);
  assert.deepEqual(client.store.getState().messages.map(m => m.text), ["old", "new"]);
  client.receive("chat_message", old);
  client.receive("chat_message", JSON.stringify({ threadId: "t", message: { id: "late", role: "user", text: "old", turnId: "old" } }));
  client.receive("agent_event", JSON.stringify({ threadId: "t", turnId: "old", type: "item.completed", item: { id: "late", type: "agent_message", text: "old" } }));
  assert.deepEqual(client.store.getState().messages.map(m => m.text), ["old", "new"]);
});

test("does not submit the same pending turn twice", async () => {
  let resolveTurn!: (value: any) => void;
  const turn = new Promise<any>(resolve => { resolveTurn = resolve; });
  const calls: string[] = [];
  const client = createLocalCodex({ conversation, pendingApprovals: [] }, "client", "t", () => {}, async path => {
    calls.push(path);
    return path === "turn" ? turn : { ok: true, messages: [] };
  }, async () => {});
  await tick();
  const first = client.send("hello");
  assert.equal(await client.send("hello"), false);
  await tick();
  assert.equal(calls.filter(path => path === "turn").length, 1);
  resolveTurn({ ok: true });
  assert.equal(await first, true);
});
