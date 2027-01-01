import { PDFDocument, PageSizes, PDFName, PDFOperator, PDFOperatorNames, PDFHexString, endMarkedContent } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import "regenerator-runtime/runtime";

// Browser canvas shapes Tamil runs using the same bundled face as the preview.
// Keep a single raster surface in memory while serializing successive A4 pages.
export async function petitionPdf(text: string) {
  await document.fonts.load('400 23px "Noto Sans Tamil"', "மனு");
  await document.fonts.ready;
  const pdf = await PDFDocument.create();
  pdf.registerFontkit({create(bytes) {
    const face=fontkit.create(bytes);
    const layout=face.layout.bind(face);
    // Selection follows source Unicode order. Tamil shaping and positioning
    // are already present on the visible canvas layer.
    face.layout=(value,...options)=>({...layout(value,...options),glyphs:face.glyphsForString(value)});
    return face;
  }});
  const fonts = await Promise.all(["latin","tamil"].map(async name => {
    const response = await fetch("/pdf-fonts/"+name+".woff");
    if (!response.ok) throw Error("Font unavailable");
    return pdf.embedFont(await response.arrayBuffer(), {subset:true});
  }));
  const rows: {value:string; baseline:number}[] = [];
  const canvas = document.createElement("canvas");
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext("2d");
  if (!ctx || !text.trim()) throw Error("Document unavailable");
  const margin = 142, maxWidth = canvas.width - 2 * margin;
  let y = margin;
  function clear() {
    ctx!.fillStyle = "white";
    ctx!.fillRect(0, 0, canvas.width, canvas.height);
    ctx!.fillStyle = "#171717";
    ctx!.font = '24px "Noto Sans Tamil", Georgia, serif';
    y = margin;
  }
  async function flush() {
    const pixels = await new Promise<Blob>((resolve,reject) => canvas.toBlob(
      blob => blob?.size ? resolve(blob) : reject(Error("Page capture failed")), "image/png"));
    const image = await pdf.embedPng(await pixels.arrayBuffer());
    const page = pdf.addPage(PageSizes.A4);
    page.drawImage(image, { x:0, y:0, width:page.getWidth(), height:page.getHeight() });
    for (const row of rows) {
      const properties=pdf.context.obj({ActualText:PDFHexString.fromText(row.value)});
      page.pushOperators(PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence,[PDFName.of("Span"),properties.toString()]));
      let x=margin/2;
      for(const run of row.value.match(/[\u0b80-\u0bff]+|[^\u0b80-\u0bff]+/gu)||[]){
        const font=fonts[Number(/[\u0b80-\u0bff]/u.test(run))];
        page.drawText(run,{font,size:12,x,y:page.getHeight()-row.baseline/2,opacity:0});
        x+=ctx!.measureText(run).width/2;
      }
      page.pushOperators(endMarkedContent());
    }
    rows.length=0;
    clear();
  }
  async function line(value: string) {
    if (y > canvas.height - margin) await flush();
    if (value) {
      rows.push({value,baseline:y});
      ctx!.fillText(value, margin, y);
    }
    y += value ? 37 : 15;
  }
  clear();
  const segments = new Intl.Segmenter(undefined, {granularity:"grapheme"});
  for (const paragraph of text.split(/\r?\n/)) {
    ctx.font=(/^(Subject|பொருள்)/u.test(paragraph)?"bold ":"")+'24px "Noto Sans Tamil", Georgia, serif';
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
