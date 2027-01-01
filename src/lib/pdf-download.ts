import { PDFDocument, PageSizes } from "pdf-lib";

// Browser canvas shapes Tamil runs using the same bundled face as the preview.
// Keep a single raster surface in memory while serializing successive A4 pages.
export async function petitionPdf(text: string) {
  await document.fonts.load('400 23px "Noto Sans Tamil"', "மனு");
  await document.fonts.ready;
  const pdf = await PDFDocument.create();
  const canvas = document.createElement("canvas");
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext("2d");
  if (!ctx || !text.trim()) throw Error("Document unavailable");
  const margin = 106, maxWidth = canvas.width - 2 * margin;
  let y = margin;
  function clear() {
    ctx!.fillStyle = "white";
    ctx!.fillRect(0, 0, canvas.width, canvas.height);
    ctx!.fillStyle = "#171717";
    ctx!.font = '23px "Noto Sans Tamil", Georgia, serif';
    y = margin;
  }
  async function flush() {
    const pixels = await new Promise<Blob>((resolve,reject) => canvas.toBlob(
      blob => blob?.size ? resolve(blob) : reject(Error("Page capture failed")), "image/png"));
    const image = await pdf.embedPng(await pixels.arrayBuffer());
    const page = pdf.addPage(PageSizes.A4);
    page.drawImage(image, { x:0, y:0, width:page.getWidth(), height:page.getHeight() });
    clear();
  }
  async function line(value: string) {
    if (y > canvas.height - margin) await flush();
    if (value) ctx!.fillText(value, margin, y);
    y += value ? 37 : 15;
  }
  clear();
  const segments = new Intl.Segmenter(undefined, {granularity:"grapheme"});
  for (const paragraph of text.split(/\r?\n/)) {
    let buffer = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = buffer ? buffer + " " + word : word;
      if (ctx.measureText(candidate).width <= maxWidth) { buffer = candidate; continue; }
      if (buffer) await line(buffer);
      buffer = "";
      for (const {segment} of segments.segment(word)) {
        if (buffer && ctx.measureText(buffer+segment).width > maxWidth) { await line(buffer); buffer = ""; }
        buffer += segment;
      }
    }
    await line(buffer);
  }
  await flush();
  const bytes = await pdf.save();
  if (new TextDecoder().decode(bytes.slice(0,5)) !== "%PDF-" || !(await PDFDocument.load(bytes)).getPageCount()) throw Error("Invalid PDF");
  return new Blob([new Uint8Array(bytes)], {type:"application/pdf"});
}
