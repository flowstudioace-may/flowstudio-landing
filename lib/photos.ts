// 레퍼런스 파일(사진, PDF) 규칙. 화면과 서버가 같이 써요. DB 규칙은 supabase/migrations/0003, 0004

export type PhotoKind = "jpg" | "pdf";

/** 한 견적에 올릴 수 있는 파일 수. 사진과 PDF를 합쳐서 세요 (DB도 5개까지만 받아요) */
export const PHOTO_MAX = 5;
/** 줄인 뒤 한 장의 최대 크기. 서버가 한 번에 받는 크기(1MB)보다 조금 작아요 */
export const PHOTO_BYTES = 900_000;
/** [가정] PDF 한 개의 최대 크기. 바꾸면 보관함의 file_size_limit 도 함께 바꿔요 */
export const PDF_BYTES = 20 * 1024 * 1024;
export const PHOTO_BUCKET = "quote-photos";

/** 보관함 안의 위치. DB의 path와 같은 모양이어야 해요 */
export const photoPath = (quoteId: string, position: number, kind: PhotoKind) =>
  `${quoteId.toLowerCase()}/${position}.${kind}`;

/** "사진 2장, PDF 1개" */
export function countFiles(files: { kind: PhotoKind }[]) {
  const pdf = files.filter((f) => f.kind === "pdf").length;
  const jpg = files.length - pdf;
  return [jpg > 0 && `사진 ${jpg}장`, pdf > 0 && `PDF ${pdf}개`].filter(Boolean).join(", ");
}
