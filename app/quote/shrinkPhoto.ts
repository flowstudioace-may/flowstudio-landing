import { PHOTO_BYTES } from "@/lib/photos";

const MAX_WIDTH = 1600;
/** 긴 상세페이지 캡처도 글씨가 보이게, 세로 길이 대신 전체 넓이로 제한해요 */
const MAX_PIXELS = 6_000_000;

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));

/**
 * 고객 브라우저에서 사진을 줄여요. 원본은 서버로 가지 않아요.
 * 새로 그려서 저장하기 때문에 촬영 위치 같은 숨은 정보도 빠져요.
 * 읽을 수 없는 파일이면 null.
 */
export async function shrinkPhoto(file: Blob): Promise<Blob | null> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  try {
    const { width: w, height: h } = bitmap;
    let scale = Math.min(1, MAX_WIDTH / w, Math.sqrt(MAX_PIXELS / (w * h)));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    for (let i = 0; i < 6; i++, scale *= 0.75) {
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      ctx.fillStyle = "#fff"; // JPG에는 투명이 없어서 흰 바탕을 깔아요
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.75, 0.65]) {
        const blob = await toJpeg(canvas, quality);
        if (blob && blob.type === "image/jpeg" && blob.size <= PHOTO_BYTES) return blob;
      }
    }
    return null;
  } finally {
    bitmap.close();
  }
}
