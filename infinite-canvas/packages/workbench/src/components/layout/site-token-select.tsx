import { useEffect, useState } from "react";
import { LoaderCircle, Plus, RefreshCw } from "lucide-react";
import { canvasTranslate } from "@infinite-canvas/plugin-sdk/i18n";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@infinite-canvas/plugin-sdk/ui/select";
import { canvasHost, type SiteToken } from "@workbench/services/channels/site";
import styles from "./app-config-modal.module.css";

export function SiteTokenSelect({ id, tokenId, onSelect }: {
    id: string;
    tokenId?: number;
    onSelect: (id: number) => void;
}) {
    const host = canvasHost();
    const [tokens, setTokens] = useState<SiteToken[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        if (!host) return;
        let active = true;
        const refresh = () => { if (!document.hidden) setRevision(value => value + 1); };
        setStatus("loading");
        host.listTokens().then(items => {
            if (!active) return;
            setTokens(items);
            setStatus("ready");
        }).catch(() => {
            if (active) { setTokens([]); setStatus("error"); }
        });
        document.addEventListener("visibilitychange", refresh);
        return () => {
            active = false;
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [host, revision]);

    if (!host) return <a href="/canvas" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">{canvasTranslate("请从本站控制台打开画布并选择 API Key")}</a>;

    const selected = tokens.find(token => token.id === tokenId);
    const placeholder = status === "error" ? canvasTranslate("密钥列表加载失败，请重试")
        : status === "loading" ? canvasTranslate("正在加载密钥…")
        : !tokens.length ? canvasTranslate("暂无可用密钥，请先创建")
        : tokenId ? canvasTranslate("原密钥不可用，请重新选择")
        : canvasTranslate("选择本站 API Key");

    return <div className="flex min-w-0 items-center gap-1">
        <Select value={selected ? String(selected.id) : ""} onValueChange={value => {
            if (value === "create") {
                window.open("/keys#create", "_blank", "noopener,noreferrer");
                return;
            }
            if (tokens.some(token => String(token.id) === value)) onSelect(Number(value));
        }}>
            <SelectTrigger id={id} className={styles.channelSelect}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent align="start" className="w-(--radix-select-trigger-width) max-w-[90vw]">
                {tokens.map(token => <SelectItem key={token.id} value={String(token.id)}>
                    <span className="truncate">{token.name || "#" + token.id}{token.group && " · " + token.group}</span>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{token.suffix ? "sk-••••" + token.suffix : "#" + token.id}</span>
                </SelectItem>)}
                <SelectItem value="create" className="text-primary">
                    <Plus aria-hidden className="size-4" />{canvasTranslate("创建新的 API Key")}
                </SelectItem>
            </SelectContent>
        </Select>
        <Button type="button" variant="ghost" size="icon" disabled={status === "loading"} aria-label={canvasTranslate("刷新密钥列表")} title={canvasTranslate("刷新密钥列表")} onClick={() => setRevision(value => value + 1)}>
            {status === "loading" ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <RefreshCw aria-hidden className="size-4" />}
        </Button>
    </div>;
}
