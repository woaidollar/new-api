import { EventSourceParserStream } from "eventsource-parser/stream";
import { create } from "zustand";
import { canvasToolError } from "@infinite-canvas/shared/canvas/tools/errors";
import { compactNodes, parseToolInput } from "@infinite-canvas/shared/canvas/tools/tools";
import { useAgentStore } from "@workbench/stores/use-agent-store";
import { executeCanvasTool } from "./canvas-tools";

export const defaultAgentUrl = "http://127.0.0.1:17371";
type Approval = { generate: boolean; remove: boolean; finish: (accepted: boolean) => void };
type Connection = {
    status: "idle" | "connecting" | "connected";
    url: string;
    error: string;
    approval?: Approval;
    disconnect: () => void;
};

export const useLocalAgent = create<Connection>(() => ({
    status: "idle", url: defaultAgentUrl, error: "", disconnect: () => {},
}));

const unavailable = "连接失败，请检查终端中的地址、令牌和浏览器本地网络权限。";
const wrongService = "端口上的服务不兼容。请关闭独立版画布，再运行上方的 Agent 命令。";
const invalidToken = "连接令牌无效，请复制终端中的 Connect token。";

function loopbackOrigin(value: string) {
    try {
        const url = new URL(value);
        if (url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
            && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) return url.origin;
    } catch { /* Invalid address. */ }
}

// Protocol 6 represents generation targets as config nodes. The current canvas
// uses typed nodes and resolves incoming text/media connections itself.
function adaptOps(input: { ops?: Record<string, unknown>[] }) {
    if (!Array.isArray(input?.ops)) throw new Error("INVALID_ARGUMENTS");
    const ops = input.ops.map(op => {
        if (op.type !== "add_node" || op.nodeType !== "config") return op;
        const { generationMode = "image", ...metadata } = (op.metadata ?? {}) as Record<string, unknown>;
        if (generationMode === "text" && metadata.count !== undefined) metadata.textCount = metadata.count;
        return { ...op, nodeType: generationMode, metadata };
    });
    return parseToolInput("canvas_apply_ops", { ops }) as { ops: Array<{ type: string }> };
}

function askApproval(generate: boolean, remove: boolean, signal: AbortSignal) {
    return new Promise<boolean>(resolve => {
        const cancel = () => finish(false);
        const finish = (allowed: boolean) => {
            clearTimeout(timer);
            signal.removeEventListener("abort", cancel);
            useLocalAgent.setState({ approval: undefined });
            resolve(allowed);
        };
        // Canvas Agent gives the browser 30 seconds to return a result.
        const timer = setTimeout(cancel, 24000);
        signal.addEventListener("abort", cancel, { once: true });
        useLocalAgent.setState({ approval: { generate, remove, finish } });
    });
}

