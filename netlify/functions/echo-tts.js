/**
 * Netlify Serverless Function: echo-tts
 * Generates expressive Gemini TTS playback ("Vega" prebuilt voice) for Echo's responses
 * using Gemini 3.8 TTS Interactions API (/v1/interactions -> audio/wav) with automatic
 * fallback to v1beta, gemini-3.8-flash-tts, and clean generateContent.
 * Falls back cleanly with fallback: true when GEMINI_API_KEY is not configured.
 */

import { corsHeaders, getGeminiRuntimeConfig } from './_persistence.js';

const TTS_MODEL = (process.env.GEMINI_ECHO_TTS_MODEL || 'gemini-3.8-flash-lite-tts').trim();
const TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const TTS_VOICE = (process.env.GEMINI_ECHO_VOICE || 'Vega').trim();
const VEGA_STYLE =
  'soulful, playful, confident, warm rhythmic 90s R&B best-friend energy — expressive, witty, and genuinely uplifting';

function sanitizeForSpeech(rawText) {
  return String(rawText || '')
    .trim()
    .slice(0, 700)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function postJsonEndpoint(endpointUrl, payloadObj, extraHeaders = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...extraHeaders },
      body: JSON.stringify(payloadObj),
      signal: controller.signal
    });
    let parsed = {};
    try {
      parsed = await res.json();
    } catch (_) {
      throw new Error(`Invalid JSON response (HTTP ${res.status})`);
    }
    if (res.status < 200 || res.status >= 300) {
      const msg = (parsed.error && parsed.error.message) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return parsed;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Gemini TTS request timed out');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function requestGeminiTtsInteractions(text, apiKey, baseUrl, model = TTS_MODEL, apiVersion = 'v1') {
  const payload = {
    model,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: VEGA_STYLE
              }
            ]
          }
        ]
      }
    ],
    response_format: {
      type: 'audio'
    },
    generation_config: {
      speech_config: [
        {
          voice: TTS_VOICE
        }
      ]
    }
  };

  const parsed = await postJsonEndpoint(
    `${baseUrl}/${apiVersion}/interactions`,
    payload,
    {
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20'
    }
  );

  const steps = Array.isArray(parsed.steps) ? parsed.steps : [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i];
    if (!step || step.type !== 'model_output' || !Array.isArray(step.content)) continue;
    const audioBlock = step.content.find((c) => c && c.type === 'audio' && c.data);
    if (audioBlock) {
      return {
        modelUsed: model,
        mimeType: audioBlock.mime_type || audioBlock.mimeType || 'audio/wav',
        audioBase64: audioBlock.data
      };
    }
  }

  if (parsed.output_audio && parsed.output_audio.data) {
    return {
      modelUsed: model,
      mimeType: parsed.output_audio.mime_type || 'audio/wav',
      audioBase64: parsed.output_audio.data
    };
  }

  throw new Error('No audio output returned from Gemini Interactions TTS');
}

async function requestGeminiTtsGenerateContent(text, apiKey, baseUrl, model = TTS_MODEL) {
  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text }]
      }
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: TTS_VOICE
          }
        }
      }
    }
  };

  const parsed = await postJsonEndpoint(
    `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    payload,
    { 'x-goog-api-key': apiKey }
  );

  const parts = parsed.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => p && (p.inlineData || p.inline_data));
  const inline = audioPart && (audioPart.inlineData || audioPart.inline_data);
  if (!inline || !inline.data) {
    throw new Error('No audio bytes returned from Gemini generateContent TTS');
  }

  return {
    modelUsed: model,
    mimeType: inline.mimeType || inline.mime_type || 'audio/wav',
    audioBase64: inline.data
  };
}

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json',
    ...corsHeaders('POST, OPTIONS')
  };

  if (req.method === 'OPTIONS') {
    return new Response('', { status: 200, headers });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method Not Allowed' }, { status: 405, headers });
  }

  let body = {};
  try {
    body = JSON.parse(await req.text() || '{}');
  } catch (_) {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400, headers });
  }

  const cleanText = sanitizeForSpeech(body.text);
  if (!cleanText) {
    return Response.json({ error: 'Text is required for speech synthesis' }, { status: 400, headers });
  }

  const { apiKey, baseUrl } = getGeminiRuntimeConfig();
  if (!apiKey) {
    return Response.json(
      {
        ok: false,
        fallback: true,
        voice: TTS_VOICE,
        reason: 'GEMINI_API_KEY not configured'
      },
      { status: 200, headers }
    );
  }

  const attempts = [
    () => requestGeminiTtsInteractions(cleanText, apiKey, baseUrl, TTS_MODEL, 'v1'),
    () => requestGeminiTtsInteractions(cleanText, apiKey, baseUrl, TTS_MODEL, 'v1beta'),
    () => requestGeminiTtsInteractions(cleanText, apiKey, baseUrl, TTS_FALLBACK_MODEL, 'v1'),
    () => requestGeminiTtsGenerateContent(cleanText, apiKey, baseUrl, TTS_MODEL)
  ];

  let lastErr = null;
  for (const runAttempt of attempts) {
    try {
      const audio = await runAttempt();
      return Response.json(
        {
          ok: true,
          model: audio.modelUsed || TTS_MODEL,
          voice: TTS_VOICE,
          mimeType: audio.mimeType,
          audioBase64: audio.audioBase64
        },
        { status: 200, headers }
      );
    } catch (err) {
      lastErr = err;
    }
  }

  console.warn('[echo-tts] All live TTS attempts fell back to bowl chime:', lastErr ? lastErr.message : 'unknown');
  return Response.json(
    {
      ok: false,
      fallback: true,
      voice: TTS_VOICE,
      reason: 'transient-tts-error',
      detail: lastErr ? String(lastErr.message).slice(0, 180) : ''
    },
    { status: 200, headers }
  );
}
