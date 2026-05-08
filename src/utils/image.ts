const BASE = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image";

export function makeCoverUrl(prompt: string, imageSize: "portrait_4_3" | "portrait_16_9" | "square" | "square_hd" | "landscape_4_3" | "landscape_16_9" = "portrait_4_3") {
  const encoded = encodeURIComponent(prompt);
  return `${BASE}?prompt=${encoded}&image_size=${imageSize}`;
}

