import { redirect } from "next/navigation";
import { GOOGLE_LOGIN } from "@/lib/site";
import type { Metadata } from "next";
import LoginFrame from "../LoginFrame";
import ForgotForm from "./ForgotForm";

export const metadata: Metadata = { title: "비밀번호 찾기", robots: { index: false, follow: false } };

export default function ForgotPage() {
  // Google 로그인만 쓸 때는 비밀번호 화면이 필요 없어요
  if (GOOGLE_LOGIN) redirect("/login");
  return (
    <LoginFrame title="비밀번호 찾기" note="비밀번호는 저장된 값을 볼 수 없어서 새로 정해요. 가입한 이메일로 링크를 보내드릴게요.">
      <ForgotForm />
    </LoginFrame>
  );
}
