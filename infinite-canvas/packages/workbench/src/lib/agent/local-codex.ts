import { createStore } from "zustand/vanilla";

type Conversation = {
    threadId: string;
    conversationId: string;
    revision: number;
    status: "idle" | "preparing" | "ready" | "warning" | "running" | "failed";
    error?: string;
};
type Message = { id: string; clientMessageId?: string; role: "user" | "assistant" | "tool" | "error"; text: string; title?: string; status?: string; turnId?: string };
type Permission = { requestId: string; threadId: string; method: string; command?: string; reason?: string; cwd?: string };
type EventData = {
    threadId?: string; turnId?: string; sourceClientId?: string; type?: string; requestId?: string;
    message?: string | Message; error?: { message?: string };
    item?: { id: string; type: string; text?: string; delta?: string; tool?: string; status?: string; error?: unknown };
};
type Hello = { conversation: Conversation; pendingApprovals?: Permission[] };
type Reply = { conversation?: Conversation; state?: Conversation; messages?: Message[]; error?: string; ok: boolean };
type State = {
    conversation: Conversation;
    owned: boolean;
    messages: Message[];
    permissions: Permission[];
    pending: boolean;
    error: string;
};

export function createLocalCodex(hello: Hello, clientId: string, savedThread: string, remember: (id: string) => void,
    request: (path: string, body?: object) => Promise<Reply>, publish: () => Promise<void>) {
    let thread = savedThread;
  const settledTurns = new Set<string>();
    const owns = (c: Conversation) => !!thread && c.threadId === thread;
    const initial = hello.conversation;
    const store = createStore<State>(() => ({
        conversation: initial, owned: owns(initial), messages: [], pending: false, error: "",
        permissions: (hello.pendingApprovals ?? []).filter(p => owns(initial) && p.threadId === thread),
    }));
    const { getState: get, setState: set } = store;
    const update = (conversation: Conversation) => {
        if (conversation.revision < get().conversation.revision) return;
        set({ conversation, owned: owns(conversation), ...(!owns(conversation) && { messages: [], permissions: [] }) });
    };
    const report = (error: unknown) => set({ error: error instanceof Error ? error.message : "Codex 请求失败，请重试。" });
    const perform = async (path: string, body: object) => {
        if (get().pending) return false;
        set({ pending: true, error: "" });
        try {
            if (path === "turn") await publish();
            const result = await request(path, { clientId, ...body });
            if (result.state) update(result.state);
            if (!result.ok) throw new Error(result.error || "Codex 请求失败，请重试。");
            if (result.conversation) {
                if (thread !== result.conversation.threadId) settledTurns.clear();
        thread = result.conversation.threadId;
                remember(thread);
                set({ messages: result.messages ?? [], permissions: [] });
                update(result.conversation);
            }
            return true;
        } catch (error) { report(error); return false; }
        finally { set({ pending: false }); }
    };
    const start = () => !["running", "preparing"].includes(get().conversation.status) && perform("threads/new", { permissionMode: "request" });
    const send = (prompt: string) => {
        const c = get().conversation;
        if (!owns(c) || !["ready", "warning"].includes(c.status) || !prompt.trim()) return false;
        return perform("turn", { prompt, threadId: thread, conversationId: c.conversationId, expectedRevision: c.revision, permissionMode: "request" });
    };
    const add = (msg: Message, delta = false) => {
        const messages = [...get().messages];
        const index = messages.findIndex(m => m.id === msg.id);
        if (index < 0) messages.push(msg);
        else messages[index] = { ...msg, text: delta ? messages[index].text + msg.text : msg.text || messages[index].text };
        set({ messages });
    };
    const receive = (name: string, raw: string) => {
        if (name === "ping") return;
        const data: EventData = JSON.parse(raw);
        if (name === "conversation_changed") return update(data as Conversation);
        if (!get().owned || data.threadId !== thread) return;
    const eventTurn = data.turnId || (typeof data.message === "object" ? data.message?.turnId : undefined);
    if (eventTurn && settledTurns.has(eventTurn) && (name === "chat_message" || name === "agent_event")) return;
        if (name === "codex_approval") {
            set({ permissions: [...get().permissions.filter(p => p.requestId !== data.requestId), data as Permission] });
        } else if (name === "codex_approval_resolved") {
            set({ permissions: get().permissions.filter(p => p.requestId !== data.requestId) });
        } else if (name === "chat_message" && typeof data.message === "object" && data.message) {
            const m = data.message;
            const id = m.clientMessageId || m.id;
            add({ ...m, id, turnId: m.turnId ?? data.turnId });
        } else if (name === "agent_error" || data.type === "error" || data.error?.message) {
            set({ error: data.error?.message || (typeof data.message === "string" && data.message) || "Codex 请求失败，请重试。" });
        } else if (name === "agent_event" && data.item) {
            const item = data.item;
            const id = [thread, data.turnId, item.id].join(":");
            if (item.type === "agent_message") {
                add({ id, role: "assistant", text: item.delta ?? item.text ?? "", turnId: data.turnId }, item.delta !== undefined);
            } else if (item.type === "mcp_tool_call") {
                const status = item.error || item.status === "failed" ? "失败" : data.type === "item.completed" ? "已完成" : "执行中";
                add({ id, role: "tool", title: item.tool, text: "", status, turnId: data.turnId });
            }
        }
    };
    if (owns(initial)) {
        const id = thread;
        void request("threads/" + encodeURIComponent(id)).then(reply => {
            if (!reply.messages || !get().owned || id !== thread) return;
            const history = reply.messages.filter(m => m.role !== "tool" || m.title !== "思考摘要");
            history.forEach(m => { if (m.turnId) settledTurns.add(m.turnId); });
            set({ messages: [...history, ...get().messages.filter(m => (!m.turnId || !settledTurns.has(m.turnId)))] });
        }).catch(report);
    } else if (initial.status === "idle") void start();
    return { store, receive, start, send, interrupt: () => perform("interrupt", { threadId: thread }),
        decide: (requestId: string, decision: "accept" | "decline") => perform("approval", { requestId, decision }) };
}

export type LocalCodex = ReturnType<typeof createLocalCodex>;
