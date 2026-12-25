import { db } from "@/lib/db/client";
import { fmtDate } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { employeesActive, farmsInScope, usersWithFarms } from "@/server/queries-admin";
import { Badge, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { ROLE_LABEL } from "@/components/status";
import { isQuickLoginEnabled } from "@/server/settings";
import { ActiveToggle, EmployeeSheet, FarmsSheet, NewUserSheet, QuickLoginSwitch } from "./forms";
import { createUserAction, setActiveAction, setEmployeeAction, setFarmsAction, setQuickLoginAction } from "./actions";

export const metadata = { title: "Người dùng & quyền" };
export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const actor = await requireActor(["admin"]);
  const { locale, t } = await getT();
  const [users, farms, quickLogin, staff] = await Promise.all([usersWithFarms(db), farmsInScope(db, actor), isQuickLoginEnabled(db), employeesActive(db)]);
  const linked = new Set(users.map((u) => u.employeeId));
  const free = staff.filter((e) => !linked.has(e.id));
  const farmList = farms.map((f) => ({ id: f.id, name: f.name, code: f.code }));
  const farmCode = new Map(farms.map((f) => [f.id, f.code]));
  const roles = Object.entries(ROLE_LABEL) as [string, string][];
  const add = <NewUserSheet action={createUserAction} farms={farmList} roles={roles} employees={free} />;

  return (
    <>
      <PageHeader title="Người dùng & quyền" meta={`${users.length} người · ${users.filter((u) => !u.active).length} đã khoá`} actions={add}>
        <div className="max-w-2xl">
          <QuickLoginSwitch action={setQuickLoginAction} enabled={quickLogin} label={t("quickLogin.label")} description={t("quickLogin.desc")} errorText={t("quickLogin.error")} />
        </div>
      </PageHeader>
      <SearchTable search="Tìm mã NV, họ tên, vai trò" noun="người dùng" empty={add}
        cols={[{ label: "Mã NV", phone: "sub" }, { label: "Họ tên", phone: "title" }, { label: "Vai trò" }, { label: "Nhân viên", phone: "note" }, { label: "Trại", phone: "note" }, { label: "Tạo ngày", phone: "hide" }, { label: "Trạng thái", phone: "status" }, { label: "", phone: "actions" }]}>
        {users.map((u) => {
          const all = u.role === "director" || u.role === "admin";
          return (
            <tr key={u.id}>
              <td className="font-medium">{u.empCode}</td>
              <td className="max-w-48 truncate" title={u.name}>{u.name}</td>
              <td>{ROLE_LABEL[u.role] ?? u.role}</td>
              <td><EmployeeSheet action={setEmployeeAction} userId={u.id} name={u.name} selected={u.employeeId} employees={u.employeeId && u.employeeName ? [{ id: u.employeeId, code: u.employeeCode ?? "", name: u.employeeName }, ...free] : free} /></td>
              <td className="max-w-56 truncate" title={u.farmIds.map((id) => farmCode.get(id)).join(", ")}>
                {all ? "Mọi trại" : u.farmIds.length ? u.farmIds.map((id) => farmCode.get(id) ?? id).join(", ") : <span className="text-fg-2">Chưa gán</span>}
              </td>
              <td>{fmtDate(locale, u.createdAt)}</td>
              <td>{u.active ? <Badge tone="ok">Hoạt động</Badge> : <Badge tone="neu">Đã khoá</Badge>}</td>
              <td>
                <div className="flex justify-end gap-2">
                  {!all ? <FarmsSheet action={setFarmsAction} userId={u.id} name={u.name} farms={farmList} selected={u.farmIds} /> : null}
                  {u.id !== actor.id ? <ActiveToggle action={setActiveAction} userId={u.id} active={u.active} name={u.name} /> : null}
                </div>
              </td>
            </tr>
          );
        })}
      </SearchTable>
    </>
  );
}
