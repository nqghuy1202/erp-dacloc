"use client";
import { Children, cloneElement, isValidElement, useEffect, useMemo, useRef, useState, useTransition, type ReactElement, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Pagination } from "@astryxdesign/core/Pagination";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useVi } from "@/components/locale";
import { cn } from "./cn";
import { compareCells, matchRows, searchText, sortValue } from "./search";

/**
 * Cột của danh sách. `phone` là chỗ đứng của ô trên điện thoại (dòng kiểu iOS): title = dòng đậm, sub = dòng phụ, value = số bên phải,
 * status = nhãn dưới số, actions = hàng nút, note = dòng phụ kèm tên cột ("Tối thiểu: 5 kg"), hide = không hiện. `sort: false` khi chữ hiển thị không sắp được (vd "3 giờ trước").
 * `sortKey` chỉ dùng khi server sắp xếp.
 */
export type Col = { label: string; phone?: "title" | "sub" | "value" | "status" | "actions" | "note" | "hide"; sort?: boolean; sortKey?: string; /** điện thoại: bỏ dòng phụ khi ô là "—" */ skipEmpty?: boolean };
/** Ô chọn lọc: đổi là áp dụng ngay (ghi vào địa chỉ trang). `initial` là giá trị khi chưa lọc. */
export type Filter = { name: string; label: string; value: string; initial: string; options: { value: string; label: string }[] };
/** Danh sách dài do server cắt trang và tìm: ô tìm và phân trang ghi `q` và `trang` vào địa chỉ. `sort` dạng "cột:asc". */
export type ServerList = { page: number; pageSize: number; total: number; q: string; sort?: string };

const PAGE = 20;
type Row = { key: string; row: ReactElement<{ children?: ReactNode }>; cells: ReactElement<{ children?: ReactNode }>[]; search: string };

/**
 * Danh sách (ADR 0007): thanh tìm + ô lọc, bảng lưới có STT, sắp xếp theo cột và tiêu đề ghim, chân trang "Đang xem x đến y" + phân trang;
 * điện thoại thành danh sách nhóm. `children` là các `<tr>` đã render ở server. `page`: tràn khung ngay dưới PageHeader; `card`: nằm trong CardBody.
 */
