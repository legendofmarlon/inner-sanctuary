/**
 * Branded PDF Generator for Inner Sanctuary Wellness Foundation 2027 Event Forms.
 * Uses pdf-lib (pure JS, zero native binaries) and embeds images/nav-emblem-96.png.
 */
const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const EVENT_FORMS = {
  'voices-of-socal-attend': {
    title: 'Voices of SoCal — Guest Interest',
    subtitle: 'March 2027 • Live Talent Show & Community FUN-raiser',
    badge: 'ATTEND',
    theme: 'voices',
    filePrefix: 'voices-of-socal-attend'
  },
  'voices-of-socal-sponsor': {
    title: 'Voices of SoCal — Sponsor Inquiry',
    subtitle: 'March 2027 • Community Partner & Sponsorship Interest',
    badge: 'SPONSOR',
    theme: 'voices',
    filePrefix: 'voices-of-socal-sponsor'
  },
  'voices-of-socal-perform': {
    title: 'Voices of SoCal — Artist Application',
    subtitle: 'March 2027 • Paid Local Performance Consideration',
    badge: 'PERFORMER',
    theme: 'voices',
    filePrefix: 'voices-of-socal-perform'
  },
  'rooted-and-rising-interest': {
    title: 'Rooted & Rising — Interest List',
    subtitle: 'February 2027 • Black History Month Day Retreat',
    badge: 'RETREAT',
    theme: 'rooted',
    filePrefix: 'rooted-and-rising-interest'
  },
  'rooted-and-rising-collaborator': {
    title: 'Rooted & Rising — Collaborator Inquiry',
    subtitle: 'February 2027 • Facilitator, Artist & Community Partner',
    badge: 'COLLABORATOR',
    theme: 'rooted',
    filePrefix: 'rooted-and-rising-collaborator'
  },
  'phoenix-rising-interest': {
    title: 'Phoenix Rising — Future Travel Interest',
    subtitle: 'Exploratory Interest List Only (No Confirmed Dates)',
    badge: 'FUTURE',
    theme: 'phoenix',
    filePrefix: 'phoenix-rising-interest'
  }
};

const FIELD_LABELS = {
  name: 'Full Name',
  email: 'Email Address',
  contact: 'Email / Phone',
  contact_name: 'Contact Name',
  organization: 'Organization / Business',
  guests: 'Number of Guests',
  accessibility: 'Accessibility Needs',
  opt_in: 'Updates Opt-In',
  intention: 'What They Hope to Nurture',
  contribution: 'How They Would Love to Contribute',
  link: 'Website / Social Handle',
  support_type: 'Type of Support',
  proposed_contribution: 'Proposed Contribution',
  recognition: 'Recognition Preferences',
  name_stage_contact: '1. Name, Stage Name & Contact',
  socal_residency: '2. Lives / Creates in SoCal?',
  city_county: 'City & County',
  discipline: '3. Art Form / Discipline',
  act_details: '4. Act, Duration & Technical Needs',
  sample_link: '5. Website / Performance Sample',
  requested_fee: '6. Requested Performance Fee',
  willing_to_share: '7. Willing to Share Event?',
  open_to_spotlight: '8. Open to Live Spotlight / Interview?',
  platforms_accessibility: '9. Preferred Platforms & Accessibility'
};

const THEMES = {
  voices: {
    headerBg: rgb(43 / 255, 22 / 255, 40 / 255),      // #2B1628 Velvet Plum
    headerHex: '#2B1628',
    accent: rgb(212 / 255, 164 / 255, 60 / 255),      // #D4A43C Antique Gold
    accentHex: '#D4A43C',
    badgeBg: rgb(229 / 255, 154 / 255, 94 / 255),     // #E59A5E Warm Amber
    badgeText: rgb(26 / 255, 15 / 255, 24 / 255),
    rowAlt: rgb(244 / 255, 238 / 255, 230 / 255),
    ink: rgb(22 / 255, 36 / 255, 30 / 255),
    muted: rgb(88 / 255, 76 / 255, 86 / 255),
    ivory: rgb(250 / 255, 247 / 255, 239 / 255)
  },
  rooted: {
    headerBg: rgb(17 / 255, 56 / 255, 42 / 255),      // #11382A Deep Forest
    headerHex: '#11382A',
    accent: rgb(212 / 255, 164 / 255, 60 / 255),      // #D4A43C Antique Gold
    accentHex: '#D4A43C',
    badgeBg: rgb(246 / 255, 216 / 255, 132 / 255),    // #F6D884 Gold Bright
    badgeText: rgb(17 / 255, 56 / 255, 42 / 255),
    rowAlt: rgb(237 / 255, 242 / 255, 234 / 255),
    ink: rgb(22 / 255, 36 / 255, 30 / 255),
    muted: rgb(60 / 255, 80 / 255, 70 / 255),
    ivory: rgb(250 / 255, 247 / 255, 239 / 255)
  },
  phoenix: {
    headerBg: rgb(17 / 255, 56 / 255, 42 / 255),      // #11382A
    headerHex: '#11382A',
    accent: rgb(194 / 255, 110 / 255, 82 / 255),      // #C26E52 Terracotta
    accentHex: '#C26E52',
    badgeBg: rgb(243 / 255, 226 / 255, 219 / 255),
    badgeText: rgb(132 / 255, 62 / 255, 40 / 255),
    rowAlt: rgb(245 / 255, 239 / 255, 230 / 255),
    ink: rgb(22 / 255, 36 / 255, 30 / 255),
    muted: rgb(60 / 255, 80 / 255, 70 / 255),
    ivory: rgb(250 / 255, 247 / 255, 239 / 255)
  }
};

