import { canvasTranslate, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog } from "radix-ui";
import { Plus } from "lucide-react";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { toast } from "sonner";
import { workbenchMessageOptions } from "@workbench/components/ui/sonner";
import { AnimatedContent, FadeContent, Skeleton } from "@workbench/components/ui/react-bits";
import { useCreateSessionStore } from "@workbench/stores/use-create-session-store";
import { SessionCard } from "./components/session-card";

export default function CreateHistoryPage() {
    useCanvasLocale();
    const navigate = useNavigate();
    const sessions = useCreateSessionStore((state) => state.sessions);
    const hydrated = useCreateSessionStore((state) => state.hydrated);
    const renameSession = useCreateSessionStore((state) => state.renameSession);
    const removeSessions = useCreateSessionStore((state) => state.removeSessions);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [deleteIds, setDeleteIds] = useState<string[]>([]);
    const [removing, setRemoving] = useState(false);
    const target = sessions.find((session) => session.id === deleteIds[0]);

    useEffect(() => { void useCreateSessionStore.getState().load(); }, []);

    const rename = async (id: string, title: string) => {
        try {
            await renameSession(id, title);
            toast.success(canvasTranslate("对话已重命名"), workbenchMessageOptions.success);
            return true;
        } catch (error) {
            console.error("[create-history] rename", error);
            toast.error(canvasTranslate("对话未能重命名，请重试。"), workbenchMessageOptions.error);
            return false;
        }
    };
    const toggleSelected = (id: string, selected: boolean) => setSelectedIds((current) => selected ? [...new Set([...current, id])] : current.filter((item) => item !== id));
    const closeDelete = () => { if (!removing) setDeleteIds([]); };
    const confirmRemove = async () => {
        if (!deleteIds.length || removing) return;
        const ids = deleteIds;
        setRemoving(true);
        try {
            await removeSessions(ids);
            setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
            setDeleteIds([]);
            toast.success(ids.length > 1 ? canvasTranslate("已删除 {0} 条对话",[ids.length]) : canvasTranslate("对话已删除"), workbenchMessageOptions.success);
        } catch (error) {
            console.error("[create-history] remove", error);
            toast.error(canvasTranslate("部分对话未能删除，请重试。"), workbenchMessageOptions.error);
        } finally {
            setRemoving(false);
        }
    };

    return <main className="h-full overflow-y-auto bg-background text-foreground">
        <div className="mx-auto w-full max-w-6xl px-6 py-10">
            <FadeContent y={6} duration={0.22}>
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
                    <div>
                        <p className="text-xs text-muted-foreground">{canvasTranslate("创作")}</p>
                        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{canvasTranslate("对话历史")}</h1>
                        <p className="mt-2 text-sm text-muted-foreground">{hydrated ? canvasTranslate("共 {0} 条对话",[sessions.length]) : canvasTranslate("正在读取对话...")}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {selectedIds.length ? <Button type="button" size="sm" variant="outline" onClick={() => setDeleteIds(selectedIds)}>{canvasTranslate("删除选中")}</Button> : null}
                        {sessions.length ? <Button type="button" size="sm" variant="outline" onClick={() => setDeleteIds(sessions.map((session) => session.id))}>{canvasTranslate("删除全部")}</Button> : null}
                        <Button type="button" size="sm" onClick={() => navigate("/")}><Plus className="size-4" />{canvasTranslate("新建对话")}</Button>
                    </div>
                </header>
            </FadeContent>
            {!hydrated ? <div role="status" aria-label={canvasTranslate("正在读取对话")} className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => <div key={index} className="flex min-h-36 flex-col justify-between rounded-2xl border border-border p-5">
                    <div className="space-y-2.5"><Skeleton className="h-5 w-3/4 rounded" /><Skeleton className="h-4 w-1/2 rounded" /></div>
                    <Skeleton className="mt-6 h-3.5 w-24 rounded" />
                </div>)}
            </div> : sessions.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {sessions.map((session, index) => <AnimatedContent key={session.id} distance={10} duration={0.22} delay={Math.min(index * 0.03, 0.2)}><SessionCard session={session} selected={selectedIds.includes(session.id)} onToggle={toggleSelected} onRename={rename} onDelete={(item) => setDeleteIds([item.id])} /></AnimatedContent>)}
            </div> : <div className="mt-6 rounded-xl border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">{canvasTranslate("还没有创作对话")}</div>}
        </div>
        <Dialog.Root open={deleteIds.length > 0} onOpenChange={(open) => { if (!open) closeDelete(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[1100] bg-black/45 duration-200 ease-out motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0" />
                <Dialog.Content className="fixed left-1/2 top-1/2 z-[1100] w-[min(420px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-5 text-popover-foreground shadow-xl outline-none duration-200 ease-out motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95">
                    <Dialog.Title className="text-base font-semibold">{canvasTranslate("删除对话？")}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm text-muted-foreground">{deleteIds.length > 1 ? canvasTranslate("将删除 {0} 条对话及其中的全部记录，此操作无法撤销。",[deleteIds.length]) : canvasTranslate("“{0}”及其中的全部记录将被永久删除，此操作无法撤销。",[target?.title || "新对话"])}</Dialog.Description>
                    <footer className="mt-5 flex justify-end gap-2">
                        <Button type="button" variant="outline" disabled={removing} onClick={closeDelete}>{canvasTranslate("取消")}</Button>
                        <Button type="button" variant="destructive" disabled={removing} aria-busy={removing} onClick={() => void confirmRemove()}>{removing ? canvasTranslate("删除中…") : canvasTranslate("确认删除")}</Button>
                    </footer>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    </main>;
}
