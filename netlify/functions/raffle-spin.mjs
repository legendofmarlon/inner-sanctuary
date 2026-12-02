/**
 * Netlify Serverless Function: raffle-spin
 * Server-side Donor & Booth Raffle Spinwheel backed by Netlify Blobs ('raffle-ledger').
 * Keeps Inner Sanctuary's existing community prizes without over-promising gifts,
 * rolls weighted odds server-side, caps & decrements physical inventory, and logs
 * { timestamp, name, email, prize, mode } for CSV/JSON winner export.
 */

import { getStore } from '@netlify/blobs';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const STORE_NAME = 'raffle-ledger';
const LOCAL_FALLBACK_PATH = path.join(os.tmpdir(), 'sanctuary-raffle-ledger.json');

const DEFAULT_PRIZES = [
  {
    id: 'bracelet',
    label: 'Intention Stone Bracelet',
    shortLabel: 'Stone Bracelet',
    icon: '🌿',
    weight: 30,
    cap: 25,
    remaining: 25,
    sponsor: 'Artisan Bracelet Studio'
  },
  {
    id: 'innout',
    label: 'In-N-Out Meal Card',
    shortLabel: 'In-N-Out Card',
    icon: '🍔',
    weight: 25,
    cap: 10,
    remaining: 10,
    sponsor: 'In-N-Out Burger'
  },
  {
    id: 'elixir',
    label: 'Clubhouse Herbal Elixir',
    shortLabel: 'Botanical Tea',
    icon: '🍵',
    weight: 20,
    cap: 50,
    remaining: 50,
    sponsor: 'Our Sanctuary Clubhouse'
  },
  {
    id: 'gear',
    label: 'Inner Sanctuary Official Gear',
    shortLabel: 'Sanctuary Gear',
    icon: '👕',
    weight: 15,
    cap: 8,
    remaining: 8,
    sponsor: 'Inner Sanctuary Wellness Foundation'
  },
  {
    id: 'headphones',
    label: 'Studio Audio Headphones',
    shortLabel: 'Headphones',
    icon: '🎧',
    weight: 5,
    cap: 2,
    remaining: 2,
    sponsor: 'Sound Sanctuary Partner'
  },
  {
    id: 'bonus_entry',
    label: 'Bonus Raffle Entry',
    shortLabel: 'Bonus Entry',
    icon: '✨',
    weight: 5,
    cap: null,
    remaining: null,
    sponsor: 'Inner Sanctuary Circle'
  }
];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, x-booth-passkey',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    }
  });
}

function createInitialLedger() {
  return {
    prizes: DEFAULT_PRIZES.map((p) => ({ ...p })),
    winners: []
  };
}

async function readLedger() {
  try {
    const store = getStore(STORE_NAME);
    const data = await store.get('ledger', { type: 'json' });
    if (data && Array.isArray(data.prizes) && Array.isArray(data.winners)) {
      return { ledger: data, backend: 'netlify-blobs' };
    }
    const fresh = createInitialLedger();
    await store.setJSON('ledger', fresh);
    return { ledger: fresh, backend: 'netlify-blobs' };
  } catch (_) {
    try {
      const raw = await fs.readFile(LOCAL_FALLBACK_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.prizes) && Array.isArray(parsed.winners)) {
        return { ledger: parsed, backend: 'local-tmp' };
      }
    } catch (__) {}
    const fresh = createInitialLedger();
    await fs.writeFile(LOCAL_FALLBACK_PATH, JSON.stringify(fresh, null, 2), 'utf8').catch(() => {});
    return { ledger: fresh, backend: 'local-tmp' };
  }
}

async function writeLedger(ledger) {
  try {
    const store = getStore(STORE_NAME);
    await store.setJSON('ledger', ledger);
    return 'netlify-blobs';
  } catch (_) {
    await fs.writeFile(LOCAL_FALLBACK_PATH, JSON.stringify(ledger, null, 2), 'utf8').catch(() => {});
    return 'local-tmp';
  }
}

function isValidBoothPasskey(passkey) {
  const candidate = String(passkey || '').trim();
  if (!candidate) return false;
  const configured = [
    process.env.RAFFLE_BOOTH_PASSKEY,
    process.env.SANCTUARY_STAGE_PASSKEY,
    'sanctuary432',
    'jag7393',
    'guitar123'
  ].filter(Boolean);
  return configured.includes(candidate);
}

