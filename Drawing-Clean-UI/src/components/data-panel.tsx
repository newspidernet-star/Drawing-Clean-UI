"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Download, Pencil, CheckCircle2, Loader2, AlertTriangle, FileSearch, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { DrawingComponent } from "@/lib/mock-data";

type EditingCell = { rowId: number; field: keyof DrawingComponent } | null;

const EDITABLE_FIELDS: (keyof DrawingComponent)[] = [
  "name",
  "specification",
  "material",
  "quantity",
  "unit",
  "remark",
];

interface DataPanelProps {
  data: DrawingComponent[];
  isLoading: boolean;
  error: string | null;
  onDataChange: (data: DrawingComponent[]) => void;
  dataVersion: number;
  isNotDrawing?: boolean;
  notDrawingDescription?: string;
  statusMessage?: string;
  warnings?: string[];
}

const TYPE_MAP: Record<string, string> = {
  Foundation: "基础",
  Column: "柱",
  Beam: "梁",
  Wall: "剪力墙",
  Staircase: "楼梯",
};

function translateRemark(remark: string): string {
  let result = remark;
  for (const [en, zh] of Object.entries(TYPE_MAP)) {
    result = result.replace(new RegExp(en, "g"), zh);
  }
  return result;
}

function translateMaterial(material: string): string {
  return material || "见总说明";
}

function displayQuantity(qty: number): string | number {
  return qty === 0 ? "-" : qty;
}