function sanitizePdfText(value) {
  return String(value == null ? '' : value)
    .replace(/\r\n/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '|')
    .replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, '');
}

function wrapLines(text, font, size, maxWidth) {
  const safe = sanitizePdfText(text);
  const paragraphs = safe.split('\n');
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines.length ? lines : ['(not provided)'];
}

function loadEmblemBytes() {
  const candidates = [
    path.join(process.cwd(), 'images', 'nav-emblem-96.png'),
    path.join(__dirname, '..', '..', 'images', 'nav-emblem-96.png')
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return fs.readFileSync(p);
    } catch (_) {}
  }
  return null;
}

function formatReadableEntries(data) {
  const skip = new Set(['form-name', 'bot-field', 'honeypot']);
  const entries = [];
  for (const [key, raw] of Object.entries(data || {})) {
    if (skip.has(key)) continue;
    const val = Array.isArray(raw) ? raw.join(', ') : String(raw == null ? '' : raw).trim();
    if (!val) continue;
    const label =
      FIELD_LABELS[key] ||
      key
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    entries.push({ key, label, value: val });
  }
  return entries;
}

function safeFileSlug(str) {
  return String(str || 'submission')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'submission';
}

async function generateEventSubmissionPdf(formName, data, submittedAtIso) {
  const meta = EVENT_FORMS[formName];
  if (!meta) return null;

  const theme = THEMES[meta.theme] || THEMES.rooted;
  const pdfDoc = await PDFDocument.create();
  const fontBody = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const PAGE_W = 612;
  const PAGE_H = 792;
  const MARGIN = 44;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  let emblemImg = null;
  const emblemBytes = loadEmblemBytes();
  if (emblemBytes) {
    try {
      emblemImg = await pdfDoc.embedPng(emblemBytes);
    } catch (_) {
      emblemImg = null;
    }
  }

  const submittedDate = submittedAtIso ? new Date(submittedAtIso) : new Date();
  const formattedDate = Number.isNaN(submittedDate.getTime())
    ? String(submittedAtIso || '')
    : submittedDate.toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }) + ' PT';

  const drawFooter = (page, pageNum) => {
    page.drawRectangle({
      x: 0,
      y: 0,
      width: PAGE_W,
      height: 44,
      color: theme.headerBg
    });
    page.drawRectangle({
      x: 0,
      y: 44,
      width: PAGE_W,
      height: 2,
      color: theme.accent
    });
    page.drawText(
      sanitizePdfText('Inner Sanctuary Wellness Foundation | 501(c)(3) Public Charity | EIN: 39-3757168'),
      {
        x: MARGIN,
        y: 22,
        size: 8,
        font: fontBold,
        color: rgb(246 / 255, 216 / 255, 132 / 255)
      }
    );
    const rightTxt = sanitizePdfText(`hello@innersanctuarywellnessfoundation.org | Page ${pageNum}`);
    const rightW = fontBody.widthOfTextAtSize(rightTxt, 7.5);
    page.drawText(rightTxt, {
      x: PAGE_W - MARGIN - rightW,
      y: 22,
      size: 7.5,
      font: fontBody,
      color: rgb(235 / 255, 232 / 255, 224 / 255)
    });
  };

  let pageNum = 1;
  let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
  // Ivory page canvas
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: theme.ivory });

  // Branded header banner
  const HEADER_H = 128;
  page.drawRectangle({
    x: 0,
    y: PAGE_H - HEADER_H,
    width: PAGE_W,
    height: HEADER_H,
    color: theme.headerBg
  });
  page.drawRectangle({
    x: 0,
    y: PAGE_H - HEADER_H - 4,
    width: PAGE_W,
    height: 4,
    color: theme.accent
  });

  let textX = MARGIN;
  if (emblemImg) {
    const logoSize = 62;
    page.drawImage(emblemImg, {
      x: MARGIN,
      y: PAGE_H - HEADER_H + (HEADER_H - logoSize) / 2,
      width: logoSize,
      height: logoSize
    });
    textX = MARGIN + logoSize + 18;
  }

  // Brand eyebrow + badge
  page.drawText('INNER SANCTUARY WELLNESS FOUNDATION', {
    x: textX,
    y: PAGE_H - 44,
    size: 8.5,
    font: fontBold,
    color: rgb(246 / 255, 216 / 255, 132 / 255)
  });

  const badgeW = fontBold.widthOfTextAtSize(meta.badge, 7.5) + 18;
  page.drawRectangle({
    x: PAGE_W - MARGIN - badgeW,
    y: PAGE_H - 50,
    width: badgeW,
    height: 18,
    color: theme.badgeBg
  });
  page.drawText(meta.badge, {
    x: PAGE_W - MARGIN - badgeW + 9,
    y: PAGE_H - 44,
    size: 7.5,
    font: fontBold,
    color: theme.badgeText
  });

  page.drawText(sanitizePdfText(meta.title), {
    x: textX,
    y: PAGE_H - 72,
    size: 20,
    font: fontSerif,
    color: rgb(1, 0.99, 0.97)
  });

  page.drawText(sanitizePdfText(meta.subtitle), {
    x: textX,
    y: PAGE_H - 92,
    size: 10,
    font: fontBody,
    color: rgb(235 / 255, 228 / 255, 222 / 255)
  });

  page.drawText(sanitizePdfText(`Submitted: ${formattedDate}`), {
    x: textX,
    y: PAGE_H - 110,
    size: 8.5,
    font: fontBody,
    color: rgb(246 / 255, 216 / 255, 132 / 255)
  });

  let y = PAGE_H - HEADER_H - 34;

  // Section intro line
  page.drawText('SUBMISSION DETAILS', {
    x: MARGIN,
    y,
    size: 8.5,
    font: fontBold,
    color: theme.muted
  });
  y -= 10;
  page.drawRectangle({
    x: MARGIN,
    y,
    width: CONTENT_W,
    height: 1,
    color: theme.accent
  });
  y -= 18;

  const entries = formatReadableEntries(data);
  const labelSize = 8.5;
  const valSize = 10.5;
  const lineHeight = 14.5;

  entries.forEach((entry, idx) => {
    const wrapped = wrapLines(entry.value, fontBody, valSize, CONTENT_W - 28);
    const boxH = 24 + wrapped.length * lineHeight + 10;

    if (y - boxH < 70) {
      drawFooter(page, pageNum);
      pageNum += 1;
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: theme.ivory });
      page.drawRectangle({ x: 0, y: PAGE_H - 10, width: PAGE_W, height: 10, color: theme.headerBg });
      y = PAGE_H - 42;
    }

    page.drawRectangle({
      x: MARGIN,
      y: y - boxH,
      width: CONTENT_W,
      height: boxH,
      color: idx % 2 === 0 ? rgb(1, 1, 1) : theme.rowAlt,
      borderColor: rgb(222 / 255, 214 / 255, 198 / 255),
      borderWidth: 0.75
    });

    // Gold left accent stripe
    page.drawRectangle({
      x: MARGIN,
      y: y - boxH,
      width: 3,
      height: boxH,
      color: theme.accent
    });

    page.drawText(sanitizePdfText(entry.label.toUpperCase()), {
      x: MARGIN + 14,
      y: y - 16,
      size: labelSize,
      font: fontBold,
      color: theme.muted
    });

    let lineY = y - 32;
    for (const line of wrapped) {
      page.drawText(line, {
        x: MARGIN + 14,
        y: lineY,
        size: valSize,
        font: fontBody,
        color: theme.ink
      });
      lineY -= lineHeight;
    }

    y -= boxH + 8;
  });

  if (!entries.length) {
    page.drawText('(No form fields were included in this submission.)', {
      x: MARGIN,
      y,
      size: 10,
      font: fontBody,
      color: theme.muted
    });
  }

  drawFooter(page, pageNum);

  const pdfBytes = await pdfDoc.save();
  const base64 = Buffer.from(pdfBytes).toString('base64');
  const submitter = safeFileSlug(data.name || data.contact_name || data.name_stage_contact || 'guest');
  const dateStamp = (Number.isNaN(submittedDate.getTime()) ? new Date() : submittedDate)
    .toISOString()
    .slice(0, 10);

  return {
    base64,
    bytes: pdfBytes,
    filename: `${meta.filePrefix}-${submitter}-${dateStamp}.pdf`,
    meta,
    headerHex: theme.headerHex,
    accentHex: theme.accentHex,
    entries,
    formattedDate
  };
}

module.exports = {
  EVENT_FORMS,
  generateEventSubmissionPdf
};