function isValidSpinToken(token) {
  const candidate = String(token || '').trim();
  if (!candidate) return false;
  const expected = (process.env.RAFFLE_SPIN_TOKEN || '').trim();
  if (expected) {
    return candidate === expected;
  }
  return candidate.length >= 6;
}

function rollWeightedPrize(prizes) {
  const available = prizes.filter((p) => p.remaining === null || p.remaining > 0);
  const pool = available.length > 0 ? available : prizes.filter((p) => p.id === 'bonus_entry');
  const totalWeight = pool.reduce((sum, p) => sum + Math.max(0, Number(p.weight) || 0), 0);

  if (totalWeight <= 0) {
    return pool[0] || prizes[0];
  }

  let cursor = (crypto.randomInt(0, 1_000_000) / 1_000_000) * totalWeight;
  for (const prize of pool) {
    cursor -= Math.max(0, Number(prize.weight) || 0);
    if (cursor <= 0) {
      return prize;
    }
  }
  return pool[pool.length - 1];
}

export async function handleRaffleRequest(req) {
  if (req.method === 'OPTIONS') {
    return jsonResponse({ ok: true }, 200);
  }

  const url = new URL(req.url, 'https://innersanctuarywellnessfoundation.org');

  if (req.method === 'GET') {
    const action = url.searchParams.get('action') || 'inventory';
    const { ledger, backend } = await readLedger();

    if (action === 'export') {
      const passkey = url.searchParams.get('passkey') || req.headers.get('x-booth-passkey') || '';
      if (!isValidBoothPasskey(passkey)) {
        return jsonResponse({ ok: false, error: 'Host passkey required to export winners.' }, 401);
      }
      return jsonResponse({
        ok: true,
        backend,
        totalWinners: ledger.winners.length,
        winners: ledger.winners,
        prizes: ledger.prizes
      });
    }

    return jsonResponse({
      ok: true,
      backend,
      prizes: ledger.prizes.map(({ id, label, shortLabel, icon, weight, cap, remaining, sponsor }) => ({
        id, label, shortLabel, icon, weight, cap, remaining, sponsor
      })),
      totalSpinsLogged: ledger.winners.length
    });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
  }

  let body = {};
  try {
    body = await req.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const mode = body.mode === 'booth' ? 'booth' : 'donor';
  const name = String(body.name || '').trim() || (mode === 'booth' ? 'In-Person Guest' : 'Community Donor');
  const email = String(body.email || '').trim().toLowerCase();
  const spinToken = String(body.spinToken || '').trim();
  const boothPasskey = String(body.boothPasskey || req.headers.get('x-booth-passkey') || '').trim();

  const { ledger } = await readLedger();

  if (mode === 'booth') {
    if (!isValidBoothPasskey(boothPasskey)) {
      return jsonResponse({ ok: false, error: 'Valid host booth passkey required for live booth spins.' }, 401);
    }
  } else {
    const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const hasToken = isValidSpinToken(spinToken);
    if (!hasEmail && !hasToken) {
      return jsonResponse({
        ok: false,
        error: 'Enter the email used on your Zeffy donation (or a valid spin token) to unlock your spin.'
      }, 400);
    }
    if (hasEmail) {
      const priorWin = ledger.winners.find((w) => w.mode === 'donor' && w.email === email);
      if (priorWin) {
        return jsonResponse({
          ok: false,
          alreadySpun: true,
          priorWin,
          error: `A donor spin was already recorded for ${email} (${priorWin.prize}).`
        }, 409);
      }
    }
  }

  const selected = rollWeightedPrize(ledger.prizes);
  const prizeIndex = ledger.prizes.findIndex((p) => p.id === selected.id);
  if (prizeIndex >= 0 && ledger.prizes[prizeIndex].remaining !== null && ledger.prizes[prizeIndex].remaining > 0) {
    ledger.prizes[prizeIndex].remaining -= 1;
  }

  const entry = {
    id: `SPIN-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    name,
    email: email || (mode === 'booth' ? 'booth@inperson' : ''),
    prizeId: selected.id,
    prize: selected.label,
    mode
  };

  ledger.winners.unshift(entry);
  const backend = await writeLedger(ledger);

  return jsonResponse({
    ok: true,
    backend,
    winner: entry,
    sliceIndex: prizeIndex >= 0 ? prizeIndex : 0,
    prize: ledger.prizes[prizeIndex] || selected,
    inventory: ledger.prizes.map(({ id, shortLabel, remaining, cap }) => ({ id, shortLabel, remaining, cap }))
  });
}

export default handleRaffleRequest;
