"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/Layout";
import { useErrorToast, useInvalidToast } from "@/components/ui/form";
import { login } from "../actions";

type Labels = { empCode: string; password: string; showPassword: string; submit: string };

// Cả hai ô đều bắt buộc nên không hiện nhãn "Bắt buộc" (isRequired) cho đỡ rối; `required` + `id` native đi qua rest props tới <input>
// để trình duyệt vẫn chặn ô trống và e2e vẫn chọn được #empCode/#password (cùng cách ui/fields.tsx).
const native = (id: string) => ({ required: true, id }) as Record<string, unknown>;

export function LoginForm({ labels }: { labels: Labels }) {
  const [state, action, pending] = useActionState(login, {});
  const form = useRef<HTMLFormElement>(null);
  useErrorToast(state, form);
  const { onInvalid } = useInvalidToast(form);
  const [empCode, setEmpCode] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  // Sai thông tin: giữ mã nhân viên, xoá mật khẩu để gõ lại (state.at đổi mỗi lần server trả lỗi, kể cả cùng nội dung).
  useEffect(() => { if (state.error) setPassword(""); }, [state.error, state.at]);
  const Eyes = reveal ? EyeOff : Eye;
  return (
    <form ref={form} action={action} onInvalidCapture={onInvalid}>
      <VStack gap={5}>
        <VStack gap={4}>
          <TextInput label={labels.empCode} htmlName="empCode" value={empCode} onChange={setEmpCode} width="100%"
            autoComplete="username" autoCapitalize="none" hasAutoCorrect={false} hasSpellCheck={false}
            enterKeyHint="next" {...native("empCode")} />
          <div className="dn-mk">
            <TextInput label={labels.password} htmlName="password" type={reveal ? "text" : "password"} value={password} onChange={setPassword} width="100%"
              autoComplete="current-password" enterKeyHint="go" {...native("password")} />
            <button type="button" className="dn-mat" aria-pressed={reveal} aria-label={labels.showPassword} onClick={() => setReveal((r) => !r)}><Eyes size={20} aria-hidden /></button>
          </div>
        </VStack>
        <Button type="submit" variant="primary" width="100%" label={labels.submit} isLoading={pending} />
      </VStack>
    </form>
  );
}
