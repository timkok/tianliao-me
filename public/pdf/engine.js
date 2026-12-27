'use strict';

// Units are PDF points. The preview scales the same rectangle used for export.
const PdfEngine = (() => {
  const mm = 72 / 25.4;
  function layout(item, settings) {
    const { width, height, turns } = item;
    const [w, h] = turns % 2 ? [height, width] : [width, height];
    const gap = settings.margin * mm;
    let paper = [210 * mm, 297 * mm];
    if (settings.size === 'letter') paper = [612, 792];
    if (settings.size === 'photo') {
      // Use natural image size at 96 dpi, within the PDF page dimension limit.
      const unit = Math.min(72 / 96, (14400 - 2 * gap) / Math.max(w, h));
      paper = [w * unit + 2 * gap, h * unit + 2 * gap];
    }
    const horizontal = settings.orientation === 'auto' ? w > h : settings.orientation === 'landscape';
    const short = Math.min(...paper), long = Math.max(...paper);
    const [pw, ph] = horizontal ? [long, short] : [short, long];
    const scale = Math.min((pw - 2 * gap) / w, (ph - 2 * gap) / h);
    const iw = w * scale, ih = h * scale;
    return { pw, ph, iw, ih, x: (pw - iw) / 2, y: (ph - ih) / 2 };
  }

  function canvas(width, height, limit) {
    const c = document.createElement('canvas');
    const ratio = Math.min(1, limit / Math.max(width, height));
    c.width = Math.max(1, Math.round(width * ratio));
    c.height = Math.max(1, Math.round(height * ratio));
    return c;
  }

  function white(c) {
    const ctx = c.getContext('2d', { alpha: false });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  }

  function rotated(ctx, source, turns, x, y, w, h) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(turns * Math.PI / 2);
    if (turns % 2) [w, h] = [h, w];
    ctx.drawImage(source, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  async function decode(file) {
    if (!/^(image\/(jpeg|png|webp|heic|heif))?$/i.test(file.type) ||
        (!file.type && !/\.(jpe?g|png|webp|hei[cf])$/i.test(file.name))) {
      throw new Error('Unknown image');
    }
    // Let the browser apply the camera EXIF transform once, including mirrored photos.
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      if (e instanceof TypeError) return createImageBitmap(file);
      throw e;
    }
  }

  async function photoInfo(file) {
    const bitmap = await decode(file);
    try {
      const { width, height } = bitmap;
      const thumb = canvas(width, height, 480);
      white(thumb).drawImage(bitmap, 0, 0, thumb.width, thumb.height);
      return { file, width, height, thumb, turns: 0 };
    } finally {
      bitmap.close();
    }
  }

  function preview(item, settings) {
    const { pw, ph, iw, ih, x, y } = layout(item, settings);
    const page = canvas(pw * 10, ph * 10, 500);
    const ctx = white(page);
    ctx.scale(page.width / pw, page.height / ph);
    rotated(ctx, item.thumb, item.turns, x, y, iw, ih);
    return page;
  }

  const toBlob = (c, type, quality) => new Promise((resolve, reject) => {
    c.toBlob(b => b ? resolve(b) : reject(new Error('Canvas export failed')), type, quality);
  });

  async function addPhoto(doc, item, settings) {
    const { pw, ph, iw, ih, x, y } = layout(item, settings);
    const bitmap = await decode(item.file);
    const odd = item.turns % 2;
    const c = canvas(odd ? item.height : item.width, odd ? item.width : item.height, settings.limit);
    try {
      rotated(white(c), bitmap, item.turns, 0, 0, c.width, c.height);
    } finally {
      bitmap.close();
    }
    const jpg = await toBlob(c, 'image/jpeg', { 4000: .94, 2200: .87, 1400: .74 }[settings.limit]);
    c.width = c.height = 1;
    const picture = await doc.embedJpg(await jpg.arrayBuffer());
    doc.addPage([pw, ph]).drawImage(picture, { x, y, width: iw, height: ih });
  }

  async function pdfInfo(file) {
    try {
      const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
      const pages = doc.getPageCount();
      if (!pages) return { file, error: '没有可合并的页面' };
      return { file, doc, pages };
    } catch (e) {
      const locked = e instanceof PDFLib.EncryptedPDFError || /encrypted/i.test(e.message);
      return { file, error: locked ? '设了密码，无法合并' : '无法读取这份 PDF，已跳过' };
    }
  }

  async function generate(items, settings, progress) {
    const output = await PDFLib.PDFDocument.create();
    const valid = items.filter(i => !i.error);
    for (const [index, item] of valid.entries()) {
      progress(index + 1, valid.length);
      try {
        if (item.doc) {
          const pages = await output.copyPages(item.doc, item.doc.getPageIndices());
          for (const p of pages) output.addPage(p);
        } else {
          await addPhoto(output, item, settings);
        }
      } catch {
        item.error = item.doc ? '无法合并这份 PDF，已跳过' : '图片处理失败，已跳过';
      }
    }
    const pages = output.getPageCount();
    if (!pages) return null;
    const blob = new Blob([await output.save()], { type: 'application/pdf' });
    return { pages, blob };
  }

  // Draw two original scenes at different aspect ratios, entirely in memory.
  async function sampleFiles() {
    const files = [];
    for (const portrait of [false, true]) {
      const c = canvas(portrait ? 900 : 1500, portrait ? 1350 : 1000, 1500);
      const ctx = white(c);
      ctx.scale(c.width / 600, c.height / 600);
      const sky = ctx.createLinearGradient(0, 0, 0, 365);
      sky.addColorStop(0, portrait ? '#7cadf4' : '#b9dfed');
      sky.addColorStop(1, portrait ? '#fbe6c7' : '#fdf1c5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 600, 600);
      const shape = (d, color) => { ctx.fillStyle = color; ctx.fill(new Path2D(d)); };
      const circle = (x, y, r, color) => {
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * c.width / c.height, 0, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      if (portrait) {
        circle(160, 193, 95, '#fff2c2');
        shape('M0 295 Q70 246 137 280T290 281L600 260V390H0Z', '#839cc8');
        shape('M0 323H600V600H0Z', '#4087b0');
        shape('M0 400Q312 380 600 393V600H0Z', '#246595');
        shape('M270 405 313 350 440 321 600 307V600H298L379 519 176 495Z', '#173e64');
        shape('M308 354 430 297 600 290V320L395 340Z', '#398d87');
        shape('M360 322 383 147H448L470 308Z', '#fff8e9');
        shape('M373 215H456L462 256H368Z M362 158V146H470V158Z M358 114 416 84 472 114Z', '#e9654b');
        shape('M379 114H452V146H379Z M408 177H424V195H408Z M403 276H427V317H403Z', '#183d64');
        shape('M387 121H407V141H387Z M417 121H443V141H417Z', '#ffd66d');
        shape('M72 360H183L136 365H72Z M23 445H162L137 450H23Z M44 537H220L164 543H44Z', '#a6d9ef');
      } else {
        circle(424, 217, 66, '#ffb94d');
        shape('M0 180Q54 120 196 275T425 318L600 202V407H0Z', '#94cfc1');
        shape('M0 244Q93 236 199 334Q250 353 392 297T600 238V440H0Z', '#469e98');
        shape('M0 358H600V600H0Z', '#63c5bf');
        shape('M0 275Q92 303 149 377T246 411L0 418Z M600 318Q541 337 466 390L600 395Z', '#226873');
        shape('M0 453Q165 431 314 487T600 475V600H0Z', '#2a8998');
        shape('M398 301V425H341Z', '#fffbea');
        shape('M405 328 446 425H405Z', '#fa9b43');
        shape('M329 435H454L438 454H347Z', '#163e63');
        shape('M40 506H284L220 512H40Z M199 444H283L240 449H199Z M338 481H500L444 488H338Z', '#c5f1db');
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#284b68';
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M140 97q14-4 21 13 4-18 19-23M186 116q9-5 18 9 5-14 17-15'));
      const blob = await toBlob(c, 'image/png');
      const names = document.documentElement.lang.startsWith('en')
        ? ['Lakeside sailboat.png', 'Coastal lighthouse.png']
        : ['湖上帆船.png', '海岸灯塔.png'];
      files.push(new File([blob], names[Number(portrait)], { type: blob.type }));
      c.width = c.height = 1;
    }
    return files;
  }
  return { layout, photoInfo, preview, pdfInfo, sampleFiles, generate };
})();
