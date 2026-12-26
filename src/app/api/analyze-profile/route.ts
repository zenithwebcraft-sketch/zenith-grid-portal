import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import type { AccountSizeOption, NicheOption } from '@/types/portal';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

export interface ProfileAnalysisResult {
  ig_handle: string;
  display_name: string;
  niche: NicheOption;
  account_size: AccountSizeOption;
  bio_promise: string;
  tone_of_voice: string[];
  jobs_to_be_done: [string, string, string];
  main_objections: [string, string];
  main_offer: string;
  dm_keywords: string[];
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    ig_handle: { type: 'STRING' },
    display_name: { type: 'STRING' },
    niche: {
      type: 'STRING',
      enum: [
        'servicios_coaches_b2b',
        'ecommerce_producto',
        'marca_personal',
        'negocio_local',
      ],
    },
    account_size: {
      type: 'STRING',
      enum: ['0_to_10k', '10k_to_50k', '50k_plus'],
    },
    bio_promise: { type: 'STRING' },
    tone_of_voice: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    jobs_to_be_done: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    main_objections: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    main_offer: { type: 'STRING' },
    dm_keywords: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    colors: {
      type: 'OBJECT',
      properties: {
        primary: { type: 'STRING' },
        secondary: { type: 'STRING' },
        accent: { type: 'STRING' },
        background: { type: 'STRING' },
        text: { type: 'STRING' },
      },
      required: ['primary', 'secondary', 'accent', 'background', 'text'],
    },
  },
  required: [
    'ig_handle',
    'display_name',
    'niche',
    'account_size',
    'bio_promise',
    'tone_of_voice',
    'jobs_to_be_done',
    'main_objections',
    'main_offer',
    'dm_keywords',
    'colors',
  ],
};

function normalizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

function normalizeTuple3(arr: unknown): [string, string, string] {
  const list = Array.isArray(arr)
    ? arr.map((x) => String(x ?? '').trim()).filter(Boolean)
    : [];
  return [list[0] || '', list[1] || '', list[2] || ''];
}

function normalizeTuple2(arr: unknown): [string, string] {
  const list = Array.isArray(arr)
    ? arr.map((x) => String(x ?? '').trim()).filter(Boolean)
    : [];
  return [list[0] || '', list[1] || ''];
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY no está configurada en el servidor.' },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('image');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Debes adjuntar una imagen en el campo "image".' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Formato no soportado. Sube una imagen PNG, JPG o WEBP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'La imagen supera el tamaño máximo permitido (8 MB).' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = file.type === 'image/jpg' ? 'image/jpeg' : file.type;

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = `Analiza esta captura de pantalla de un perfil de Instagram y extrae o infiere estratégicamente la configuración de marca en español.

Instrucciones:
- ig_handle: el @usuario visible (incluye @ al inicio).
- display_name: nombre comercial o personal del perfil.
- niche: clasifica en uno de: servicios_coaches_b2b, ecommerce_producto, marca_personal, negocio_local.
- account_size: estima según seguidores visibles (0_to_10k, 10k_to_50k, 50k_plus).
- bio_promise: propuesta de valor clara y concisa basada en su biografía.
- tone_of_voice: 3 a 4 adjetivos que describan su tono de comunicación.
- jobs_to_be_done: exactamente 3 problemas o deseos principales que resuelve para su audiencia.
- main_objections: exactamente 2 objeciones de compra típicas de su cliente ideal.
- main_offer: oferta principal inferida de su bio, highlights o feed.
- dm_keywords: exactamente 3 palabras clave cortas en MAYÚSCULAS para Comment-to-DM (sin espacios).
- colors: extrae visualmente de su feed, foto de perfil y highlights una paleta armónica de 5 códigos hexadecimales #RRGGBB (primary, secondary, accent, background, text) con alto contraste entre background y text.`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.4,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errBody);
      return NextResponse.json(
        { error: 'No se pudo analizar la captura con Gemini. Intenta nuevamente.' },
        { status: 502 }
      );
    }

    const geminiJson = await geminiRes.json();
    const rawText =
      geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    if (!rawText) {
      return NextResponse.json(
        { error: 'Gemini no devolvió contenido estructurado.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as Partial<ProfileAnalysisResult>;

    const handleRaw = String(parsed.ig_handle || '').trim();
    const ig_handle = handleRaw
      ? handleRaw.startsWith('@')
        ? handleRaw
        : `@${handleRaw}`
      : `@${user.clientId}`;

    const analysis: ProfileAnalysisResult = {
      ig_handle,
      display_name: String(parsed.display_name || user.displayName || '').trim(),
      niche: parsed.niche || 'marca_personal',
      account_size: parsed.account_size || '0_to_10k',
      bio_promise: String(parsed.bio_promise || '').trim(),
      tone_of_voice: Array.isArray(parsed.tone_of_voice)
        ? parsed.tone_of_voice.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
        : ['Cercano', 'Estratégico'],
      jobs_to_be_done: normalizeTuple3(parsed.jobs_to_be_done),
      main_objections: normalizeTuple2(parsed.main_objections),
      main_offer: String(parsed.main_offer || '').trim(),
      dm_keywords: Array.isArray(parsed.dm_keywords)
        ? parsed.dm_keywords
            .map((k) => String(k).trim().toUpperCase().replace(/\s+/g, ''))
            .filter(Boolean)
            .slice(0, 3)
        : ['INFO', 'GUIA', 'SESION'],
      colors: {
        primary: normalizeHex(parsed.colors?.primary, '#6366F1'),
        secondary: normalizeHex(parsed.colors?.secondary, '#3B82F6'),
        accent: normalizeHex(parsed.colors?.accent, '#D4AF37'),
        background: normalizeHex(parsed.colors?.background, '#0B0E14'),
        text: normalizeHex(parsed.colors?.text, '#F8FAFC'),
      },
    };

    return NextResponse.json({ analysis }, { status: 200 });
  } catch (error) {
    console.error('Error in /api/analyze-profile:', error);
    return NextResponse.json(
      { error: 'Error interno al procesar la imagen.' },
      { status: 500 }
    );
  }
}
