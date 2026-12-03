/**
 * Shared ESM persistence, CORS, native fetch, and runtime configuration helper
 * for modern Netlify Functions v2 (.mjs) at Inner Sanctuary Wellness Foundation.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { getStore } from '@netlify/blobs';

function loadLocalEnvOnce() {
  if (process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY || process.env.NODE_ENV === 'test') return;
  const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..');
  for (const envName of ['.env', '.env.local']) {
    try {
      const envPath = path.join(repoRoot, envName);
      if (!fs.existsSync(envPath)) continue;
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key && !(key in process.env) && val && !val.includes('your_gemini_api_key')) {
          process.env[key] = val;
        }
      }
    } catch (_) {}
  }
}

loadLocalEnvOnce();

export function corsHeaders(methods = 'GET, POST, OPTIONS', extraHeaders = '') {
  const allowHeaders = extraHeaders ? `Content-Type, ${extraHeaders}` : 'Content-Type';
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': allowHeaders,
    'Access-Control-Allow-Methods': methods
  };
}

export function jsonResponse(payload, status = 200, methods = 'GET, POST, OPTIONS') {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(methods)
    }
  });
}

export function getEnvVal(name) {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.Netlify && globalThis.Netlify.env) {
      const fromNetlify = (globalThis.Netlify.env.get(name) || '').trim();
      if (fromNetlify) return fromNetlify;
    }
  } catch (_) {}
  return (process.env[name] || '').trim();
}

export function getGeminiRuntimeConfig() {
  const googleApiKey = getEnvVal('GOOGLE_API_KEY');
  const geminiApiKey = getEnvVal('GEMINI_API_KEY');
  const geminiBaseUrl = getEnvVal('GOOGLE_GEMINI_BASE_URL');
  const gatewayKey = getEnvVal('NETLIFY_AI_GATEWAY_KEY');
  const gatewayUrl = getEnvVal('NETLIFY_AI_GATEWAY_URL');

  let apiKey = '';
  let rawBaseUrl = 'https://generativelanguage.googleapis.com';
  let customBaseUrl = false;
  let isGateway = false;

  if (googleApiKey) {
    // Explicit Google key always routes directly to Google unless GOOGLE_GEMINI_BASE_URL is explicitly set
    apiKey = googleApiKey;
    if (geminiBaseUrl) {
      rawBaseUrl = geminiBaseUrl;
      customBaseUrl = true;
    }
  } else if (geminiApiKey) {
    // Netlify AI Gateway injects BOTH GEMINI_API_KEY and GOOGLE_GEMINI_BASE_URL together;
    // if user provides their own GEMINI_API_KEY without GOOGLE_GEMINI_BASE_URL, route direct to Google.
    apiKey = geminiApiKey;
    if (geminiBaseUrl) {
      rawBaseUrl = geminiBaseUrl;
      customBaseUrl = true;
      isGateway = !geminiBaseUrl.includes('generativelanguage.googleapis.com');
    }
  } else if (gatewayKey) {
    apiKey = gatewayKey;
    if (gatewayUrl) {
      rawBaseUrl = `${gatewayUrl.replace(/\/+$/, '')}/gemini`;
      customBaseUrl = true;
      isGateway = true;
    }
  }

  return {
    apiKey,
    baseUrl: rawBaseUrl.replace(/\/+$/, ''),
    customBaseUrl,
    isGateway,
    hasGatewayEnv: Boolean(gatewayKey && gatewayUrl)
  };
}

export async function postJson(targetUrl, payload, headers = {}, timeoutMs = 15000) {
  if (!targetUrl) return { ok: false, reason: 'missing-url', data: null };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timer);
    const raw = await res.text();
    let parsed = {};
    try {
      parsed = JSON.parse(raw || '{}');
    } catch (_) {
      parsed = {};
    }
    return {
      ok: res.ok,
      statusCode: res.status,
      data: parsed,
      errorMessage: (parsed.error && parsed.error.message) || (!res.ok ? `HTTP ${res.status}` : '')
    };
  } catch (err) {
    return {
      ok: false,
      statusCode: 0,
      data: null,
      reason: err && err.name === 'AbortError' ? 'timeout' : (err && err.message) || 'fetch-failed'
    };
  }
}

export async function getBlobStoreSafe(storeName = 'sanctuary-ledger') {
  try {
    return getStore(storeName);
  } catch (_) {
    return null;
  }
}

export function readTmpJson(fileName, fallback = []) {
  try {
    const p = path.join(os.tmpdir(), fileName);
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8') || JSON.stringify(fallback));
    }
  } catch (_) {}
  return Array.isArray(fallback) ? [...fallback] : { ...fallback };
}

export function writeTmpJson(fileName, value) {
  try {
    const p = path.join(os.tmpdir(), fileName);
    fs.writeFileSync(p, JSON.stringify(value), 'utf8');
    return true;
  } catch (_) {
    return false;
  }
}
