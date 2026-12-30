import {
  decodeDispatchHash,
  encodeDispatchHash,
  normalizeDispatchPayload,
  type DispatchEmblem,
  type DispatchPayload,
  type DispatchSeal,
} from '../core/card-codec.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { renderDispatchEmblemSvg, renderWaxSealSvg } from '../scenes/wax-seal.ts';

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0]!;
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i]!;
      }
    }
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a crisp 1600x1120 (2x high-DPI) museum-grade archival PNG broadsheet
 * directly in the browser using Canvas 2D (zero server round-trip).
 */
export function renderBroadsheetPngDataUrl(payload: DispatchPayload): string {
  const W = 1600;
  const H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  // Archival parchment background
  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, W, H);

  // Subtle paper vignette
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 960);
  vignette.addColorStop(0, 'rgba(255,255,255,0)');
  vignette.addColorStop(1, 'rgba(182,164,132,0.22)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // Double registration borders
  ctx.strokeStyle = '#16181d';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.strokeStyle = 'rgba(22,24,29,0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, W - 136, H - 136);

  // Top folio bar
  ctx.fillStyle = '#52555f';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('OBSERVATORY DISPATCH · NO. MMXXVII', 112, 134);
  ctx.textAlign = 'right';
  ctx.fillText(payload.city.toUpperCase(), W - 112, 134);

  ctx.strokeStyle = 'rgba(22,24,29,0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(112, 160);
  ctx.lineTo(W - 112, 160);
  ctx.stroke();

  // Drawn geometric emblem (center top)
  const cx = W / 2;
  const cy = 266;
  ctx.save();
  ctx.strokeStyle = '#16181d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  if (payload.emblem === 'armillary') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 22, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#b83b2a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (payload.emblem === 'compass') {
    ctx.fillStyle = '#b83b2a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 58);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#16181d';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 58);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
  } else {
    // Sirius meridian star
    ctx.strokeStyle = '#b83b2a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 72);
    ctx.lineTo(cx, cy + 72);
    ctx.stroke();
    ctx.fillStyle = '#16181d';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? 54 : 16;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#b83b2a';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Salutation
  ctx.fillStyle = '#16181d';
  ctx.textAlign = 'left';
  ctx.font = '600 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`To ${payload.recipient},`, 132, 412);

  // Wrapped editorial message
  ctx.font = '400 34px "Newsreader", Georgia, serif';
  const lines = wrapCanvasText(ctx, payload.message, W - 264).slice(0, 7);
  let y = 492;
  for (const line of lines) {
    ctx.fillText(line, 132, y);
    y += 52;
  }

  // Bottom signature rule
  ctx.strokeStyle = 'rgba(22,24,29,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(112, H - 270);
  ctx.lineTo(W - 112, H - 270);
  ctx.stroke();

  ctx.fillStyle = '#52555f';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText('DISPATCHED BY', 132, H - 216);

  ctx.fillStyle = '#16181d';
  ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(payload.sender, 132, H - 160);

  ctx.fillStyle = '#52555f';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText('JANUARY 1, 2027 · 00:00 · THE MERIDIAN OF 2027', 132, H - 118);

  // Vermilion Wax Seal Medallion (bottom right)
  const sx = W - 220;
  const sy = H - 172;
  const sealGrad = ctx.createRadialGradient(sx - 20, sy - 20, 10, sx, sy, 82);
  sealGrad.addColorStop(0, '#df5a47');
  sealGrad.addColorStop(0.6, '#b83b2a');
  sealGrad.addColorStop(1, '#761f14');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(sx, sy, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,245,220,0.48)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy, 58, 0, Math.PI * 2);
  ctx.stroke();

  const sealText =
    payload.seal === 'zero-hour' ? '00:00' : payload.seal === 'terra38' ? 'TERRA 38' : 'MMXXVII';
  ctx.fillStyle = '#fff5dc';
  ctx.textAlign = 'center';
  ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(sealText, sx, sy + 8);
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('JAN · 01 · 2027', sx, sy + 34);

  return canvas.toDataURL('image/png');
}

