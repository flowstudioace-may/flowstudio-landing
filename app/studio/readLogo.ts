import { LOGO_MAX } from "@/lib/studio";

export const LOGO_TYPES = "image/png,image/jpeg,image/webp,image/svg+xml";
export const LOGO_ERROR = "이 그림은 쓸 수 없어요. PNG, JPG, SVG 로고를 골라 주세요.";

/** 로고를 가로 480, 세로 240 안으로 줄여서 글자로 바꿔요. 투명한 배경은 그대로예요 */
export async function readLogo(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) return null;
    for (const width of [480, 320, 200]) {
      const scale = Math.min(width / img.naturalWidth, width / 2 / img.naturalHeight, 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/png");
      if (data.length <= LOGO_MAX) return data;
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
