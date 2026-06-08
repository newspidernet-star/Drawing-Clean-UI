"use client";

import { useCallback, useState } from "react";
import { Upload, ImageIcon, X, Search, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ImageViewerModal } from "@/components/image-viewer-modal";

interface UploadPanelProps {
  onImageUpload: (file: File) => Promise<void>;
  uploadedImage: string | null;
  onClearImage: () => void;
  isUploading: boolean;
  isHistoryMode?: boolean;
}

export function UploadPanel({
  onImageUpload,
  uploadedImage,
  onClearImage,
  isUploading,
  isHistoryMode = false,
}: UploadPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showViewer, setShowViewer] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onImageUpload(file);
      }
    },
    [onImageUpload]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onImageUpload(file);
      }
    },
    [onImageUpload]
  );

  return (
    <>
      {showViewer && uploadedImage && (
        <ImageViewerModal
          imageUrl={uploadedImage}
          onClose={() => setShowViewer(false)}
        />
      )}
      <Card className="flex h-full flex-col p-6">
        <h2 className="mb-4 text-lg font-semibold">图纸上传</h2>
        {isHistoryMode && !uploadedImage ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="rounded-full bg-amber-50 p-4 dark:bg-amber-950/30">
              <FileText className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <p className="text-sm text-muted-foreground">历史记录模式</p>
            <p className="text-xs text-muted-foreground">暂无原图预览，数据来自历史记录</p>
            <button
              onClick={onClearImage}
              className="mt-2 text-sm text-primary hover:underline"
            >
              返回上传
            </button>
          </div>
        ) : uploadedImage ? (
          <div className="relative flex flex-1 flex-col items-center justify-center">
            <div
              onClick={() => !isUploading && setShowViewer(true)}
              className={`group relative cursor-pointer overflow-hidden rounded-lg border shadow-sm ${
                isUploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <img
                src={uploadedImage}
                alt="已上传图纸"
                className="max-h-[58vh] object-contain transition-transform duration-200"
              />
              {!isUploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/40">
                  <div className="flex scale-0 flex-col items-center gap-2 transition-transform duration-200 group-hover:scale-100">
                    <Search className="h-8 w-8 animate-pulse text-white" />
                    <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
                      点击放大图纸
                    </span>
                  </div>
                </div>
              )}
            </div>
            {!isUploading && (
              <button
                onClick={onClearImage}
                className="absolute right-0 top-0 rounded-full bg-black/50 p-1 text-white transition-colors hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {isUploading ? (
              <div className="mt-3 flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-primary">正在解析中...</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                点击图纸可放大查看
              </p>
            )}
          </div>
        ) : (
          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group/upload flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed backdrop-blur-sm transition-all duration-200 active:scale-[0.98] ${
              isDragging
                ? "border-primary bg-primary/5 shadow-md"
                : "border-muted-foreground/25 bg-background/50 shadow-sm hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
            }`}
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className={`rounded-full bg-muted p-4 transition-all duration-200 ${
                isDragging ? "" : "group-hover/upload:bg-primary/10 group-hover/upload:shadow-[0_0_12px_rgba(var(--color-primary),0.2)]"
              }`}>
                {isDragging ? (
                  <ImageIcon className="h-8 w-8 text-primary" />
                ) : (
                  <Upload className={`h-8 w-8 text-muted-foreground transition-all duration-200 group-hover/upload:text-primary group-hover/upload:drop-shadow-[0_0_8px_rgba(var(--color-primary),0.3)] animate-idle-float group-hover/upload:animate-hover-bounce`} />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">
                  拖拽图纸截图到此处，或
                  <span className="cursor-pointer text-primary hover:underline">
                    点击上传
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  支持 JPG、PNG、BMP 等常见图片格式
                </p>
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
        )}
      </Card>
    </>
  );
}