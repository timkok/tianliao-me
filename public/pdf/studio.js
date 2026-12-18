"use strict";
// PDF.js and its parser are preloaded as local modules, without a viewer or scripting sandbox.
const Studio = (() => {
  const pages = (spec, count) => {
    if (!spec?.trim()) return Array.from({ length: count }, (_, i) => i);
    const out = new Set();
    for (const part of spec.split(/[,，]/)) {
      const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      const start = Number(match?.[1]),
        end = Number(match?.[2] ?? start);
      if (!start || start > end || end > count) throw Error("range");
      for (let i = start; i <= end; i++) out.add(i - 1);
    }
    return [...out];
  };
  // STORE: PDF and image streams are already compressed. ASCII names only.
  async function zip(files, check) {
    const parts = [],
      directory = [];
    let offset = 0,
      length = 0;
    for (const [name, blob] of files) {
      check();
      const data = new Uint8Array(await blob.arrayBuffer());
      let crc = -1;
      for (const byte of data) {
        crc ^= byte;
        for (let j = 0; j < 8; j++)
          crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      function record(central) {
        const b = new Uint8Array((central ? 46 : 30) + name.length),
          v = new DataView(b.buffer);
        v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
        const k = central ? 2 : 0;
        if (central) {
          b[4] = 20;
          v.setUint32(42, offset, true);
        }
        b[k + 4] = 20;
        b[k + 12] = 33;
        v.setUint32(k + 14, ~crc, true);
        for (const i of [18, 22]) v.setUint32(k + i, data.length, true);
        b[k + 26] = name.length;
        b.set(new TextEncoder().encode(name), b.length - name.length);
        return b;
      }
      const header = record(false),
        entry = record(true);
      directory.push(entry);
      length += entry.length;
      parts.push(header, blob);
      offset += header.length + blob.size;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    for (const i of [8, 10]) end.setUint16(i, files.length, true);
    end.setUint32(12, length, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...directory, end], { type: "application/zip" });
  }
  async function raster(doc, item, dpi) {
    const page = await doc.getPage(item.index + 1);
    const rotation = page.rotate + item.turns * 90;
    const base = page.getViewport({ scale: 1, rotation });
    const scale = dpi ? dpi / 72 : 158 / Math.max(base.width, base.height);
    const viewport = page.getViewport({ scale, rotation });
    const canvas = document.createElement("canvas");
    const w = Math.ceil(viewport.width),
      h = Math.ceil(viewport.height);
    if (!(w * h > 0 && w * h <= 16000000 && Math.max(w, h) <= 8192))
      throw Error("memory");
    canvas.width = w;
    canvas.height = h;
    try {
      await page.render({
        canvas,
        canvasContext: canvas.getContext("2d"),
        viewport,
        background: "white",
      }).promise;
      return { canvas, width: base.width, height: base.height };
    } finally {
      page.cleanup();
    }
  }
  async function inspect(file, check) {
    const task = pdfjsLib.getDocument({
      data: await file.arrayBuffer(),
      disableFontFace: true,
      isEvalSupported: false,
      useWasm: false,
      useWorkerFetch: false,
      maxImageSize: 24000000,
      stopAtErrors: true,
    });
    try {
      const doc = await task.promise,
        order = [];
      for (let index = 0; index < doc.numPages; index++) {
        check(index + 1, doc.numPages);
        const item = { index, turns: 0 };
        item.thumb = (await raster(doc, item, 0)).canvas;
        order.push(item);
      }
      return order;
    } finally {
      await task.destroy();
    }
  }
  async function exportFiles(entries, mode, opts, check) {
    const { PDFDocument, degrees } = PDFLib;
    const files = [],
      output = await PDFDocument.create();
    let bytes = 0,
      total = 0,
      done = 0;
    function save(name, blob) {
      bytes += blob.size;
      if (bytes > 96 * 1048576) throw Error("memory");
      files.push([name, blob]);
    }
    const jobs = entries
      .filter((e) => !e.error)
      .map((e) => {
        const order =
          e.order ||
          e.doc.getPageIndices().map((index) => ({ index, turns: 0 }));
        const selection = pages(e.range, order.length).map((i) => order[i]);
        total += selection.length;
        return { e, selection };
      });
    if (!total || total > 400) throw Error("range");
    const compress = mode === "compress",
      image = mode === "export",
      split = mode === "split" && opts.chunk > 0;
    for (const { e, selection } of jobs) {
      if (image || compress) {
        const task = pdfjsLib.getDocument({
          data: await e.file.arrayBuffer(),
          disableFontFace: true,
          isEvalSupported: false,
          useWasm: false,
          useWorkerFetch: false,
          maxImageSize: 24000000,
          stopAtErrors: true,
        });
        try {
          const doc = await task.promise;
          for (const item of selection) {
            check(++done, total);
            const { canvas, width, height } = await raster(
              doc,
              item,
              compress ? opts.quality : opts.dpi,
            );
            const jpg = compress || opts.format === "jpg";
            const blob = await new Promise((resolve) =>
              canvas.toBlob(
                resolve,
                jpg ? "image/jpeg" : "image/png",
                compress
                  ? { 72: 0.52, 110: 0.72, 150: 0.86 }[opts.quality]
                  : 0.94,
              ),
            );
            canvas.width = canvas.height = 1;
            if (!blob) throw Error();
            if (image)
              save(
                "page-" + String(done).padStart(3, "0") + "." + opts.format,
                blob,
              );
            else {
              bytes += blob.size;
              if (bytes > 64 * 1048576) throw Error("memory");
              const pic = await output.embedJpg(await blob.arrayBuffer());
              output.addPage([width, height]).drawImage(pic, { width, height });
            }
          }
        } finally {
          await task.destroy();
        }
      } else {
        const step = split ? opts.chunk : selection.length;
        for (let i = 0; i < selection.length; i += step) {
          const target = split ? await PDFDocument.create() : output;
          const group = selection.slice(i, i + step);
          check(done + 1, total);
          const copies = await target.copyPages(
            e.doc,
            group.map((p) => p.index),
          );
          copies.forEach((p, j) => {
            p.setRotation(
              degrees((p.getRotation().angle + group[j].turns * 90) % 360),
            );
            target.addPage(p);
            done++;
          });
          if (split)
            save(
              "part-" + String(files.length + 1).padStart(3, "0") + ".pdf",
              new Blob([await target.save()], { type: "application/pdf" }),
            );
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    }
    check(total, total);
    if (split || image)
      return {
        pages: total,
        blob:
          split || files.length > 1
            ? await zip(files, () => check(total, total))
            : files[0][1],
      };
    return {
      pages: total,
      blob: new Blob([await output.save()], { type: "application/pdf" }),
    };
  }
  return { pages, inspect, exportFiles, zip };
})();
