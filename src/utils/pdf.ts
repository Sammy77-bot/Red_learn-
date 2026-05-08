import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pageTexts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (pageText) pageTexts.push(pageText);
  }

  return pageTexts.join("\n\n--- 第X页 ---\n\n");
}

export async function extractPdfChunks(file: File, chunkSize = 1000): Promise<string[]> {
  const fullText = await extractPdfText(file);
  const chunks: string[] = [];
  let start = 0;

  while (start < fullText.length) {
    const chunk = fullText.slice(start, start + chunkSize);
    const end = Math.min(start + chunkSize, fullText.length);
    const boundary = fullText.lastIndexOf("。", end);

    if (boundary > start + chunkSize * 0.5) {
      chunks.push(fullText.slice(start, boundary + 1));
      start = boundary + 1;
    } else {
      chunks.push(chunk);
      start = end;
    }
  }

  return chunks;
}