export function initDispatchStudioFeature(audio: ObservatoryAudioEngine): void {
  const form = document.getElementById('dispatch-form') as HTMLFormElement | null;
  const recipientIn = document.getElementById('input-recipient') as HTMLInputElement | null;
  const senderIn = document.getElementById('input-sender') as HTMLInputElement | null;
  const cityIn = document.getElementById('input-city') as HTMLInputElement | null;
  const messageIn = document.getElementById('input-message') as HTMLTextAreaElement | null;
  const emblemGroup = document.getElementById('emblem-select-group');
  const sealGroup = document.getElementById('seal-select-group');
  const exportBtn = document.getElementById('export-png-btn');
  const feedbackEl = document.getElementById('dispatch-feedback');
  const sharedBanner = document.getElementById('shared-card-banner');
  const composeOwnBtn = document.getElementById('compose-own-btn');

  const previewRecipient = document.getElementById('preview-recipient');
  const previewSender = document.getElementById('preview-sender');
  const previewCity = document.getElementById('preview-city');
  const previewMessage = document.getElementById('preview-message');
  const emblemMount = document.getElementById('dispatch-emblem-mount');
  const sealMount = document.getElementById('wax-seal-mount');

  if (!form || !recipientIn || !senderIn || !cityIn || !messageIn) {
    return;
  }

  let currentEmblem: DispatchEmblem = 'sirius';
  let currentSeal: DispatchSeal = 'mmxxvii';

  const readPayload = (): DispatchPayload =>
    normalizeDispatchPayload({
      recipient: recipientIn.value,
      sender: senderIn.value,
      city: cityIn.value,
      message: messageIn.value,
      emblem: currentEmblem,
      seal: currentSeal,
    });

  const renderPreview = (animateSeal = false): void => {
    const payload = readPayload();
    // Strictly textContent for every user-supplied string (zero XSS surface).
    if (previewRecipient) previewRecipient.textContent = payload.recipient;
    if (previewSender) previewSender.textContent = payload.sender;
    if (previewCity) previewCity.textContent = payload.city;
    if (previewMessage) previewMessage.textContent = payload.message;
    if (emblemMount) emblemMount.innerHTML = renderDispatchEmblemSvg(payload.emblem);
    if (sealMount) {
      sealMount.innerHTML = renderWaxSealSvg(payload.seal);
      if (animateSeal) {
        sealMount.classList.remove('seal-impressed');
        void sealMount.offsetWidth;
        sealMount.classList.add('seal-impressed');
      }
    }
  };

  const applyPayloadToForm = (payload: DispatchPayload): void => {
    recipientIn.value = payload.recipient;
    senderIn.value = payload.sender;
    cityIn.value = payload.city;
    messageIn.value = payload.message;
    currentEmblem = payload.emblem;
    currentSeal = payload.seal;

    emblemGroup?.querySelectorAll<HTMLButtonElement>('[data-emblem]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.emblem === currentEmblem);
    });
    sealGroup?.querySelectorAll<HTMLButtonElement>('[data-seal]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.seal === currentSeal);
    });
    renderPreview(true);
  };

  [recipientIn, senderIn, cityIn, messageIn].forEach((input) => {
    input.addEventListener('input', () => renderPreview(false));
  });

  emblemGroup?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-emblem]');
    const emblem = btn?.dataset.emblem as DispatchEmblem | undefined;
    if (!emblem) return;
    currentEmblem = emblem;
    emblemGroup
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('is-active', b === btn));
    renderPreview(false);
  });

  sealGroup?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-seal]');
    const seal = btn?.dataset.seal as DispatchSeal | undefined;
    if (!seal) return;
    currentSeal = seal;
    sealGroup.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderPreview(true);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = readPayload();
    renderPreview(true);
    audio.strikeBronzeBell(196.0);

    const hash = encodeDispatchHash(payload);
    window.history.replaceState(null, '', hash);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      if (feedbackEl) {
        feedbackEl.textContent =
          'Seal impressed — shareable #card= dispatch link copied to clipboard.';
      }
    } catch {
      if (feedbackEl) {
        feedbackEl.textContent = 'Seal impressed — URL updated in your address bar for sharing.';
      }
    }
  });

  exportBtn?.addEventListener('click', () => {
    const payload = readPayload();
    const dataUrl = renderBroadsheetPngDataUrl(payload);
    if (!dataUrl) {
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'the-meridian-2027-dispatch.png';
    a.click();
    if (feedbackEl) {
      feedbackEl.textContent = 'Exported 1600x1120 archival PNG broadsheet.';
    }
  });

  composeOwnBtn?.addEventListener('click', () => {
    if (sharedBanner) sharedBanner.hidden = true;
    window.history.replaceState(null, '', window.location.pathname);
    recipientIn.focus();
  });

  // Restore incoming shared #card= dispatch link if present
  const decoded = decodeDispatchHash(window.location.hash);
  if (decoded) {
    applyPayloadToForm(decoded);
    if (sharedBanner) {
      sharedBanner.hidden = false;
    }
    window.setTimeout(() => {
      document.getElementById('act-dispatch')?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  } else {
    renderPreview(false);
  }
}
