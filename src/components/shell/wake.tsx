"use client";
import { useEffect, useState } from "react";

/** React đi kèm Next 15.5 đôi khi bỏ lỡ tín hiệu "dữ liệu đã tới" của lượt chuyển trang hoặc server action: máy chủ trả xong
 *  mà nút Lưu quay mãi, hoặc vùng nội dung trắng, tới khi có một cập nhật bất kỳ. Ở đây tự cập nhật nhẹ sau mỗi lần tải xong.
 *  nợ: chỉ chữa triệu chứng ở khung văn phòng, bỏ khi nâng Next lên bản mà e2e `sites` lặp nhiều lần vẫn qua khi không có tệp này. */
export function Wake() {
  const [, tick] = useState(0);
  useEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (ms: number) => {
      const id = setTimeout(() => { timers.delete(id); tick((n) => n + 1); }, ms);
      timers.add(id);
    };
    const seen = new PerformanceObserver((list) => {
      if (list.getEntries().some((e) => (e as PerformanceResourceTiming).initiatorType === "fetch")) [50, 400, 1500].forEach(later);
    });
    seen.observe({ type: "resource" });
    return () => { seen.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return null;
}
