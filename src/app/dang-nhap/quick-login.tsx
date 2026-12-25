"use client";
import { useActionState, useRef, useState } from "react";
import { Search, Zap } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { initials } from "@/components/shell/initials";
import { useErrorToast } from "@/components/ui/form";
import { filterAccounts, groupByDepartment, type QuickAccount } from "@/lib/field/accounts";
import { quickLogin } from "../actions";

export type { QuickAccount };
type Labels = { open: string; title: string; hint: string; empty: string; other: string; signingIn: string; search: string; noMatch: string };

/** Nút phụ + hộp thoại đăng nhập nhanh. Mỗi hàng gửi form (userId) tới `quickLogin`; thành công thì server chuyển trang, lỗi báo ở góc trên bên phải và hộp thoại không đóng. */
export function QuickLogin({ accounts, labels }: { accounts: QuickAccount[]; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(quickLogin, {});
  const [picked, setPicked] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const shown = filterAccounts(accounts, q);
  const toggle = (o: boolean) => { if (!pending) { setOpen(o); setQ(""); } };
  const form = useRef<HTMLFormElement>(null);
  useErrorToast(state, form);
  const idField = useRef<HTMLInputElement>(null);
  const pick = (id: number) => {
    if (pending || !idField.current) return;
    idField.current.value = String(id);
    setPicked(id);
    form.current?.requestSubmit();
  };
  return (
    <>
      <Button variant="secondary" width="100%" icon={<Zap size={18} aria-hidden />} label={labels.open} onClick={() => toggle(true)} />
      <Dialog isOpen={open} onOpenChange={toggle} width={520} maxHeight="85dvh" purpose="info">
        <Layout
          header={<DialogHeader title={labels.title} subtitle={labels.hint} onOpenChange={toggle} />}
          content={
            <LayoutContent>
              <form ref={form} action={action} onSubmit={(e) => { if (!idField.current?.value) e.preventDefault(); }} className="dn-tk">
                <input ref={idField} type="hidden" name="userId" />
                {accounts.length ? <TextInput type="search" label={labels.search} isLabelHidden placeholder={labels.search} value={q} onChange={setQ} startIcon={Search} hasClear width="100%" size="lg" autoComplete="off" /> : null}
                <div className="dn-tk-ds">
                  {shown.length === 0 ? <Text color="secondary">{accounts.length ? labels.noMatch : labels.empty}</Text> : groupByDepartment(shown).map((g, i) => (
                    <List key={`${g.department}|${i}`} header={g.department || (accounts.some((a) => a.department) ? labels.other : undefined)} density="balanced">
                      {g.items.map((a) => (
                        <ListItem key={a.id} itemKey={a.id} label={a.name} description={a.position}
                          startContent={<span className="dn-chu" aria-hidden>{initials(a.name)}</span>}
                          isDisabled={pending && picked !== a.id}
                          endContent={pending && picked === a.id ? <Spinner size="sm" aria-label={labels.signingIn} /> : <span className="dn-ma">{a.empCode}</span>}
                          onClick={() => pick(a.id)} />
                      ))}
                    </List>
                  ))}
                </div>
              </form>
            </LayoutContent>
          }
        />
      </Dialog>
    </>
  );
}