export function DataPanel({ data, isLoading, error, onDataChange, dataVersion, isNotDrawing, notDrawingDescription, statusMessage, warnings }: DataPanelProps) {
  const [editingCell, setEditingCell] = useState<EditingCell>(null);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [showHeader, setShowHeader] = useState(false);
  const [warningsExpanded, setWarningsExpanded] = useState(false);

  const translatedData = data.map((item) => ({
    ...item,
    remark: translateRemark(item.remark),
    material: translateMaterial(item.material),
    quantity: displayQuantity(item.quantity) as number,
  }));

  useEffect(() => {
    if (data.length > 0) {
      setShowHeader(false);
      requestAnimationFrame(() => setShowHeader(true));
    }
  }, [dataVersion]);

  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingCell]);

  const startEdit = useCallback(
    (rowId: number, field: keyof DrawingComponent, currentValue: string | number) => {
      if (!EDITABLE_FIELDS.includes(field)) return;
      setEditingCell({ rowId, field });
      setEditValue(String(currentValue));
    },
    []
  );

  const commitEdit = useCallback(() => {
    if (!editingCell) return;
    const { rowId, field } = editingCell;
    const updated = data.map((item) => {
      if (item.id !== rowId) return item;
      const newVal = field === "quantity" ? (Number(editValue) || 0) : editValue;
      return { ...item, [field]: newVal };
    });
    onDataChange(updated);
    setEditingCell(null);
  }, [editingCell, editValue, data, onDataChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        commitEdit();
      } else if (e.key === "Escape") {
        setEditingCell(null);
      }
    },
    [commitEdit]
  );

  const handleCopyJSON = useCallback(() => {
    const exportData = data.map(({ id, ...rest }) => rest);
    const json = JSON.stringify(exportData, null, 2);
    navigator.clipboard.writeText(json).then(() => {
      toast.success("JSON 已复制到剪贴板");
    });
  }, [data]);

  const handleExportCSV = useCallback(() => {
    const headers = ["序号", "构件名称", "规格", "材料", "数量", "单位", "备注"];
    const rows = data.map((item) => [
      item.id,
      item.name,
      item.specification,
      item.material,
      item.quantity,
      item.unit,
      item.remark,
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `解析结果_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV 导出成功");
  }, [data]);

  const renderCell = (item: DrawingComponent, field: keyof DrawingComponent) => {
    const isEditing = editingCell?.rowId === item.id && editingCell?.field === field;
    const value = item[field];
    const isEditable = EDITABLE_FIELDS.includes(field);

    if (isEditing) {
      return (
        <input
          ref={inputRef}
          type={field === "quantity" ? "number" : "text"}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          className="h-full w-full min-w-[40px] bg-transparent px-0.5 text-sm outline-none ring-1 ring-primary/50"
        />
      );
    }

    if (!isEditable) {
      return <span>{String(value)}</span>;
    }

    return (
      <span
        className="group/cell relative inline-flex cursor-text items-center gap-1 rounded px-0.5 transition-colors hover:bg-muted/50"
        onDoubleClick={() => startEdit(item.id, field, value)}
      >
        <span className="border-b border-dashed border-muted-foreground/30">
          {String(value)}
        </span>
        <Pencil className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover/cell:opacity-50" />
      </span>
    );
  };

  if (isLoading) {
    return (
      <Card className="flex h-full flex-col p-6">
        <h2 className="mb-4 text-lg font-semibold">解析结果</h2>
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              AI 正在解析图纸，请稍候...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    if (isNotDrawing) {
      return (
        <Card className="flex h-full flex-col p-6">
          <h2 className="mb-4 text-lg font-semibold">解析结果</h2>
          <div className="flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="rounded-full bg-amber-100 p-4 dark:bg-amber-950/40">
                <AlertTriangle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                非图纸图片
              </p>
              {notDrawingDescription && (
                <p className="max-w-xs text-sm text-foreground/80">
                  🔍 我看到：{notDrawingDescription}
                </p>
              )}
              <p className="max-w-xs text-sm text-muted-foreground">
                此工具专门用于解析建筑图纸，请上传包含工程参数的图片。
              </p>
            </div>
          </div>
        </Card>
      );
    }
    return (
      <Card className="flex h-full flex-col p-6">
        <h2 className="mb-4 text-lg font-semibold">解析结果</h2>
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <p className="text-xs text-muted-foreground">
              请检查图片清晰度后重试
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (data.length === 0) {
    if (warnings && warnings.length > 0) {
      return (
        <Card className="flex h-full flex-col p-6">
          <h2 className="mb-4 text-lg font-semibold">解析结果</h2>
          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-md rounded-lg border border-yellow-300 bg-yellow-50 p-5 dark:border-yellow-700 dark:bg-yellow-950/30">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                  ⚠️ 识别警告
                </h3>
              </div>
              <ul className="ml-5 list-disc space-y-1.5">
                {warnings.map((w, i) => (
                  <li key={i} className="text-sm text-yellow-700 dark:text-yellow-400">
                    {w}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-yellow-600/70 dark:text-yellow-500/70">
                AI 识别到该图纸存在以上问题，建议检查图纸类型或清晰度后重试。
              </p>
            </div>
          </div>
        </Card>
      );
    }
    return (
      <Card className="flex h-full flex-col p-6">
        <h2 className="mb-4 text-lg font-semibold">解析结果</h2>
        <div className="flex flex-1 items-center justify-center">
          <div className={isNotDrawing ? "" : "animate-gentle-pulse"}>
            <div className={`flex flex-col items-center gap-4 rounded-2xl p-6 text-center ${isNotDrawing ? "bg-amber-50 dark:bg-amber-950/20" : "bg-primary/5"}`}>
              <div className={`rounded-2xl p-5 ${isNotDrawing ? "bg-amber-100 dark:bg-amber-950/40" : "bg-primary/10 shadow-[0_0_24px_rgba(var(--color-primary),0.15)]"}`}>
                {isNotDrawing ? (
                  <AlertTriangle className="h-10 w-10 text-amber-600 dark:text-amber-400" />
                ) : (
                  <FileSearch className="h-10 w-10 text-primary/60" />
                )}
              </div>
              <div>
                <p className={`text-sm font-medium ${isNotDrawing ? "text-amber-700 dark:text-amber-300" : "text-foreground"}`}>
                  {isNotDrawing
                    ? `🔍 AI 观察到：${notDrawingDescription || "这不是工程图纸"}`
                    : (statusMessage || "✨ 准备就绪，请在左侧上传图纸截图")}
                </p>
                {isNotDrawing ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    此工具专门用于解析建筑图纸，请上传包含工程参数的图片
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">
                    请在左侧上传一张建筑图纸，开始智能解析
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col overflow-hidden p-6">
      <div
        className={`mb-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 transition-all duration-500 dark:border-emerald-800 dark:bg-emerald-950/30 ${
          showHeader
            ? "animate-in fade-in slide-in-from-top-4 duration-500"
            : "opacity-0"
        }`}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm text-emerald-700 dark:text-emerald-300">
            解析完成，请人工核对或修改数据
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyJSON}
            className="border-white/30 bg-white/60 backdrop-blur-sm hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            复制 JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="border-white/30 bg-white/60 backdrop-blur-sm hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />
            导出 CSV
          </Button>
        </div>
      </div>

      {warnings && warnings.length > 0 && (
        <div className="mb-3 rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-950/20">
          <button
            onClick={() => setWarningsExpanded(!warningsExpanded)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-yellow-100 dark:hover:bg-yellow-950/30"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                ⚠️ {warnings.length} 条工程风险提示
              </span>
            </div>
            <ChevronDown className={`h-4 w-4 text-yellow-600 transition-transform dark:text-yellow-400 ${warningsExpanded ? "rotate-180" : ""}`} />
          </button>
          <div
            className={`overflow-hidden transition-all duration-300 ${warningsExpanded ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}
          >
            <div className="border-t border-yellow-200 px-4 py-3 dark:border-yellow-700">
              <p className="mb-2 text-xs text-yellow-600/70 dark:text-yellow-500/70">
                💡 AI 审图笔记：以下数据基于平法规则推定，请以施工图纸为准
              </p>
              <ul className="ml-4 list-disc space-y-1">
                {warnings.map((w, i) => (
                  <li key={i} className="text-sm text-yellow-700 dark:text-yellow-400">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">序号</TableHead>
              <TableHead>构件名称</TableHead>
              <TableHead>规格型号</TableHead>
              <TableHead>材料/配筋</TableHead>
              <TableHead className="text-right">数量</TableHead>
              <TableHead>单位</TableHead>
              <TableHead>备注/位置</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {translatedData.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.id}</TableCell>
                <TableCell>{renderCell(item, "name")}</TableCell>
                <TableCell>{renderCell(item, "specification")}</TableCell>
                <TableCell>{renderCell(item, "material")}</TableCell>
                <TableCell className="text-right">
                  {renderCell(item, "quantity")}
                </TableCell>
                <TableCell>{renderCell(item, "unit")}</TableCell>
                <TableCell>{renderCell(item, "remark")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}