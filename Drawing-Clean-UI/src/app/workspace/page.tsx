"use client";

import { useState, useRef } from "react";
import { UploadPanel } from "@/components/upload-panel";
import { DataPanel } from "@/components/data-panel";
import { HistorySidebar } from "@/components/history-sidebar";
import { useDrawingHistory } from "@/hooks/use-drawing-history";
import { DrawingComponent } from "@/lib/mock-data";
import { toast } from "sonner";

export default function WorkspacePage() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [parsedData, setParsedData] = useState<DrawingComponent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isNotDrawing, setIsNotDrawing] = useState(false);
  const [notDrawingDescription, setNotDrawingDescription] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState("✨ 准备就绪，请在左侧上传图纸截图");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isHistoryMode, setIsHistoryMode] = useState(false);
  const dataVersionRef = useRef(0);
  const [dataVersion, setDataVersion] = useState(0);

  const { records, addRecord, removeRecord, clearAll } = useDrawingHistory();

  const handleImageUpload = async (file: File) => {
    setUploadedFileName(file.name);
    const compressed = await compressImage(file);
    setUploadedImage(compressed);
    setIsHistoryMode(false);

    setIsLoading(true);
    setError(null);
    setIsNotDrawing(false);
    setNotDrawingDescription("");
    setWarnings([]);
    setParsedData([]);
    setStatusMessage("正在深度扫描图纸，请稍候...");

    try {
      const res = await fetch("/api/qwen-vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: compressed }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "解析请求失败");
      }

      const data = await res.json();

      if (data?.isDrawing === false) {
        setIsNotDrawing(true);
        const desc = data?.description || data?.message || "";
        setNotDrawingDescription(desc);
        setStatusMessage(`🔍 AI 观察到：${desc}`);
        setIsLoading(false);
        return;
      }

      let items: any[] = [];
      if (data?.elements && Array.isArray(data.elements)) {
        items = data.elements;
      } else if (data?.structured?.components && Array.isArray(data.structured.components)) {
        items = data.structured.components;
      }

      const parsed: DrawingComponent[] = items.map(
        (el: any, idx: number) => ({
          id: idx + 1,
          name: el.id || el.name || "",
          specification: el.dimensions || el.specs || "",
          material: el.reinforcement
            ? `${el.reinforcement.stirrups || ""}${el.reinforcement.stirrups && el.reinforcement.bottom_bars ? " / " : ""}${el.reinforcement.bottom_bars || ""}`
            : (el.material || ""),
          quantity: 0,
          unit: "",
          remark: [
            el.location?.axis ? `轴线：${el.location.axis}` : "",
            el.type ? `类型：${el.type}` : "",
          ].filter(Boolean).join(" | "),
        })
      );

      setParsedData(parsed);
      dataVersionRef.current += 1;
      setDataVersion(dataVersionRef.current);
      setStatusMessage("✅ 解析成功！已提取工程参数。");

      if (data?.warnings && Array.isArray(data.warnings) && data.warnings.length > 0) {
        setWarnings(data.warnings);
        data.warnings.forEach((msg: string) => {
          toast.warning(msg, { duration: 5000 });
        });
      } else {
        setWarnings([]);
      }

      if (parsed.length === 0 && !(data?.warnings?.length > 0)) {
        toast.info("AI 未识别到构件数据，请确认图纸类型", { duration: 5000 });
      }

      addRecord(file.name, parsed);
    } catch (err: any) {
      setError(err.message || "AI 解析失败，请重试");
      setStatusMessage("❌ 解析失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearImage = () => {
    setUploadedImage(null);
    setUploadedFileName("");
    setParsedData([]);
    setError(null);
    setIsHistoryMode(false);
    setIsNotDrawing(false);
    setNotDrawingDescription("");
    setWarnings([]);
    setStatusMessage("✨ 准备就绪，请在左侧上传图纸截图");
  };

  const handleSelectHistory = (record: typeof records[number]) => {
    setParsedData(record.data);
    setUploadedImage(null);
    setIsHistoryMode(true);
    setError(null);
    dataVersionRef.current += 1;
    setDataVersion(dataVersionRef.current);
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center border-b bg-background/80 px-6 backdrop-blur-xl">
        <h1 className="text-lg font-bold">Drawing Clean UI</h1>
        <span className="ml-3 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          AI 建筑图纸清洗工作台
        </span>
        <div className="flex-1" />
        <HistorySidebar
          records={records}
          onSelect={handleSelectHistory}
          onRemove={removeRecord}
          onClearAll={clearAll}
        />
      </header>
      <main className="grid flex-1 grid-cols-[2fr_3fr] gap-4 p-4">
        <UploadPanel
          onImageUpload={handleImageUpload}
          uploadedImage={uploadedImage}
          onClearImage={handleClearImage}
          isUploading={isLoading}
          isHistoryMode={isHistoryMode}
        />
        <DataPanel
          data={parsedData}
          isLoading={isLoading}
          error={error}
          onDataChange={setParsedData}
          dataVersion={dataVersion}
          isNotDrawing={isNotDrawing}
          notDrawingDescription={notDrawingDescription}
          statusMessage={statusMessage}
          warnings={warnings}
        />
      </main>
    </div>
  );
}

function compressImage(file: File, maxWidth = 1920, quality = 0.92): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = (h * maxWidth) / w;
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}