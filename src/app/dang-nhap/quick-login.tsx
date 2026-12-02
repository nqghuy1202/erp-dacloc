"use client";
import { useActionState, useRef, useState } from "react";
import { Zap } from "lucide-react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent, VStack } from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Text } from "@astryxdesign/core/Text";
import { quickLogin } from "../actions";

export type QuickAccount = { id: number; empCode: string; name: string; position: string; department: string };
type Labels = { open: string; title: string; hint: string; empty: string; other: string; signingIn: string };

/** Nhóm các hàng LIỀN NHAU cùng phòng ban (server đã xếp thứ tự nhóm); phòng ban trống = nhóm "Khác". */
function groupByDepartment(accounts: QuickAccount[]) {
  const groups: { department: string; items: QuickAccount[] }[] = [];
  for (const a of accounts) {
    const last = groups[groups.length - 1];
    if (last && last.department === a.department) last.items.push(a);
    else groups.push({ department: a.department, items: [a] });
  }
  return groups;
}

/** Nút phụ + hộp thoại đăng nhập nhanh. Mỗi hàng gửi form (userId) tới `quickLogin`; thành công thì server chuyển trang, lỗi hiện trong hộp thoại và hộp thoại không đóng. */
export function QuickLogin({ accounts, labels }: { accounts: QuickAccount[]; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(quickLogin, {});
  const [picked, setPicked] = useState<number | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const idField = useRef<HTMLInputElement>(null);
  const pick = (id: number) => {
    if (pending || !idField.current) return;
    idField.current.value = String(id);
    setPicked(id);
    form.current?.requestSubmit();
  };
  return (
    <>
      <Button variant="secondary" size="lg" width="100%" className="min-h-12" icon={<Zap size={18} aria-hidden />} label={labels.open} onClick={() => setOpen(true)} />
      <Dialog isOpen={open} onOpenChange={(o) => { if (!pending) setOpen(o); }} width={480} maxHeight="85dvh" purpose="info">
        <Layout
          header={<DialogHeader title={labels.title} subtitle={labels.hint} onOpenChange={(o) => { if (!pending) setOpen(o); }} />}
          content={
            <LayoutContent>
              <form ref={form} action={action}>
                <input ref={idField} type="hidden" name="userId" />
                <VStack gap={4} className="pt-2">
                  {state.error ? <Banner status="error" title={state.error} collapsible={false} /> : null}
                  {accounts.length === 0 ? <Text color="secondary">{labels.empty}</Text> : groupByDepartment(accounts).map((g, i) => (
                    <List key={`${g.department}|${i}`} header={g.department || labels.other} edge="outset" density="spacious">
                      {g.items.map((a) => (
                        <ListItem key={a.id} itemKey={a.id} label={a.name} description={`${a.position} · ${a.empCode}`}
                          isDisabled={pending && picked !== a.id}
                          endContent={pending && picked === a.id ? <Spinner size="sm" aria-label={labels.signingIn} /> : undefined}
                          onClick={() => pick(a.id)} />
                      ))}
                    </List>
                  ))}
                </VStack>
              </form>
            </LayoutContent>
          }
        />
      </Dialog>
    </>
  );
}
