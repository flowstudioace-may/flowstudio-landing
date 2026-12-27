import type { Metadata } from "next";
import LoginFrame from "../LoginFrame";
import FindIdForm from "./FindIdForm";

export const metadata: Metadata = { title: "아이디 찾기", robots: { index: false, follow: false } };

export default function FindIdPage() {
  return (
    <LoginFrame title="아이디 찾기" note="아이디는 가입할 때 쓴 이메일이에요. 내 견적 주소와 디자이너 이름을 적으면 이메일 일부를 보여드려요.">
      <FindIdForm />
    </LoginFrame>
  );
}
