// Reads the text of a picture or a file, all on the phone: nothing is uploaded. The heavy parts (reading pictures, PDF,
// Word/Excel) are loaded only when they are needed; pictures and PDF need the internet the first time.
// Table rows come out as one line with tabs between the cells.

export type Progress = (text: string) => void;
export type ReadResult = { text: string; ocr: boolean };

/** A problem to show to the user as it is. */
export class ImportError extends Error {}

export async function readFile(file: File, onProgress: Progress): Promise<ReadResult> {
  const name = file.name.toLowerCase();
  if (file.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/.test(name))
    return { text: await readPictures([await pictureOf(file)], onProgress), ocr: true };
  if (/\.pdf$/.test(name) || file.type === "application/pdf") return readPdf(file, onProgress);
  if (/\.docx$/.test(name)) return { text: await readDocx(file), ocr: false };
  if (/\.xlsx$/.test(name)) return { text: await readXlsx(file), ocr: false };
  if (/\.(txt|csv|tsv|md)$/.test(name) || file.type.startsWith("text/")) {
    const text = decode(new Uint8Array(await file.arrayBuffer()));
    return { text: /\.csv$/.test(name) ? csvToTabs(text) : text, ocr: false };
  }
  if (/\.(doc|xls)$/.test(name))
    throw new ImportError("זה קובץ בפורמט ישן. פותחים אותו ב-Word או ב-Excel, שומרים בתור docx או xlsx, ומנסים שוב.");
  throw new ImportError("את סוג הקובץ הזה אני לא יודע לקרוא. אפשר Word, Excel, PDF, טקסט או תמונה.");
}

// ---------- text ----------
/** UTF-8, UTF-16, or the old Hebrew encoding that Excel on Windows still writes. */
function decode(b: Uint8Array): string {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return new TextDecoder("windows-1255").decode(b);
  }
}

function csvToTabs(text: string): string {
  let out = "", quoted = false;
  for (const c of text) {
    if (c === '"') quoted = !quoted;
    else out += c === "," && !quoted ? "\t" : c;
  }
  return out;
}

// ---------- Word and Excel (zip files with XML inside) ----------
async function unzip(file: File): Promise<(path: string) => Document | null> {
  const { unzipSync, strFromU8 } = await import("fflate");
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => /\.xml$/.test(f.name) && f.originalSize < 30_000_000,
    });
  } catch {
    throw new ImportError("לא הצלחתי לפתוח את הקובץ. אולי הוא פגום או נעול בסיסמה.");
  }
  return (path) => (files[path] ? new DOMParser().parseFromString(strFromU8(files[path]), "application/xml") : null);
}

const tags = (el: Document | Element, name: string) => [...el.getElementsByTagNameNS("*", name)];

/** The text of a Word paragraph, with its tabs and line breaks. */
const paragraph = (p: Element) =>
  [...p.getElementsByTagNameNS("*", "*")]
    .map((n) => (n.localName === "t" ? n.textContent : n.localName === "tab" && n.parentElement?.localName === "r" ? "\t" : n.localName === "br" ? "\n" : ""))
    .join("");

async function readDocx(file: File): Promise<string> {
  const doc = (await unzip(file))("word/document.xml");
  const body = doc && tags(doc, "body")[0];
  if (!body) throw new ImportError("לא מצאתי טקסט בקובץ.");
  const lines: string[] = [];
  const walk = (el: Element) => {
    for (const child of el.children) {
      if (child.localName === "p") lines.push(paragraph(child));
      else if (child.localName === "tbl")
        for (const row of tags(child, "tr"))
          lines.push([...row.children].filter((c) => c.localName === "tc")
            .map((c) => tags(c, "p").map(paragraph).join(" ").trim()).join("\t"));
      else walk(child);
    }
  };
  walk(body);
  return lines.join("\n");
}

async function readXlsx(file: File): Promise<string> {
  const get = await unzip(file);
  // without the phonetic hints (rPh) some files keep next to the text
  const textOf = (el: Element) => tags(el, "t").filter((t) => t.parentElement?.localName !== "rPh").map((t) => t.textContent).join("");
  const shared = get("xl/sharedStrings.xml");
  const strings = shared ? tags(shared, "si").map(textOf) : [];
  const lines: string[] = [];
  for (let n = 1; n <= 50; n++) {
    const sheet = get(`xl/worksheets/sheet${n}.xml`);
    if (!sheet) break;
    for (const row of tags(sheet, "row"))
      lines.push(tags(row, "c").map((c) => {
        const type = c.getAttribute("t");
        if (type === "inlineStr") return textOf(c);
        const v = tags(c, "v")[0]?.textContent ?? "";
        return type === "s" ? strings[Number(v)] ?? "" : v;
      }).map((v) => v.replace(/\s+/g, " ").trim()).join("\t"));
  }
  if (!lines.length) throw new ImportError("לא מצאתי טקסט בקובץ.");
  return lines.join("\n");
}

