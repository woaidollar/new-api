import { useState, type ClipboardEvent } from "react";
import { Copy, Eye, EyeOff, KeyRound, Link2, PlugZap, Terminal } from "lucide-react";
import { canvasTranslate as t, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Input } from "@infinite-canvas/plugin-sdk/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@infinite-canvas/plugin-sdk/ui/alert-dialog";
import { useCopyText } from "@workbench/hooks/use-copy-text";
import { connectLocalAgent, useLocalAgent } from "@workbench/lib/agent/local-canvas-agent";
import { useAgentStore } from "@workbench/stores/use-agent-store";

const command = "npx -y @basketikun/canvas-agent@latest";
const mcp = JSON.stringify({ mcpServers: { "paxapi-canvas": { command: "npx", args: ["-y", "@basketikun/canvas-agent@latest", "mcp"] } } }, null, 2);

function CommandRow({ value, json = false }: { value: string; json?: boolean }) {
    const copy = useCopyText();
    const label = t(json ? "复制 JSON" : "复制命令");
    return <div className="flex min-w-0 items-center gap-1 rounded-lg border bg-background/50 py-1 pl-3 pr-1">
        <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs leading-5">{value}</code>
        <Button type="button" size="icon-sm" variant="ghost" title={label} aria-label={label}
            onClick={() => void copy(value, json ? "MCP 配置已复制" : "命令已复制")}><Copy className="size-4" /></Button>
    </div>;
}

export function LocalAgentConnection() {
    useCanvasLocale();
    const { status, url, error, disconnect, paired } = useLocalAgent();
    const project = useAgentStore(state => state.canvasContext?.snapshot.projectId);
    const [address, setAddress] = useState(url);
    const [token, setToken] = useState("");
    const [visible, setVisible] = useState(false);
    const connected = status === "connected";
    const pending = status === "connecting";
    const paste = (event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData("text/plain");
        const secret = text.match(/Connect token:\s*([a-f0-9]{36})\b/i);
        if (!secret) return;
        event.preventDefault();
        const local = text.match(/Local URL:\s*(\S+)/i);
        if (local) setAddress(local[1]);
        setToken(secret[1]);
        setVisible(false);
    };
    const toggle = () => {
        if (pending || connected || paired) return disconnect();
        void connectLocalAgent(address.trim(), token.trim());
        if (useLocalAgent.getState().status === "connecting") {
            setToken("");
            setVisible(false);
        }
    };
    return <div className="mx-auto flex w-full min-w-0 max-w-xl flex-col gap-5 text-sm leading-relaxed [overflow-wrap:anywhere]">
        <section className="space-y-2">
            <h3 className="flex items-center gap-2 text-base font-semibold"><Terminal className="size-4" />{t("连接本地 Agent")}</h3>
            <p className="text-muted-foreground">{t("在终端运行命令，保持终端开启，再回到这里连接。")}</p>
            <CommandRow value={command} />
        </section>
        <section className="space-y-3 rounded-xl border bg-background/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span role="status" className="flex items-center gap-2 font-medium">
                    <span className={connected ? "size-2 rounded-full bg-emerald-500" : pending ? "size-2 animate-pulse rounded-full bg-amber-500" : "size-2 rounded-full bg-muted-foreground/50"} />
                    {t(connected ? "Agent 连接已就绪" : paired ? "已配对" : pending ? "正在连接…" : "尚未连接")}
                </span>
                <Button type="button" size="sm" variant={connected || pending ? "outline" : "default"} onClick={toggle}>
                    <PlugZap className="size-4" />{t(connected || paired ? "断开连接" : pending ? "取消" : "连接")}
                </Button>
            </div>
            {!project && <p className="text-muted-foreground">{t(paired ? "打开画布后将自动连接。" : "可先配对，再打开画布。")}</p>}
            {status === "idle" && !paired ? <>
                <p className="text-xs leading-5 text-muted-foreground">{t("将终端中的 Local URL 和 Connect token 两行一起粘贴到令牌框，或分别填写。浏览器询问时请允许访问本机。")}</p>
                <label className="block space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs"><Link2 className="size-3.5" />{t("本地地址")}</span>
                    <Input type="url" autoComplete="off" spellCheck={false} value={address} onPaste={paste} onChange={event => setAddress(event.target.value)} />
                </label>
                <div className="relative">
                    <label className="block space-y-1.5">
                        <span className="flex items-center gap-1.5 text-xs"><KeyRound className="size-3.5" />{t("连接令牌")}</span>
                        <Input type={visible ? "text" : "password"} autoComplete="off" spellCheck={false} placeholder="Connect token" className="pr-10" value={token}
                            onChange={event => setToken(event.target.value)} onPaste={paste}
                            onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); toggle(); } }} />
                    </label>
                    <Button type="button" variant="ghost" size="icon-sm" className="absolute bottom-0.5 right-1" aria-label={t(visible ? "隐藏令牌" : "显示令牌")} onClick={() => setVisible(!visible)}>
                        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                </div>
            </> : <p className="font-mono text-xs">{url}</p>}
            {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
            <p className="text-xs leading-5 text-muted-foreground">{t("本标签页暂存连接令牌，刷新后自动重连。断开连接会清除令牌。删除或提交生成任务前需要确认。")}</p>
        </section>
        <section className="space-y-2">
            <h4 className="font-medium">{t("从外部助手操作画布（可选）")}</h4>
            <p className="text-xs leading-5 text-muted-foreground">{t("在画布里使用 Codex 无需安装 MCP。仅从外部助手操作画布时，才需要执行对应命令并重启助手。")}</p>
            <details><summary className="cursor-pointer py-1">Codex</summary><CommandRow value={"codex mcp add paxapi-canvas -- " + command + " mcp"} /></details>
            <details><summary className="cursor-pointer py-1">Claude Code</summary><CommandRow value={"claude mcp add --transport stdio paxapi-canvas -- " + command + " mcp"} /></details>
            <details><summary className="cursor-pointer py-1">{t("手动配置")} · JSON</summary><CommandRow value={mcp} json /></details>
        </section>
    </div>;
}

export function LocalAgentApproval() {
    useCanvasLocale();
    const approval = useLocalAgent(state => state.approval);
    if (!approval) return null;
    return <AlertDialog open onOpenChange={open => { if (!open) approval.finish(false); }}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{t("允许本地 Agent 操作画布？")}</AlertDialogTitle>
                <AlertDialogDescription>
                    {approval.remove && t("此次操作会删除节点或连线。")}
                    {approval.generate && t("此次操作将提交生成任务，可能扣除账号余额。")}
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => approval.finish(false)}>{t("取消")}</AlertDialogCancel>
                <AlertDialogAction onClick={() => approval.finish(true)}>{t("允许本次操作")}</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>;
}
