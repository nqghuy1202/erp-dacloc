import { redirect } from "next/navigation";

/** Địa chỉ cũ của trang Danh mục: nay mỗi danh mục một trang trong Khai báo (ADR 0002). */
export default function CatalogPage(): never { redirect("/khai-bao"); }
