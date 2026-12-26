import { canvasTranslate, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Download, FileUp, LoaderCircle, Plus, Settings } from "lucide-react";
import { toast } from "sonner";

import { ArchivePublishError, importProjectArchive } from "@workbench/lib/canvas/work-archive";
import { CanvasDeleteProjectsDialog } from "@workbench/components/canvas/canvas-delete-projects-dialog";
import { CanvasProjectCard } from "@workbench/components/canvas/canvas-project-card";
import { AnimatedContent, ClickSpark, FadeContent, Skeleton } from "@workbench/components/ui/react-bits";
import { useConfigStore } from "@workbench/stores/use-config-store";
import { useThemeStore } from "@workbench/stores/use-theme-store";
import { useCanvasStore } from "@workbench/stores/canvas/use-canvas-store";
import { useCanvasUiStore } from "@workbench/stores/canvas/use-canvas-ui-store";
import { useProjectExport } from "@workbench/hooks/use-project-export";
import { useCanvasProjectActions } from "@workbench/hooks/use-canvas-project-actions";
import type { ScopeBinding } from "@infinite-canvas/plugin-sdk/runtime";
import { workbenchMessageOptions } from "@workbench/components/ui/sonner";
import "./canvas-library.css";

function nextCanvasTitle() {
    const number = useCanvasStore.getState().projects.reduce((latest, project) => {
        const match = /^NO\.(\d+)$/i.exec(project.title.trim());
        return match ? Math.max(latest, Number(match[1])) : latest;
    }, 0) + 1;
    return `NO.${number}`;
}

