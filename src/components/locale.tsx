"use client";
import { createContext, useContext } from "react";

/** Ngôn ngữ đang chọn cho các điều khiển dùng chung (ô nhập, hộp thoại). KHÔNG import Astryx (dùng chung với hiện trường). */
export const LocaleCtx = createContext<"vi" | "en">("vi");
export const useVi = () => useContext(LocaleCtx) !== "en";
