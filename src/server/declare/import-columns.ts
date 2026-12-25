/** Cột CSV của ba phép nhập có mẫu riêng; các danh sách `importable` lấy cột từ ô nhập của chính nó. */
export const TANK_COLS = [{ name: "farmCode", required: true }, { name: "code", required: true }, { name: "unitKind" }, { name: "volumeM3" }, { name: "areaM2" }, { name: "depthM" }, { name: "system" }, { name: "address" }, { name: "nameOnCert" }];
export const MATERIAL_COLS = [{ name: "code", required: true }, { name: "name", required: true }, { name: "unit", required: true }, { name: "group" }, { name: "minStock" }];
export const OPENING_COLS = [{ name: "warehouseCode", required: true }, { name: "materialCode", required: true }, { name: "qty", required: true }, { name: "unitCost" }, { name: "supplierLot" }, { name: "expiry" }];
