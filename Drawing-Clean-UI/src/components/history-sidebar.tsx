"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { HistoryRecord } from "@/hooks/use-drawing-history";
import { Card } from "@/components/ui/card";
import { Clock, Trash2, Inbox, Tag } from "lucide-react";
import { toast } from "sonner";

interface HistorySidebarProps {
  records: HistoryRecord[];
  onSelect: (record: HistoryRecord) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

function formatRelativeTime(ts: number) {
  const now = Date.now();
  const diff = now - ts;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

function getPreviewNames(record: HistoryRecord): string {
  const names = record.data.slice(0, 2).map((c) => c.name);
  if (record.data.length > 2) names.push("...");
  return names.join("、") || "暂无数据";
}

export function HistorySidebar({
  records,
  onSelect,
  onRemove,
  onClearAll,
}: HistorySidebarProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen((prev) => !prev);
    },
    []
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!open) return;

      const target = event.target as Node;

      if (triggerRef.current && triggerRef.current.contains(target)) {
        return;
      }

      if (popoverRef.current && !popoverRef.current.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "h") {
        e.preventDefault();
        setOpen((prev) => {
          toast(prev ? "归档面板已关闭" : "归档面板已打开", { duration: 1500 });
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectRecord = (record: HistoryRecord) => {
    onSelect(record);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        onClick={handleToggle}
        className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-sm transition-all hover:opacity-90 active:scale-95"
      >
        <Clock className="h-4 w-4" />
        <span>历史归档</span>
        {records.length > 0 && (
          <span className="flex h-5 min-w-[20px] animate-pulse items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
            {records.length}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={popoverRef}
          className="absolute right-0 top-full z-50 mt-2 w-96 rounded-xl border bg-background/95 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold">📦 历史解析归档</h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                最多保留 20 条 ·{" "}
                <kbd className="rounded border bg-muted px-1 text-[10px]">⌘H</kbd>
              </p>
            </div>
            {records.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClearAll();
                }}
                className="flex items-center gap-1 rounded px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
                清空
              </button>
            )}
          </div>

          {records.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <div className="rounded-2xl bg-muted/60 p-4">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  当前暂无解析历史
                </p>
                <p className="mt-1 text-xs text-muted-foreground/60">
                  上传图纸，开启第一次清洗吧
                </p>
              </div>
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto px-3 py-2">
              <div className="flex flex-col gap-2">
                {records.map((record) => (
                  <Card
                    key={record.id}
                    onClick={() => handleSelectRecord(record)}
                    className="group relative cursor-pointer border bg-card px-3 py-2 shadow-none transition-all duration-200 hover:border-l-4 hover:border-l-primary hover:border-primary/50 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold leading-tight">
                        {record.fileName}
                      </p>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatRelativeTime(record.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground/70">
                      {getPreviewNames(record)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                        <Tag className="h-2.5 w-2.5" />
                        {record.data.length} 构件
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(record.id);
                      }}
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}