export async function connectLocalAgent(address: string, token: string) {
    if (useLocalAgent.getState().status !== "idle") return;
    const context = useAgentStore.getState().canvasContext;
    const url = loopbackOrigin(address);
    if (!context || context.signal.aborted) return useLocalAgent.setState({ error: "请先打开一张画布。" });
    if (!url) return useLocalAgent.setState({ error: "仅支持本机地址，例如 http://127.0.0.1:17371。" });
    if (!/^[a-f0-9]{36}$/i.test(token)) return useLocalAgent.setState({ error: invalidToken });

    const controller = new AbortController();
    const { signal } = controller;
    const { projectId } = context.snapshot;
    const clientId = crypto.randomUUID();
    const headers = { "x-canvas-agent-token": token };
    const options: RequestInit = { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", cache: "no-store", signal };
    let ready = false;
    let busy = false;
    let unsubscribe = () => {};
    let timer: ReturnType<typeof setTimeout>;
    const disconnect = () => stop("");
    const stop = (error = unavailable) => {
        if (signal.aborted) return;
        controller.abort();
        clearTimeout(timer);
        unsubscribe();
        context.signal.removeEventListener("abort", disconnect);
        window.removeEventListener("pagehide", disconnect);
        window.removeEventListener("focus", activate);
        document.removeEventListener("visibilitychange", activate);
        useLocalAgent.setState({ status: "idle", error, disconnect: () => {} });
    };
    const clientPath = (path: string) => url + path + "?clientId=" + clientId;
    const post = async (path: string, body: unknown) => {
        const response = await fetch(clientPath(path), {
            ...options, method: "POST", headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify(body), signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
        });
        if (!response.ok) throw new Error("CANVAS_DISCONNECTED");
    };
    const activate = () => {
        if (ready && !document.hidden && document.hasFocus()) void post("/canvas/activate", {}).catch(() => stop());
    };
    const snapshot = () => {
        const current = useAgentStore.getState().canvasContext;
        if (current?.signal !== context.signal || current.snapshot.projectId !== projectId) throw new Error("CANVAS_CHANGED");
        return current.snapshot;
    };
    let publishing = Promise.resolve();
    const publish = () => {
        clearTimeout(timer);
        // Protocol 6 reads from this snapshot, with no way to request another page.
        publishing = publishing.then(() => {
            const { projectId, title, nodes, connections, viewport, selectedNodeIds } = snapshot();
            return post("/canvas/state", { projectId, title, nodes: compactNodes(nodes, nodes), connections, viewport, selectedNodeIds });
        });
        return publishing;
    };
    const handleCall = async ({ requestId, name, input }: { requestId: string; name: string; input: Parameters<typeof adaptOps>[0] }) => {
        if (busy) return post("/canvas/result", { requestId, error: "CANVAS_BUSY" });
        busy = true;
        try {
            snapshot();
            if (name !== "canvas_apply_ops" && name !== "generation_get_status") throw new Error("UNKNOWN_TOOL");
            const args = name === "canvas_apply_ops" ? adaptOps(input) : { ...input, scope: "canvas" };
            if ("ops" in args && args.ops) {
                const generate = args.ops.some(op => op.type === "run_generation");
                const remove = args.ops.some(op => op.type === "delete_node" || op.type === "delete_connections");
                if ((generate || remove) && !await askApproval(generate, remove, signal)) throw new Error("TOOL_CANCELLED");
            }
            signal.throwIfAborted();
            snapshot();
            const result = await executeCanvasTool(name, args, projectId, signal);
            await publish();
            await post("/canvas/result", { requestId, result });
        } catch (error) {
            if (!signal.aborted) await post("/canvas/result", { requestId, error: canvasToolError(error).code });
        } finally { busy = false; }
    };

    useLocalAgent.setState({ status: "connecting", url, error: "", disconnect });
    context.signal.addEventListener("abort", disconnect, { once: true });
    window.addEventListener("pagehide", disconnect, { once: true });
    const timeout = setTimeout(() => stop(), 15000);
    try {
        // Check the service before sending the token. The standalone CLI uses the same port.
        const config = await fetch(url + "/config", options);
        if (!config.ok || !config.headers.get("content-type")?.includes("application/json")) return stop(wrongService);
        const info = await config.json();
        if (info.protocolVersion !== 6 || !info.hasToken) return stop(wrongService);
        const response = await fetch(clientPath("/events"), { ...options, headers });
        if (response.status === 401 || response.status === 403) return stop(invalidToken);
        if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("text/event-stream")) return stop(wrongService);
        const reader = response.body.pipeThrough(new TextDecoderStream()).pipeThrough(new EventSourceParserStream()).getReader();
        while (!signal.aborted) {
            const { done, value } = await reader.read();
            if (done || signal.aborted) break;
            if (value.event === "hello" && !ready) {
                const hello = JSON.parse(value.data);
                if (hello.protocolVersion !== 6 || hello.clientId !== clientId) return stop(wrongService);
                unsubscribe = useAgentStore.subscribe((state, prev) => {
                    if (state.canvasContext?.signal !== context.signal) return disconnect();
                    if (state.canvasContext.snapshot === prev.canvasContext?.snapshot) return;
                    clearTimeout(timer);
                    timer = setTimeout(() => void publish().catch(() => stop()), 180);
                });
                await publish();
                if (signal.aborted) return;
                clearTimeout(timeout);
                ready = true;
                useLocalAgent.setState({ status: "connected" });
                window.addEventListener("focus", activate);
                document.addEventListener("visibilitychange", activate);
                activate();
            } else if (ready && value.event === "tool_call") {
                void handleCall(JSON.parse(value.data)).catch(() => stop());
            }
        }
    } catch { /* Never expose network errors containing request details. */ }
    finally {
        clearTimeout(timeout);
        stop(ready ? "画布连接已断开，请确认连接程序正在运行后重试。" : unavailable);
    }
}