export function SearchTable({ search: label, noun, cols, children, filters = [], server, variant = "page", empty }: {
  search: string; noun: string; cols: Col[]; children?: ReactNode; filters?: Filter[]; server?: ServerList; variant?: "page" | "card"; empty?: ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(server?.q ?? "");
  const [localPage, setLocalPage] = useState(1);
  const [localSort, setLocalSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);

  // Bộ tham số và từ khoá đã gửi gần nhất: đổi tiếp khi trang chưa tải xong vẫn cộng dồn, không ghi đè nhau
  const latest = useRef(params.toString());
  const sent = useRef(server?.q ?? "");
  const go = (patch: Record<string, string | null>, replace = false) => {
    const u = new URLSearchParams(latest.current);
    u.delete("trang");
    if (server) { sent.current = "q" in patch ? patch.q ?? "" : q.trim(); patch = { ...patch, q: sent.current || null }; }
    for (const [k, v] of Object.entries(patch)) { if (v) u.set(k, v); else u.delete(k); }
    latest.current = u.toString();
    const url = u.size ? `${path}?${u}` : path;
    start(() => (replace ? router.replace(url, { scroll: false }) : router.push(url, { scroll: false })));
  };
  const serverQ = server?.q;
  const query = params.toString();
  useEffect(() => {
    if (pending) return;
    latest.current = query;
    // Địa chỉ đổi từ bên ngoài (menu, nút Back): ô tìm theo địa chỉ
    if (serverQ !== undefined && serverQ !== sent.current) { sent.current = serverQ; setQ(serverQ); }
  }, [pending, query, serverQ]);
  // Server tìm: chờ ngừng gõ 300ms rồi mới gửi
  useEffect(() => {
    if (serverQ === undefined || q.trim() === sent.current) return;
    const timer = setTimeout(() => { if (q.trim() !== sent.current) go({ q: q.trim() || null }, true); }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` đổi mỗi lần render; chỉ chạy lại khi từ khoá đổi
  }, [q]);
  // Trang đang xem không còn dòng nào (vừa xử lý hết) thì về trang cuối còn dữ liệu
  const lastPage = server ? Math.max(1, Math.ceil(server.total / server.pageSize)) : 1;
  const beyond = !!server && server.page > lastPage;
  useEffect(() => {
    if (beyond) go({ trang: lastPage > 1 ? String(lastPage) : null }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo trang và tổng số
  }, [beyond, lastPage]);

  const rows = useMemo<Row[]>(() => Children.toArray(children).filter(isValidElement).map((r, i) => {
    const row = r as Row["row"];
    const cells = Children.toArray(row.props.children).filter(isValidElement) as Row["cells"];
    return { key: String(row.key ?? i), row, cells, search: searchText(row) };
  }), [children]);
  const vi = useVi();
  const found = useMemo(() => {
    const m = server ? rows : matchRows(rows, q);
    if (server || !localSort) return m;
    const val = new Map(m.map((r) => [r, sortValue(searchText(r.cells[localSort.col]?.props.children), vi)]));
    return [...m].sort((a, b) => compareCells(val.get(a)!, val.get(b)!, localSort.dir));
  }, [rows, q, server, localSort, vi]);
  // Vừa thêm một dòng: mở trang chứa nó để thấy ngay
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    const before = known.current;
    known.current = new Set(rows.map((r) => r.key));
    if (server || !before || rows.length !== before.size + 1) return;
    const at = found.findIndex((r) => !before.has(r.key));
    if (at >= 0) setLocalPage(Math.floor(at / PAGE) + 1);
  }, [rows, found, server]);

  const size = server?.pageSize ?? PAGE;
  const total = server?.total ?? found.length;
  const page = server?.page ?? Math.min(localPage, Math.max(1, Math.ceil(total / size)));
  const shown = server ? found : found.slice((page - 1) * size, page * size);
  const from = (page - 1) * size;
  const filtering = q.trim() !== "" || filters.some((f) => f.value !== f.initial);
  const reset = () => {
    setQ("");
    setLocalPage(1);
    if (server || filters.some((f) => f.value !== f.initial)) go({ q: null, ...Object.fromEntries(filters.map((f) => [f.name, null])) });
  };

  const sorted = (c: Col, i: number): "ascending" | "descending" | undefined => {
    if (!server) return localSort?.col === i ? (localSort.dir === 1 ? "ascending" : "descending") : undefined;
    const [key, dir] = (server.sort ?? "").split(":");
    return c.sortKey && key === c.sortKey ? (dir === "desc" ? "descending" : "ascending") : undefined;
  };
  const canSort = (c: Col) => !!c.label && (server ? !!c.sortKey : c.sort !== false && c.phone !== "actions");
  // Bấm lần lượt: tăng → giảm → thứ tự ban đầu
  const sortBy = (c: Col, i: number) => {
    const now = sorted(c, i);
    if (server) go({ sap: now === "descending" ? null : `${c.sortKey}:${now ? "desc" : "asc"}` });
    else setLocalSort(now === "descending" ? null : { col: i, dir: now ? -1 : 1 });
  };

  const none = !shown.length;
  const body = none ? (
    <div className="danh-sach-trong">
      {filtering
        ? <EmptyState headingLevel={2} title={`Không có ${noun} nào khớp bộ lọc`} description="Đổi từ khoá hoặc các ô lọc phía trên để xem các dòng khác." actions={<Button label="Bỏ lọc" variant="secondary" onClick={reset} />} />
        : <EmptyState headingLevel={2} title={`Chưa có ${noun} nào`} actions={empty} />}
    </div>
  ) : (
    <>
      <div className="bang-cuon max-sm:hidden">
        <table className="bang bang-soc">
          <thead>
            <tr>
              <th scope="col" className="stt">STT</th>
              {cols.map((c, i) => {
                const s = sorted(c, i);
                const Icon = s === "ascending" ? ArrowUp : s === "descending" ? ArrowDown : ArrowUpDown;
                return (
                  <th key={i} scope="col" aria-sort={canSort(c) ? s ?? "none" : undefined}>
                    {canSort(c) ? <button type="button" onClick={() => sortBy(c, i)}>{c.label}<Icon size={13} aria-hidden className={s ? undefined : "opacity-45"} /></button> : c.label || <span className="sr-only">Thao tác</span>}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => cloneElement(r.row, { key: r.key }, <td key="stt" className="stt">{from + i + 1}</td>, ...r.cells))}
          </tbody>
        </table>
      </div>
      <ul className="dong-nhom sm:hidden">{shown.map((r) => <PhoneRow key={r.key} cells={r.cells} cols={cols} className={(r.row.props as { className?: string }).className} />)}</ul>
    </>
  );

  return (
    <section className={cn("danh-sach", variant === "page" && "danh-sach-trang")} aria-label={label} aria-busy={pending || undefined}>
      {rows.length || filtering ? (
        <div className="danh-sach-loc">
          <div className="o-tim"><TextInput label={label} isLabelHidden placeholder={label} value={q} onChange={(v) => { setQ(v); setLocalPage(1); }} hasClear startIcon={Search} type="search" /></div>
          {filters.length || filtering ? (
            <div className="danh-sach-loc-o">
              {filters.map((f) => (
                <Selector key={f.name} label={f.label} isLabelHidden options={f.options} value={f.value} hasSearch={f.options.length > 8} searchPlaceholder="Tìm…" emptySearchText="Không có kết quả"
                  onChange={(v) => go({ [f.name]: String(v ?? "") })} />
              ))}
              {filtering ? <Button label="Bỏ lọc" variant="ghost" icon={<X size={16} aria-hidden />} onClick={reset} /> : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {body}
      {none ? null : (
        <footer className="danh-sach-chan">
          <span>Đang xem {from + 1} đến {from + shown.length} trong {total.toLocaleString("vi-VN")} {noun}</span>
          {total > size ? <Pagination label={`Phân trang ${noun}`} page={page} totalItems={total} pageSize={size} onChange={(p) => (server ? go({ trang: p > 1 ? String(p) : null }) : setLocalPage(p))} /> : null}
        </footer>
      )}
      <p aria-live="polite" className="sr-only">{q.trim() ? `${total} ${noun} khớp` : ""}</p>
    </section>
  );
}

function PhoneRow({ cells, cols, className }: { cells: Row["cells"]; cols: Col[]; className?: string }) {
  const at = (role: Col["phone"]) => cells.flatMap((c, i) => ((cols[i]?.phone ?? (i === 0 ? "title" : "sub")) === role && !(cols[i]?.skipEmpty && searchText(c.props.children).trim() === "—") ? [<span key={i} className={role === "sub" || role === "note" ? "dong-phu-o" : undefined}>{role === "note" ? `${cols[i].label}: ` : null}{c.props.children}</span>] : []));
  const [sub, value, status, actions] = [[...at("sub"), ...at("note")], at("value"), at("status"), at("actions")];
  return (
    <li className={cn("dong", className)}>
      <div className="dong-chu"><div className="dong-ten">{at("title")}</div>{sub.length ? <div className="dong-phu">{sub}</div> : null}</div>
      {value.length || status.length ? <div className="dong-cuoi">{value}{status}</div> : null}
      {actions.length ? <div className="dong-nut">{actions}</div> : null}
    </li>
  );
}
