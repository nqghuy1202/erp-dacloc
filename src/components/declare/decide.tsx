"use client";
import { ActionForm, Sheet, Submit } from "@/components/ui/client";
import { Field, Textarea } from "@/components/ui/fields";
import { decideAction } from "@/app/(office)/khai-bao/actions";

export function DecideButtons({ kind, id, title, canReturn = true }: { kind: "declaration" | "plan" | "count"; id: number; title: string; canReturn?: boolean }) {
  const ids = <><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /></>;
  return (
    <>
      {canReturn ? (
        <Sheet title={`Trả lại ${title}`} variant="secondary" trigger={<>Trả lại<span className="sr-only">{` ${title}`}</span></>}>
          {(close) => (
            <ActionForm action={decideAction} onDone={close} className="flex flex-col gap-4">
              {ids}<input type="hidden" name="decision" value="return" />
              <Field label="Lý do trả lại"><Textarea name="reason" rows={3} required maxLength={300} /></Field>
              <Submit variant="danger">Trả lại</Submit>
            </ActionForm>
          )}
        </Sheet>
      ) : null}
      <ActionForm action={decideAction}>{ids}<Submit>Duyệt<span className="sr-only">{` ${title}`}</span></Submit></ActionForm>
    </>
  );
}
