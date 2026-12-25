"use client";
import { useActionState, useEffect, useState } from "react";
import { LockKeyhole, UserRound } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Banner } from "@astryxdesign/core/Banner";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/Layout";
import { login } from "../actions";

type Labels = { empCode: string; password: string; showPassword: string; submit: string };

// Cả hai ô đều bắt buộc nên không hiện nhãn "Bắt buộc" (isRequired) cho đỡ rối; `required` + `id` native đi qua rest props tới <input>
// để trình duyệt vẫn chặn ô trống và e2e vẫn chọn được #empCode/#password (cùng cách ui/fields.tsx).
const native = (id: string) => ({ required: true, id }) as Record<string, unknown>;

export function LoginForm({ labels }: { labels: Labels }) {
  const [state, action, pending] = useActionState(login, {});
  const [empCode, setEmpCode] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  // Sai thông tin: giữ mã nhân viên, xoá mật khẩu để gõ lại (state.at đổi mỗi lần server trả lỗi, kể cả cùng nội dung).
  useEffect(() => { if (state.error) setPassword(""); }, [state.error, state.at]);
  return (
    <form action={action}>
      <VStack gap={5}>
        {state.error ? <Banner status="error" title={state.error} collapsible={false} /> : null}
        <VStack gap={4}>
          <TextInput label={labels.empCode} htmlName="empCode" value={empCode} onChange={setEmpCode} width="100%"
            startIcon={UserRound} autoComplete="username" autoCapitalize="none" hasAutoCorrect={false} hasSpellCheck={false}
            enterKeyHint="next" {...native("empCode")} />
          <TextInput label={labels.password} htmlName="password" type={reveal ? "text" : "password"} value={password} onChange={setPassword} width="100%"
            startIcon={LockKeyhole} autoComplete="current-password" enterKeyHint="go" {...native("password")} />
          <CheckboxInput label={labels.showPassword} value={reveal} onChange={setReveal} />
        </VStack>
        <Button type="submit" variant="primary" width="100%" label={labels.submit} isLoading={pending} />
      </VStack>
    </form>
  );
}