// ---------- PDF ----------
const MAX_PAGES = 10;

async function readPdf(file: File, onProgress: Progress): Promise<ReadResult> {
  onProgress("⏳ פותח את הקובץ...");
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]).catch(() => { throw new ImportError(NEEDS_NET); });
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const pdf = await task.promise.catch(() => { throw new ImportError("לא הצלחתי לפתוח את הקובץ. אולי הוא פגום או נעול בסיסמה."); });
    const lines: string[] = [];
    const scans: HTMLCanvasElement[] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGES); n++) {
      const page = await pdf.getPage(n);
      const items = (await page.getTextContent()).items.flatMap((i) => ("str" in i && i.str.trim()
        ? [{ s: i.str, x: i.transform[4] as number, y: i.transform[5] as number, w: i.width, h: i.height || 10 }] : []));
      if (!items.length) { // a scanned page: a picture
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: 2000 / Math.max(base.width, base.height) });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        scans.push(canvas);
        continue;
      }
      // pieces at the same height are one line; a wide gap between them is a new column
      const rows: (typeof items)[] = [];
      for (const it of items.sort((a, b) => b.y - a.y)) {
        const row = rows[rows.length - 1];
        if (row && Math.abs(row[0].y - it.y) < it.h * 0.5) row.push(it);
        else rows.push([it]);
      }
      for (const row of rows) lines.push(joinRow(row));
    }
    const ocr = scans.length > 0;
    if (ocr) lines.push(await readPictures(scans, onProgress));
    return { text: lines.join("\n"), ocr };
  } finally {
    void task.destroy();
  }
}

type Piece = { s: string; x: number; w: number; h: number };
function joinRow(row: Piece[]): string {
  const cells: Piece[][] = [];
  for (const it of row.sort((a, b) => a.x - b.x)) {
    const cell = cells[cells.length - 1], last = cell?.[cell.length - 1];
    if (last && it.x - (last.x + last.w) < it.h) cell.push(it);
    else cells.push([it]);
  }
  // Hebrew pieces are read from right to left
  return cells.map((c) => {
    const he = c.every((p) => !/[A-Za-z]/.test(p.s));
    let out = "", prev: Piece | undefined;
    for (const p of he ? [...c].reverse() : c) {
      const gap = !prev ? 0 : he ? prev.x - (p.x + p.w) : p.x - (prev.x + prev.w);
      out += (prev && gap > p.h * 0.15 ? " " : "") + p.s;
      prev = p;
    }
    return out;
  }).join("\t");
}

// ---------- pictures ----------
const NEEDS_NET = "כדי לקרוא תמונה או PDF בפעם הראשונה צריך אינטרנט. מתחברים ומנסים שוב.";
const MAX_SIDE = 2200;

/** The picture upright, in gray, and not too big for the phone. */
async function pictureOf(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new ImportError("לא הצלחתי לפתוח את התמונה. אפשר לצלם מסך שלה ולנסות שוב."); });
    const long = Math.max(img.naturalWidth, img.naturalHeight);
    const scale = long > MAX_SIDE ? MAX_SIDE / long : long < 1000 ? 2 : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale); canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function readPictures(pictures: HTMLCanvasElement[], onProgress: Progress): Promise<string> {
  onProgress("⏳ מכין את קריאת התמונה (בפעם הראשונה זה לוקח קצת זמן)...");
  let page = 0;
  let worker;
  try {
    const { createWorker, PSM } = await import("tesseract.js");
    // our own copies of its files (vite.config.ts puts them in ocr/), so no other site is involved
    const base = new URL("ocr", document.baseURI).href;
    worker = await createWorker(["eng", "heb"], 1, {
      workerPath: `${base}/worker.min.js`, corePath: base, langPath: base, workerBlobURL: false,
      logger: (m) => {
        if (m.status === "recognizing text")
          onProgress(`⏳ קורא את התמונה${pictures.length > 1 ? ` ${page}/${pictures.length}` : ""}... ${Math.round(m.progress * 100)}%`);
      },
    });
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN, preserve_interword_spaces: "1" });
  } catch {
    void worker?.terminate();
    throw new ImportError(NEEDS_NET);
  }
  try {
    const out: string[] = [];
    for (const p of pictures) { page++; out.push((await worker.recognize(p)).data.text); }
    return out.join("\n");
  } finally {
    void worker.terminate();
  }
}
