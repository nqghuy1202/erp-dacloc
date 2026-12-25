"use client";
import { useCallback, useRef } from "react";
import { ArrowLeftRight, ListPlus, PackageCheck } from "lucide-react";
import { ActionForm, Sheet, Submit, ConfirmSubmit } from "@/components/ui/client";
import { Field, Input, Select } from "@/components/ui/fields";
import { addTaskAction, completeStepAction, harvestAction, moveLotAction } from "./actions";

/** onDone ổn định: ActionForm chạy lại effect khi onDone đổi tham chiếu → tránh toast lặp */
function useStable(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback(() => ref.current(), []);
}

function CloseOnDone({ close, children, action }: { close: () => void; children: React.ReactNode; action: typeof addTaskAction }) {
  const done = useStable(close);
  return <ActionForm action={action} onDone={done} className="flex flex-col gap-4">{children}</ActionForm>;
}

export function AddTaskSheet({ lotId, today }: { lotId: number; today: string }) {
  return (
    <Sheet title="Thêm việc" variant="secondary" trigger={<><ListPlus size={16} aria-hidden />Thêm việc</>}>
      {(close) => (
        <CloseOnDone close={close} action={addTaskAction}>
          <input type="hidden" name="lotId" value={lotId} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ngày"><Input type="date" name="day" defaultValue={today} min={today} required /></Field>
            <Field label="Giờ"><Input type="time" name="slot" required /></Field>
          </div>
          <Field label="Việc"><Input name="title" required maxLength={120} autoComplete="off" /></Field>
          <Submit className="w-full">Thêm việc</Submit>
        </CloseOnDone>
      )}
    </Sheet>
  );
}

export function MoveSheet({ lotId, lotCode, tankCode, tanks }: { lotId: number; lotCode: string; tankCode: string; tanks: { id: number; code: string }[] }) {
  return (
    <Sheet title={`Chuyển bể ${lotCode}`} variant="secondary" trigger={<><ArrowLeftRight size={16} aria-hidden />Chuyển bể</>}>
      {(close) => (
        <ActionForm action={moveLotAction} onDone={close} resetOnSuccess={false} className="flex flex-col gap-4">
          <input type="hidden" name="lotId" value={lotId} />
          <Field label="Chuyển sang bể" hint={`Bể ${tankCode} sẽ chuyển sang Chờ vệ sinh. Không chuyển được sang khu có mức an toàn cao hơn`}>
            <Select name="toTankId" required defaultValue="">
              <option value="">{tanks.length ? "Chọn bể trống" : "Trại không còn bể trống"}</option>
              {tanks.map((t) => <option key={t.id} value={t.id}>{t.code}</option>)}
            </Select>
          </Field>
          <Submit disabled={!tanks.length}>Chuyển bể</Submit>
        </ActionForm>
      )}
    </Sheet>
  );
}

export function StepDone({ lotId, code, name, evidence }: { lotId: number; code: string; name: string; evidence: string }) {
  const ids = <><input type="hidden" name="lotId" value={lotId} /><input type="hidden" name="stepCode" value={code} /></>;
  const done = <>Hoàn tất<span className="sr-only">{` ${name}`}</span></>;
  if (evidence !== "document") return <ActionForm action={completeStepAction}>{ids}<Submit variant="secondary">{done}</Submit></ActionForm>;
  return (
    <Sheet title={`Hoàn tất ${name}`} variant="secondary" trigger={done}>
      {(close) => (
        <ActionForm action={completeStepAction} onDone={close} className="flex flex-col gap-4">
          {ids}
          <Field label="Số biên bản hoặc chứng từ"><Input name="evidence" required maxLength={200} autoComplete="off" /></Field>
          <Submit>Hoàn tất</Submit>
        </ActionForm>
      )}
    </Sheet>
  );
}

export function HarvestSheet({ lotId, lotCode, tankCode, estimated, summary }: { lotId: number; lotCode: string; tankCode: string; estimated: number; summary: string }) {
  return (
    <Sheet title={`Thu hoạch ${lotCode}`} trigger={<><PackageCheck size={16} aria-hidden />Thu hoạch</>}>
      {() => (
        <ActionForm action={harvestAction} className="flex flex-col gap-4" resetOnSuccess={false}>
          <input type="hidden" name="lotId" value={lotId} />
          <p className="num text-[13px] text-fg-2">{summary}</p>
          <Field label="Số đếm thực (con)" hint={`Bể ${tankCode} chuyển sang Chờ vệ sinh`}>
            <Input type="number" name="countedQty" inputMode="numeric" min={1} step={1} defaultValue={estimated} required className="num text-right" />
          </Field>
          <ConfirmSubmit className="w-full" title={`Thu hoạch ${lotCode}`} actionLabel="Thu hoạch"
            description={`Đóng lô ${lotCode}, ghi số đếm thực, bể ${tankCode} chuyển sang Chờ vệ sinh, tạo lô thành phẩm có mã QR. Không hoàn tác được.`}>Thu hoạch</ConfirmSubmit>
        </ActionForm>
      )}
    </Sheet>
  );
}
