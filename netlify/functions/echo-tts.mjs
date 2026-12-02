/**
 * Netlify Serverless Function v2: echo-tts
 * Generates expressive Gemini TTS playback ("Vega" prebuilt voice) for Echo's responses
 * using native fetch and Netlify v2 runtime credential injection.
 * Falls back cleanly with fallback: true when AI keys are not configured.
 */

import { corsHeaders, jsonResponse, getEnvVal, getGeminiRuntimeConfig, postJson } from './_persistence.mjs';

const TTS_MODEL = (getEnvVal('GEMINI_ECHO_TTS_MODEL') || 'gemini-3.8-flash-lite-tts').trim();
const TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const TTS_VOICE = (getEnvVal('GEMINI_ECHO_VOICE') || 'Vega').trim();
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

async function postGeminiEndpoint(endpointUrl, payloadObj, apiKey) {
  const res = await postJson(endpointUrl, payloadObj, { 'x-goog-api-key': apiKey }, 15000);
  if (!res.ok) {
    throw new Error(res.errorMessage || res.reason || `Gemini TTS HTTP ${res.statusCode}`);
  }
  return res.data;
}

async function requestGeminiTtsInteractions(text, apiKey, baseUrl, model = TTS_MODEL, apiVersion = 'v1') {
  const payload = {
    model,
    input: [
      {
        type: 'text',
        text: `[Speaking in ${VEGA_STYLE}]: ${text}`
      }
    ],
    response_modalities: ['audio'],
    generation_config: {
      speech_config: {
        voice: TTS_VOICE,
        language: 'en-US'
      }
    }
  };

  const data = await postGeminiEndpoint(`${baseUrl}/${apiVersion}/interactions`, payload, apiKey);

  const outputs = []
    .concat(Array.isArray(data.outputs) ? data.outputs : [])
    .concat(data.model_output && Array.isArray(data.model_output.parts) ? data.model_output.parts : []);

  if (Array.isArray(data.steps)) {
    for (const step of data.steps) {
      if (step && Array.isArray(step.content)) outputs.push(...step.content);
      if (step && Array.isArray(step.parts)) outputs.push(...step.parts);
    }
  }

  for (const part of outputs) {
    if (!part) continue;
    if ((part.type === 'audio' || (part.mime_type && part.mime_type.startsWith('audio/'))) && part.data) {
      return { audioBase64: part.data, mimeType: part.mime_type || 'audio/wav', modelUsed: model };
    }
    if (part.inline_data && part.inline_data.data) {
      return {
        audioBase64: part.inline_data.data,
        mimeType: part.inline_data.mime_type || 'audio/wav',
        modelUsed: model
      };
    }
  }

  throw new Error('No audio bytes returned in Gemini Interactions response');
}

async function requestGeminiTtsGenerateContent(text, apiKey, baseUrl, model = TTS_MODEL) {
  const payload = {
    contents: [
      {
        parts: [{ text: `Speak in ${VEGA_STYLE}: ${text}` }]
      }
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: TTS_VOICE }
        }
      }
    }
  };

  const data = await postGeminiEndpoint(`${baseUrl}/v1beta/models/${model}:generateContent`, payload, apiKey);
  const parts =
    (data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts) ||
    [];

  for (const part of parts) {
    const inline = part && (part.inlineData || part.inline_data);
    if (inline && inline.data) {
      return {
        audioBase64: inline.data,
        mimeType: inline.mimeType || inline.mime_type || 'audio/wav',
        modelUsed: model
      };
    }
  }

  throw new Error('No audio bytes returned in Gemini generateContent response');
}

export default async function handler(req) {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    return new Response('', { status: 200, headers: corsHeaders('POST, OPTIONS') });
  }

  if (method !== 'POST') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405, 'POST, OPTIONS');
  }

  let body = {};
  try {
    body = await req.json();
  } catch (_) {
    return jsonResponse({ error: 'Invalid JSON body' }, 400, 'POST, OPTIONS');
  }

  const cleanText = sanitizeForSpeech(body.text);
  if (!cleanText) {
    return jsonResponse({ error: 'Text is required for speech synthesis' }, 400, 'POST, OPTIONS');
  }

  const { apiKey, baseUrl } = getGeminiRuntimeConfig();
  if (!apiKey) {
    return jsonResponse(
      {
        ok: false,
        runtime: 'netlify-v2',
        fallback: true,
        voice: TTS_VOICE,
        reason: 'GEMINI_API_KEY not configured'
      },
      200,
      'POST, OPTIONS'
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
      return jsonResponse(
        {
          ok: true,
          runtime: 'netlify-v2',
          model: audio.modelUsed || TTS_MODEL,
          voice: TTS_VOICE,
          mimeType: audio.mimeType,
          audioBase64: audio.audioBase64
        },
        200,
        'POST, OPTIONS'
      );
    } catch (err) {
      lastErr = err;
    }
  }

  console.warn('[echo-tts] All live TTS attempts fell back to bowl chime:', lastErr ? lastErr.message : 'unknown');
  return jsonResponse(
    {
      ok: false,
      runtime: 'netlify-v2',
      fallback: true,
      voice: TTS_VOICE,
      reason: 'transient-tts-error',
      detail: lastErr ? String(lastErr.message).slice(0, 180) : ''
    },
    200,
    'POST, OPTIONS'
  );
}
