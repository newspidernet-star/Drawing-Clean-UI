import { useState, useEffect, useCallback } from "react";
import { DrawingComponent } from "@/lib/mock-data";

const STORAGE_KEY = "drawing-clean-history";
const MAX_RECORDS = 20;

export interface HistoryRecord {
  id: string;
  fileName: string;
  timestamp: number;
  data: DrawingComponent[];
}

function loadRecords(): HistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records: HistoryRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error("localStorage save failed:", e);
  }
}

export function useDrawingHistory() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    setRecords(loadRecords());
  }, []);

  const addRecord = useCallback((fileName: string, data: DrawingComponent[]) => {
    const id = crypto.randomUUID();
    const record: HistoryRecord = {
      id,
      fileName,
      timestamp: Date.now(),
      data,
    };
    setRecords((prev) => {
      const next = [record, ...prev].slice(0, MAX_RECORDS);
      saveRecords(next);
      return next;
    });
    return id;
  }, []);

  const removeRecord = useCallback((id: string) => {
    setRecords((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveRecords(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setRecords([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  return { records, addRecord, removeRecord, clearAll };
}