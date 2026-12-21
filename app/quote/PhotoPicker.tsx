"use client";

import { useRef, useState } from "react";
import { PDF_BYTES, PHOTO_MAX, type PhotoKind } from "@/lib/photos";
import { shrinkPhoto } from "./shrinkPhoto";

export type Photo = { id: string; kind: PhotoKind; name: string; blob: Blob; url: string };

const looksPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

/** 이름만 PDF인 파일을 걸러요. PDF는 맨 앞쪽에 %PDF- 라고 적혀 있어요 */
async function readPdf(file: File): Promise<Blob | null> {
  const head = await file.slice(0, 1024).text().catch(() => "");
  return head.includes("%PDF-") ? file.slice(0, file.size, "application/pdf") : null;
}

/** 레퍼런스 사진과 PDF 고르기. 사진은 바로 용량을 줄이고, 견적을 저장할 때 함께 올려요 */
export default function PhotoPicker({ photos, onChange }: { photos: Photo[]; onChange: (photos: Photo[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const add = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    setMessage("");
    const room = PHOTO_MAX - photos.length;
    const added: Photo[] = [];
    let failed = 0;
    let tooBig = 0;
    // 한 장씩 줄여요. 휴대폰에서 한꺼번에 하면 메모리가 모자랄 수 있어요
    for (const file of files.slice(0, room)) {
      const pdf = looksPdf(file);
      if (pdf && file.size > PDF_BYTES) {
        tooBig++;
        continue;
      }
      const blob = pdf ? await readPdf(file) : await shrinkPhoto(file);
      if (blob) added.push({ id: crypto.randomUUID(), kind: pdf ? "pdf" : "jpg", name: file.name, blob, url: URL.createObjectURL(blob) });
      else failed++;
    }
    onChange([...photos, ...added]);
    setMessage(
      [
        failed > 0 && `${failed}개는 읽을 수 없는 파일이에요. JPG, PNG, PDF로 올려 주세요.`,
        tooBig > 0 && `PDF는 한 개에 ${PDF_BYTES / 1024 / 1024}MB까지 올릴 수 있어요. 더 크면 링크로 붙여 주세요.`,
        files.length > room && `사진과 PDF를 합쳐 ${PHOTO_MAX}개까지 올릴 수 있어요.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
    setBusy(false);
  };

  const remove = (photo: Photo) => {
    URL.revokeObjectURL(photo.url);
    setMessage("");
    onChange(photos.filter((p) => p !== photo));
  };

  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {photos.map((p, i) => (
          <li key={p.id} className="relative">
            {p.kind === "pdf" ? (
              <div title={p.name} className="flex size-20 flex-col justify-end gap-1 rounded-xl bg-raised p-2">
                <span className="text-sm font-bold">PDF</span>
                <span className="truncate text-xs text-soft">{p.name}</span>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element -- 아직 올리지 않은 브라우저 안의 사진 */
              <img src={p.url} alt={`레퍼런스 사진 ${i + 1}`} className="size-20 rounded-xl object-cover" />
            )}
            <button
              type="button"
              onClick={() => remove(p)}
              disabled={busy}
              aria-label={`${p.kind === "pdf" ? p.name : `사진 ${i + 1}`} 빼기`}
              className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-foreground text-lg leading-none text-background"
            >
              ×
            </button>
          </li>
        ))}
        {photos.length < PHOTO_MAX && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="grid size-20 place-items-center rounded-xl bg-raised text-sm font-medium hover:brightness-125 disabled:opacity-60"
            >
              {busy ? "여는 중…" : <span>사진·PDF<br />추가</span>}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ""; // 같은 사진을 다시 골라도 반응하게
          void add(files);
        }}
      />
      {message && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