export default function CanvasPage() {
    useCanvasLocale();
    const embedded = useThemeStore((state) => state.hostTheme !== null);
    const exportProjects = useProjectExport();
    const openConfigDialog = useConfigStore((state) => state.openConfigDialog);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { scope, createProject, creating } = useCanvasProjectActions(`canvas-library:${searchParams.toString()}`);
    const inputRef = useRef<HTMLInputElement>(null);
    const autoOpenRef = useRef<ScopeBinding | null>(null);
    const [failedAutoScope, setFailedAutoScope] = useState<ScopeBinding | null>(null);
    const hydrated = useCanvasStore((state) => state.hydrated);
    const projects = useCanvasStore((state) => state.projects);
    const selectedIds = useCanvasUiStore((state) => state.selectedProjectIds);
    const setDeleteIds = useCanvasUiStore((state) => state.setDeleteProjectIds);

    const mode = searchParams.get("mode");
    const agentMode = mode === "new" || mode === "recent" || mode === "choose";
    const agentQuery = agentMode ? `?${searchParams.toString()}` : "";
    const createAndEnter = useCallback(async () => {
        if (!scope || scope.signal.aborted) return;
        const query = agentQuery;
        const id = await createProject(nextCanvasTitle());
        if (id && !scope.signal.aborted) navigate(`/canvas/${id}${query}`);
    }, [agentQuery, createProject, navigate, scope]);
    const importCanvas = async (file?: File) => {
        if (!file || !scope || scope.signal.aborted) return;
        try {
            const ids = await importProjectArchive(file, scope.signal);
            if (!scope.signal.aborted) toast.success(canvasTranslate("已导入 {0} 个画布",[ids.length]), workbenchMessageOptions.success);
        } catch (error) {
            if (!scope.signal.aborted) toast.error(error instanceof ArchivePublishError ? error.message : canvasTranslate("导入失败，请选择包含完整文件的画布作品包。"), workbenchMessageOptions.error);
        } finally {
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    useEffect(() => {
        if (!hydrated || !scope || autoOpenRef.current === scope || (mode !== "new" && mode !== "recent")) return;
        autoOpenRef.current = scope;
        const recent = mode === "recent" ? projects[0]?.id : undefined;
        const query = agentQuery;
        void Promise.resolve().then(async () => {
            if (scope.signal.aborted) return;
            const id = recent ?? await createProject(nextCanvasTitle());
            if (scope.signal.aborted) return;
            if (id) navigate(`/canvas/${id}${query}`);
            else setFailedAutoScope(scope);
        });
    }, [agentQuery, createProject, hydrated, mode, navigate, projects, scope]);

    if (hydrated && (mode === "new" || mode === "recent") && (!scope || failedAutoScope !== scope)) return <main className="flex h-full items-center justify-center bg-background text-sm text-stone-500">{canvasTranslate("正在打开画布...")}</main>;

    return (
        <main data-embedded={embedded || undefined} className={`canvas-library generation-workspace-controls h-full overflow-auto text-stone-950 dark:text-stone-100 ${embedded ? "flex flex-col bg-background" : "bg-background"}`}>
            <div className={embedded
                ? "canvas-library-frame m-4 flex flex-1 flex-col rounded-xl border border-border bg-card sm:m-6 dark:bg-transparent"
                : "mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10"}>
                <FadeContent y={6} duration={0.22}>
                    <header className={`flex flex-wrap items-center justify-between gap-4 border-b border-border ${embedded ? "px-4 pt-4 pb-4 dark:rounded-t-[11px] dark:bg-card" : "pb-6"}`}>
                        <div className={embedded ? "max-w-full shrink-0 space-y-1" : "min-w-0 flex-1 space-y-1"} style={embedded ? { fontFamily: window.parent.getComputedStyle(window.parent.document.body).fontFamily } : undefined}>
                            <h1
                            className={embedded ? "text-base font-semibold tracking-tight text-foreground sm:text-lg" : "text-3xl font-semibold"}
                            >{canvasTranslate("无限画布")}</h1>
                            {embedded && <p className="text-xs text-muted-foreground">{canvasTranslate("画布创建与管理列表")}</p>}
                        </div>
                        <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">
                            <Button variant="outline" onClick={() => openConfigDialog()}>
                                <Settings className="size-4" />{canvasTranslate("设置")}
                            </Button>
                            {selectedIds.length ? (
                                <>
                                    <Button variant="outline" disabled={!hydrated} onClick={() => void exportProjects(projects.filter((project) => selectedIds.includes(project.id)), `无限画布-${selectedIds.length}`)}>
                                        <Download className="size-4" />{canvasTranslate("导出选中")}
                                    </Button>
                                    <Button variant="outline" disabled={!hydrated} onClick={() => setDeleteIds(selectedIds)}>
                                        {canvasTranslate("删除选中")}
                                    </Button>
                                </>
                            ) : null}
                            {projects.length ? (
                                <Button variant="outline" disabled={!hydrated} onClick={() => setDeleteIds(projects.map((project) => project.id))}>
                                    {canvasTranslate("删除全部")}
                                </Button>
                            ) : null}
                            <Button variant="outline" disabled={!hydrated} onClick={() => inputRef.current?.click()}>
                                <FileUp className="size-4" />{canvasTranslate("导入画布")}
                            </Button>
                            <ClickSpark>
                                <Button disabled={!hydrated || creating} aria-busy={creating} onClick={createAndEnter}>
                                    {creating ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}{canvasTranslate("新建画布")}
                                </Button>
                            </ClickSpark>
                        </div>
                    </header>
                </FadeContent>

                <div className={embedded ? "flex flex-1 flex-col px-4 pt-3 pb-4" : "contents"}>
                {!hydrated ? (
                    <section role="status" aria-label={canvasTranslate("正在加载画布")} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {Array.from({ length: 6 }, (_, index) => (
                            <div key={index} className="flex min-h-44 flex-col justify-between rounded-2xl bg-[#f1eee8] p-5 dark:bg-white/5">
                                <div className="space-y-3">
                                    <Skeleton className="h-6 w-2/3 rounded-lg" />
                                    <Skeleton className="h-4 w-1/2 rounded" />
                                </div>
                                <div className="mt-8 flex items-center justify-between">
                                    <Skeleton className="h-3.5 w-28 rounded" />
                                    <div className="flex gap-1.5">
                                        <Skeleton className="size-6 rounded-md" />
                                        <Skeleton className="size-6 rounded-md" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </section>
                ) : projects.length ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {projects.map((project, index) => (
                            <AnimatedContent key={project.id} distance={10} duration={0.24} delay={Math.min(index * 0.03, 0.24)}>
                                <CanvasProjectCard project={project} />
                            </AnimatedContent>
                        ))}
                    </div>
                ) : (
                    <section className="flex min-h-[360px] flex-col items-center justify-center text-center">
                        <h2 className="text-xl font-medium">{canvasTranslate("还没有画布")}</h2>
                        <p className="mt-3 text-sm text-stone-500">{canvasTranslate("新建一个画布后，就可以独立保存节点、连线和画布外观。")}</p>
                        <Button disabled={creating} aria-busy={creating} className="mt-6" onClick={createAndEnter}>
                            {creating ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}{canvasTranslate("新建画布")}
                        </Button>
                    </section>
                )}
                {hydrated && projects.length === 0 ? (
                    <footer className={`text-center text-xs leading-6 text-muted-foreground ${embedded ? "mt-auto pt-5" : "mt-10 border-t border-border/70 pt-5"}`}>
                        <p className="font-medium">{canvasTranslate("隐私与数据保存")}</p>
                        <p className="mx-auto mt-1 w-full max-w-[1000px]">{canvasTranslate("创作数据仅保存在当前浏览器的 IndexedDB 本地数据库。清除当前浏览器缓存，将导致数据永久丢失。请定期下载备份。")}</p>
                    </footer>
                ) : null}
                </div>
            </div>

            <input ref={inputRef} type="file" accept="application/zip,.zip" className="hidden" onChange={(event) => void importCanvas(event.target.files?.[0])} />
            <CanvasDeleteProjectsDialog />
        </main>
    );
}
