import { useEffect, useRef, useState } from "react";
import { useStore } from "zustand";
import { ArrowUp, CheckCircle2, Square, Wrench } from "lucide-react";
import { canvasTranslate as t, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { useAgentStore } from "@workbench/stores/use-agent-store";
import { useLocalAgent } from "@workbench/lib/agent/local-canvas-agent";
import type { LocalCodex } from "@workbench/lib/agent/local-codex";

function Status({ client }: { client: LocalCodex }) {
    const { owned, conversation, pending } = useStore(client.store);
    const online = owned && ["ready", "running", "warning"].includes(conversation.status);
    const label = online ? "Codex 已连接" : pending || conversation.status === "preparing" ? "正在连接 Codex…" : "Codex 未就绪";
    return <button type="button" className={online ? "flex shrink-0 items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400" : "flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"}
        onClick={() => { const ui = useAgentStore.getState(); ui.openPanel(); ui.setAgentState({ activeTab: "chat" }); }}>
        <span className="size-2 rounded-full bg-current" />{t(label)}
    </button>;
}

export function LocalCodexStatus() {
    useCanvasLocale();
    const client = useLocalAgent(state => state.codex);
    return client ? <Status client={client} /> : null;
}

const tools: Record<string, string> = {
    canvas_get_state: "读取画布", canvas_create_text_node: "创建文本节点", canvas_generate_image: "生成图片",
    canvas_generate_video: "生成视频", canvas_generate_text: "生成文本", canvas_apply_ops: "编辑画布",
};

export function LocalCodexChat({ client }: { client: LocalCodex }) {
    useCanvasLocale();
    const { owned, conversation, messages, permissions, pending, error } = useStore(client.store);
    const [draft, setDraft] = useState("");
    const list = useRef<HTMLDivElement>(null);
    const running = conversation.status === "running";
    const ready = owned && ["ready", "warning"].includes(conversation.status);
    const waiting = pending || conversation.status === "preparing";
    const submit = async () => {
        if (!ready || pending || !draft.trim()) return;
        if (await client.send(draft.trim())) setDraft(current => current === draft ? "" : current);
    };
    useEffect(() => {
        const el = list.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [messages, permissions]);
    return <div className="flex min-h-0 flex-1 flex-col text-sm">
        <div ref={list} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 [overflow-wrap:anywhere]" aria-live="polite">
            {!owned && !waiting && <p className="text-muted-foreground">{t("为当前画布新建 Codex 对话。")}</p>}
            {ready && !messages.length && <p className="text-muted-foreground">{t("直接告诉 Codex 你想对这张画布做什么。")}</p>}
            {messages.map(m => m.role === "tool" ? <div key={m.id} className="space-y-1 rounded-xl border p-3 text-xs">
                <div className="flex items-center gap-2 font-medium">
                    {m.status === "已完成" ? <CheckCircle2 className="size-4 text-emerald-500" /> : <Wrench className="size-4" />}
                    {t(tools[m.title ?? ""] ?? m.title ?? "编辑画布")}
                    {m.status && <span className="text-muted-foreground">{t(m.status)}</span>}
                </div>
                {m.text && <p className="whitespace-pre-wrap text-muted-foreground">{m.text}</p>}
            </div> : m.text && <div key={m.id} className={m.role === "user" ? "ml-auto w-fit max-w-[90%] rounded-xl bg-muted px-3 py-2 whitespace-pre-wrap" : "whitespace-pre-wrap leading-relaxed"}>{m.text}</div>)}
            {waiting && !running && <p role="status">{t("处理中…")}</p>}
            {running && owned && <p role="status">{t("执行中")}…</p>}
            {(error || conversation.status === "failed") && <p role="alert" className="text-destructive">{t(error || conversation.error || "Codex 未就绪")}</p>}
            {permissions.map(p => <div key={p.requestId} className="space-y-2 rounded-lg border p-3">
                <b>{t("Codex 请求授权")}</b>
                <pre className="whitespace-pre-wrap text-xs">{[p.method, p.reason, p.cwd, p.command].filter(Boolean).join("\n")}</pre>
                <Button disabled={pending} size="sm" variant="outline" onClick={() => void client.decide(p.requestId, "decline")}>{t("拒绝")}</Button>
                {p.command && <Button disabled={pending} size="sm" onClick={() => void client.decide(p.requestId, "accept")}>{t("允许本次操作")}</Button>}
            </div>)}
        </div>
        <div className="m-3 space-y-2 rounded-xl border bg-background p-3">
            {!ready && !running && !waiting ? <Button size="sm" onClick={() => void client.start()}>{t("新建 Codex 对话")}</Button> : <>
                <textarea rows={3} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void submit(); }
                }} className="w-full resize-none bg-transparent outline-none" placeholder={t("向本机 Codex 发送消息")} />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">{t("本机 Codex · 默认模型")}</span>
                    {running ? <Button size="icon-sm" aria-label={t("停止")} disabled={pending || !owned} onClick={() => void client.interrupt()}><Square /></Button> :
                        <Button size="icon-sm" aria-label={t("发送消息")} disabled={!ready || pending || !draft.trim()} onClick={() => void submit()}><ArrowUp /></Button>}
                </div>
            </>}
        </div>
    </div>;
}
