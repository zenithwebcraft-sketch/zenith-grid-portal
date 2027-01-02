'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Palette,
  Send,
  Sparkles,
  Target,
  User,
  Wand2,
} from 'lucide-react';
import { TagInput } from '@/components/TagInput';
import type {
  AccountSizeOption,
  BrandConfig,
  ContentFormat,
  CtaMechanismOption,
  NicheOption,
} from '@/types/portal';
import type { ProfileAnalysisResult } from '@/app/api/analyze-profile/route';

interface OnboardingWizardProps {
  clientId: string;
}

const STEPS = [
  { id: 1, title: 'Identidad', icon: User },
  { id: 2, title: 'Contexto de Marca', icon: Target },
  { id: 3, title: 'Cadencia y Pilares', icon: CalendarDays },
  { id: 4, title: 'Brand Kit Visual', icon: Palette },
] as const;

const DAYS_OF_WEEK = [
  { value: 'Monday', label: 'Lunes' },
  { value: 'Tuesday', label: 'Martes' },
  { value: 'Wednesday', label: 'Miércoles' },
  { value: 'Thursday', label: 'Jueves' },
  { value: 'Friday', label: 'Viernes' },
  { value: 'Saturday', label: 'Sábado' },
  { value: 'Sunday', label: 'Domingo' },
];

const FORMAT_OPTIONS: ContentFormat[] = [
  'Reel',
  'Carrusel 4:5',
  'Stories',
  'Trial Reel',
  'Reset',
];

const TIMEZONE_OPTIONS = [
  'America/Mexico_City',
  'America/Bogota',
  'America/Lima',
  'America/Santiago',
  'America/Argentina/Buenos_Aires',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/Madrid',
];

function createDefaultConfig(clientId: string): BrandConfig {
  return {
    client_id: clientId,
    updated_at: new Date().toISOString(),
    identity: {
      ig_handle: `@${clientId}`,
      display_name: clientId,
      niche: 'marca_personal',
      account_size: '0_to_10k',
      timezone: 'America/Mexico_City',
      telegram_chat_id: '',
    },
    brand_context: {
      bio_promise: '',
      tone_of_voice: ['Directo', 'Cercano', 'Estratégico'],
      forbidden_claims: [],
      jobs_to_be_done: ['', '', ''],
      main_objections: ['', ''],
      main_offer: '',
      cta_mechanism: 'comment_to_dm',
      dm_keywords: ['INFO', 'GUIA'],
    },
    cadence_and_pillars: {
      weekly_feed_frequency: 4,
      preferred_days: ['Monday', 'Wednesday', 'Friday', 'Sunday'],
      trial_reels_per_week: 2,
      stories_reset_day: 'Saturday',
      batch_video_scripts_day: 'Sunday',
      pillars: [
        {
          id: 'educacion',
          name: 'Educación',
          percentage: 40,
          default_format: 'Carrusel 4:5',
          objective: 'Posicionar autoridad y educar con frameworks accionables',
          color: '#6366F1',
        },
        {
          id: 'atraccion',
          name: 'Atracción',
          percentage: 25,
          default_format: 'Reel',
          objective: 'Alcanzar nuevas audiencias con ganchos de alto impacto',
          color: '#3B82F6',
        },
        {
          id: 'conexion',
          name: 'Conexión',
          percentage: 20,
          default_format: 'Stories',
          objective: 'Construir confianza, cercanía y prueba social',
          color: '#A855F7',
        },
        {
          id: 'oferta',
          name: 'Oferta',
          percentage: 15,
          default_format: 'Reel',
          objective: 'Convertir audiencia en leads y clientes mediante DM',
          color: '#10B981',
        },
      ],
    },
    visual_brand_kit: {
      colors: {
        primary: '#6366F1',
        secondary: '#3B82F6',
        accent: '#A855F7',
        background: '#0B0E14',
        text: '#F8FAFC',
      },
      typography: {
        headings: 'Inter',
        body: 'Inter',
      },
    },
    knowledge_base: {
      key_topics: [],
      raw_knowledge_notes: '',
    },
  };
}

export function OnboardingWizard({ clientId }: OnboardingWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeSuccess, setAnalyzeSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [config, setConfig] = useState<BrandConfig>(() =>
    createDefaultConfig(clientId)
  );

  // Cargar brand_config.json existente si ya hay una plantilla en /public/data/clients/<client_id>/
  useEffect(() => {
    let active = true;
    async function loadExisting() {
      try {
        const res = await fetch(
          `/data/clients/${encodeURIComponent(clientId)}/brand_config.json`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = (await res.json()) as Partial<BrandConfig>;
        if (!active || !data) return;
        setConfig((prev) => ({
          ...prev,
          ...data,
          client_id: clientId,
          identity: { ...prev.identity, ...data.identity },
          brand_context: { ...prev.brand_context, ...data.brand_context },
          cadence_and_pillars: {
            ...prev.cadence_and_pillars,
            ...data.cadence_and_pillars,
            pillars:
              data.cadence_and_pillars?.pillars?.length === 4
                ? data.cadence_and_pillars.pillars
                : prev.cadence_and_pillars.pillars,
          },
          visual_brand_kit: {
            ...prev.visual_brand_kit,
            ...data.visual_brand_kit,
            colors: {
              ...prev.visual_brand_kit.colors,
              ...data.visual_brand_kit?.colors,
            },
            typography: {
              ...prev.visual_brand_kit.typography,
              ...data.visual_brand_kit?.typography,
            },
          },
          knowledge_base: {
            key_topics: data.knowledge_base?.key_topics ?? prev.knowledge_base?.key_topics ?? [],
            raw_knowledge_notes:
              data.knowledge_base?.raw_knowledge_notes ??
              prev.knowledge_base?.raw_knowledge_notes ??
              '',
          },
        }));
      } catch {
        // Ignorar si no existe aún
      }
    }
    void loadExisting();
    return () => {
      active = false;
    };
  }, [clientId]);

  const totalPercentage = useMemo(
    () =>
      config.cadence_and_pillars.pillars.reduce(
        (acc, p) => acc + (Number(p.percentage) || 0),
        0
      ),
    [config.cadence_and_pillars.pillars]
  );

  function togglePreferredDay(day: string) {
    const current = config.cadence_and_pillars.preferred_days;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    setConfig({
      ...config,
      cadence_and_pillars: {
        ...config.cadence_and_pillars,
        preferred_days: next,
      },
    });
  }

  function updatePillar(
    index: number,
    field: 'name' | 'percentage' | 'default_format' | 'objective' | 'color',
    value: string | number
  ) {
    const nextPillars = [...config.cadence_and_pillars.pillars] as BrandConfig['cadence_and_pillars']['pillars'];
    nextPillars[index] = {
      ...nextPillars[index],
      [field]: value,
    };
    setConfig({
      ...config,
      cadence_and_pillars: {
        ...config.cadence_and_pillars,
        pillars: nextPillars,
      },
    });
  }

  async function handleAnalyzeScreenshot(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    setAnalyzeError(null);
    setAnalyzeSuccess(false);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/analyze-profile', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo analizar la captura.');
      }

      const analysis = data.analysis as ProfileAnalysisResult;
      setConfig((prev) => {
        const nextTone = (analysis.tone_of_voice ?? [])
          .map((t) => t.trim())
          .filter(Boolean);
        const nextKeywords = (analysis.dm_keywords ?? [])
          .map((k) => k.trim())
          .filter(Boolean);

        return {
          ...prev,
          identity: {
            ...prev.identity,
            ig_handle: analysis.ig_handle?.trim() || prev.identity.ig_handle,
            display_name:
              analysis.display_name?.trim() || prev.identity.display_name,
            niche: analysis.niche || prev.identity.niche,
            account_size: analysis.account_size || prev.identity.account_size,
            // Nunca sobreescribir telegram_chat_id ni timezone
            timezone: prev.identity.timezone,
            telegram_chat_id: prev.identity.telegram_chat_id,
          },
          brand_context: {
            ...prev.brand_context,
            bio_promise:
              analysis.bio_promise?.trim() || prev.brand_context.bio_promise,
            tone_of_voice:
              nextTone.length > 0 ? nextTone : prev.brand_context.tone_of_voice,
            jobs_to_be_done: [
              analysis.jobs_to_be_done?.[0]?.trim() ||
                prev.brand_context.jobs_to_be_done[0] ||
                '',
              analysis.jobs_to_be_done?.[1]?.trim() ||
                prev.brand_context.jobs_to_be_done[1] ||
                '',
              analysis.jobs_to_be_done?.[2]?.trim() ||
                prev.brand_context.jobs_to_be_done[2] ||
                '',
            ],
            main_objections: [
              analysis.main_objections?.[0]?.trim() ||
                prev.brand_context.main_objections[0] ||
                '',
              analysis.main_objections?.[1]?.trim() ||
                prev.brand_context.main_objections[1] ||
                '',
            ],
            main_offer:
              analysis.main_offer?.trim() || prev.brand_context.main_offer,
            dm_keywords:
              nextKeywords.length > 0
                ? nextKeywords
                : prev.brand_context.dm_keywords,
          },
          visual_brand_kit: {
            ...prev.visual_brand_kit,
            colors: {
              primary:
                analysis.colors?.primary?.trim() ||
                prev.visual_brand_kit.colors.primary,
              secondary:
                analysis.colors?.secondary?.trim() ||
                prev.visual_brand_kit.colors.secondary,
              accent:
                analysis.colors?.accent?.trim() ||
                prev.visual_brand_kit.colors.accent,
              background:
                analysis.colors?.background?.trim() ||
                prev.visual_brand_kit.colors.background,
              text:
                analysis.colors?.text?.trim() ||
                prev.visual_brand_kit.colors.text,
            },
          },
          // Preservar siempre key_topics y raw_knowledge_notes
          knowledge_base: {
            key_topics: prev.knowledge_base?.key_topics ?? [],
            raw_knowledge_notes:
              prev.knowledge_base?.raw_knowledge_notes ?? '',
          },
        };
      });
      setAnalyzeSuccess(true);
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al analizar la captura.'
      );
    } finally {
      setAnalyzing(false);
      e.target.value = '';
    }
  }

  async function handleSubmitOnboarding() {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload: BrandConfig = {
        ...config,
        client_id: clientId,
        updated_at: new Date().toISOString(),
      };

      const res = await fetch('/api/submit-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo enviar tu configuración.');
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al enviar tu configuración.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-3xl border border-emerald-500/30 bg-white dark:bg-[#111622] p-8 text-center shadow-2xl shadow-emerald-950/20 sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-slate-900 dark:text-white">
            ¡Listo! Recibimos tu información.
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Estamos preparando tu grilla estratégica y te notificaremos cuando
            esté lista en tu portal.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500"
            >
              <span>Ir a mi Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-white/[0.07]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Editar configuración</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Stepper */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              Onboarding Estratégico · {clientId}
            </span>
            <h1 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white sm:text-2xl">
              Configuración de Marca y Pilares
            </h1>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Paso {step} de {STEPS.length}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                  isActive
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-slate-900 dark:text-white'
                    : isDone
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/70 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:border-white/[0.12]'
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                    isActive
                      ? 'bg-indigo-500 text-white'
                      : isDone
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-wider opacity-70">
                    Paso {s.id}
                  </span>
                  <span className="block truncate text-xs font-medium">
                    {s.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-5 sm:p-7">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                1. Identidad de la Cuenta
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Datos base del perfil de Instagram y canal de comunicación.
              </p>
            </div>

            {/* AI Autofill from Instagram Screenshot */}
            <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-transparent p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Autocompletado inteligente con IA</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    ¿Quieres ahorrar tiempo? Sube una captura de tu perfil de
                    Instagram y nuestra IA pre-llenará tu configuración.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Extraemos tu bio, tono, oferta, palabras clave y paleta de
                    colores automáticamente (PNG, JPG o WEBP).
                  </p>
                </div>

                <label
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500 ${
                    analyzing ? 'pointer-events-none opacity-70' : ''
                  }`}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Analizando perfil...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-4 w-4" />
                      <span>Subir captura de IG</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAnalyzeScreenshot}
                    disabled={analyzing}
                    className="hidden"
                  />
                </label>
              </div>

              {analyzeSuccess && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>
                    ¡Listo! Completamos los datos sugeridos desde tu perfil. Tus
                    datos de Telegram, zona horaria y notas no se modificaron.
                  </span>
                </div>
              )}

              {analyzeError && (
                <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                  {analyzeError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Handle de Instagram
                </label>
                <input
                  type="text"
                  value={config.identity.ig_handle}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: { ...config.identity, ig_handle: e.target.value },
                    })
                  }
                  placeholder="@tumarca"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Nombre para mostrar
                </label>
                <input
                  type="text"
                  value={config.identity.display_name}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: {
                        ...config.identity,
                        display_name: e.target.value,
                      },
                    })
                  }
                  placeholder="Ej. People Sin Límites"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Nicho
                </label>
                <select
                  value={config.identity.niche}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: {
                        ...config.identity,
                        niche: e.target.value as NicheOption,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  <option value="servicios_coaches_b2b">
                    Servicios / Coaches B2B
                  </option>
                  <option value="ecommerce_producto">
                    E-commerce / Producto
                  </option>
                  <option value="marca_personal">Marca Personal</option>
                  <option value="negocio_local">Negocio Local</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tamaño de cuenta
                </label>
                <select
                  value={config.identity.account_size}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: {
                        ...config.identity,
                        account_size: e.target.value as AccountSizeOption,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  <option value="0_to_10k">0 a 10K seguidores</option>
                  <option value="10k_to_50k">10K a 50K seguidores</option>
                  <option value="50k_plus">50K+ seguidores</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Zona horaria
                </label>
                <select
                  value={config.identity.timezone}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: { ...config.identity, timezone: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Chat ID de Telegram
                </label>
                <input
                  type="text"
                  value={config.identity.telegram_chat_id}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      identity: {
                        ...config.identity,
                        telegram_chat_id: e.target.value,
                      },
                    })
                  }
                  placeholder="Ej. 123456789"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
                <details className="mt-2 rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/60 px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                  <summary className="cursor-pointer select-none font-medium text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 dark:text-indigo-200">
                    ¿Cómo encuentro mi Telegram Chat ID?
                  </summary>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-4 leading-relaxed text-slate-700 dark:text-slate-300">
                    <li>
                      Abre{' '}
                      <a
                        href="https://t.me/userinfobot"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-700 dark:text-indigo-200"
                      >
                        @userinfobot
                      </a>{' '}
                      y presiona <strong>Iniciar</strong> (
                      <code className="font-mono text-[11px]">/start</code>). Te
                      responderá con tu número en{' '}
                      <code className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                        Id:
                      </code>{' '}
                      (cópialo y pégalo arriba).
                    </li>
                    <li>
                      Antes de terminar, abre nuestro bot oficial{' '}
                      <a
                        href="https://t.me/zwc_radar_bot"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-300 underline decoration-indigo-400/50 underline-offset-2 transition hover:text-indigo-700 dark:text-indigo-200"
                      >
                        @zwc_radar_bot
                      </a>{' '}
                      y presiona <strong>Iniciar</strong> (
                      <code className="font-mono text-[11px]">/start</code>) para
                      autorizar que te enviemos tu contenido diario.
                    </li>
                  </ol>
                </details>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                2. Contexto de Marca y Conversión
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Define tu propuesta de valor, tono, objeciones y embudo de CTA.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Promesa de la bio
              </label>
              <textarea
                rows={2}
                value={config.brand_context.bio_promise}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    brand_context: {
                      ...config.brand_context,
                      bio_promise: e.target.value,
                    },
                  })
                }
                placeholder="Ayudo a [audiencia] a lograr [resultado] sin [fricción]..."
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TagInput
                label="Tono de voz"
                placeholder="Ej. Cercano, Directo, Provocador..."
                tags={config.brand_context.tone_of_voice}
                onChange={(tags) =>
                  setConfig({
                    ...config,
                    brand_context: {
                      ...config.brand_context,
                      tone_of_voice: tags,
                    },
                  })
                }
                hint="Presiona Enter o coma para añadir."
              />

              <TagInput
                label="Afirmaciones prohibidas"
                placeholder="Ej. Resultados garantizados, Hazte rico rápido..."
                tags={config.brand_context.forbidden_claims}
                onChange={(tags) =>
                  setConfig({
                    ...config,
                    brand_context: {
                      ...config.brand_context,
                      forbidden_claims: tags,
                    },
                  })
                }
                hint="Frases o promesas que nunca debemos usar."
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                3 Jobs-To-Be-Done (problemas principales que resuelve tu marca)
              </label>
              {[0, 1, 2].map((idx) => (
                <input
                  key={idx}
                  type="text"
                  value={config.brand_context.jobs_to_be_done[idx] || ''}
                  onChange={(e) => {
                    const next: [string, string, string] = [
                      ...config.brand_context.jobs_to_be_done,
                    ] as [string, string, string];
                    next[idx] = e.target.value;
                    setConfig({
                      ...config,
                      brand_context: {
                        ...config.brand_context,
                        jobs_to_be_done: next,
                      },
                    });
                  }}
                  placeholder={`JTBD #${idx + 1}: Ej. Conseguir clientes predecibles sin depender de pauta...`}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[0, 1].map((idx) => (
                <div key={idx}>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Objeción de compra #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={config.brand_context.main_objections[idx] || ''}
                    onChange={(e) => {
                      const next: [string, string] = [
                        ...config.brand_context.main_objections,
                      ] as [string, string];
                      next[idx] = e.target.value;
                      setConfig({
                        ...config,
                        brand_context: {
                          ...config.brand_context,
                          main_objections: next,
                        },
                      });
                    }}
                    placeholder={
                      idx === 0
                        ? 'Ej. No tengo tiempo para grabar todos los días'
                        : 'Ej. Ya probé agencias y no funcionó'
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Oferta principal
                </label>
                <input
                  type="text"
                  value={config.brand_context.main_offer}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      brand_context: {
                        ...config.brand_context,
                        main_offer: e.target.value,
                      },
                    })
                  }
                  placeholder="Ej. Mentoría 1:1 de 12 semanas"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Mecanismo CTA
                </label>
                <select
                  value={config.brand_context.cta_mechanism}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      brand_context: {
                        ...config.brand_context,
                        cta_mechanism: e.target.value as CtaMechanismOption,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  <option value="comment_to_dm">
                    Comment-to-DM (palabra clave)
                  </option>
                  <option value="link_bio">Enlace en la Bio</option>
                </select>
              </div>
            </div>

            <TagInput
              label="Palabras clave de DM"
              placeholder="Ej. SISTEMA, GUIA, AUDITORIA..."
              tags={config.brand_context.dm_keywords}
              onChange={(tags) =>
                setConfig({
                  ...config,
                  brand_context: {
                    ...config.brand_context,
                    dm_keywords: tags.map((t) => t.toUpperCase()),
                  },
                })
              }
              hint="Palabras que los usuarios comentarán o enviarán por DM."
            />

            {/* Knowledge Base Section */}
            <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/70 p-4 sm:p-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Tus temas clave / Base de conocimiento</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Indica de 3 a 5 temas o servicios sobre los que quieres educar.
                  Si no tienes documentos propios, usaremos esto para investigar
                  y crear tu base de conocimiento.
                </p>
              </div>

              <TagInput
                label="Temas o servicios clave (3 a 5)"
                placeholder="Ej. Estrategia digital, Clases de inglés, Diseño de interiores..."
                tags={config.knowledge_base?.key_topics ?? []}
                onChange={(tags) =>
                  setConfig({
                    ...config,
                    knowledge_base: {
                      raw_knowledge_notes:
                        config.knowledge_base?.raw_knowledge_notes ?? '',
                      key_topics: tags,
                    },
                  })
                }
                hint="Presiona Enter o coma después de cada tema."
              />

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  FAQs, lista de servicios o texto de referencia (opcional)
                </label>
                <textarea
                  rows={4}
                  value={config.knowledge_base?.raw_knowledge_notes ?? ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      knowledge_base: {
                        key_topics: config.knowledge_base?.key_topics ?? [],
                        raw_knowledge_notes: e.target.value,
                      },
                    })
                  }
                  placeholder="Pega aquí tus preguntas frecuentes, lista de servicios o productos, precios o notas clave para alimentar tu grilla..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                3. Cadencia Semanal y Pilares de Contenido
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configura el ritmo de publicación y la distribución de tus 4 pilares.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Posts en Feed / semana
                </label>
                <select
                  value={config.cadence_and_pillars.weekly_feed_frequency}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      cadence_and_pillars: {
                        ...config.cadence_and_pillars,
                        weekly_feed_frequency: Number(e.target.value) as 3 | 4 | 5,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  <option value={3}>3 publicaciones</option>
                  <option value={4}>4 publicaciones</option>
                  <option value={5}>5 publicaciones</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Trial Reels / semana
                </label>
                <input
                  type="number"
                  min={0}
                  max={7}
                  value={config.cadence_and_pillars.trial_reels_per_week}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      cadence_and_pillars: {
                        ...config.cadence_and_pillars,
                        trial_reels_per_week: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Reset de Stories
                </label>
                <select
                  value={config.cadence_and_pillars.stories_reset_day}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      cadence_and_pillars: {
                        ...config.cadence_and_pillars,
                        stories_reset_day: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Entrega de guiones en lote
                </label>
                <select
                  value={config.cadence_and_pillars.batch_video_scripts_day}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      cadence_and_pillars: {
                        ...config.cadence_and_pillars,
                        batch_video_scripts_day: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Días preferidos de publicación
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const active =
                    config.cadence_and_pillars.preferred_days.includes(
                      day.value
                    );
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => togglePreferredDay(day.value)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Los 4 Pilares de Contenido
                </label>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    totalPercentage === 100
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  Total: {totalPercentage}%{' '}
                  {totalPercentage !== 100 && '(ideal 100%)'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {config.cadence_and_pillars.pillars.map((pillar, idx) => (
                  <div
                    key={pillar.id || idx}
                    className="space-y-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] p-4"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={pillar.color || '#6366F1'}
                        onChange={(e) =>
                          updatePillar(idx, 'color', e.target.value)
                        }
                        className="h-7 w-7 cursor-pointer rounded border border-slate-300 dark:border-white/10 bg-transparent"
                        aria-label={`Color del pilar ${idx + 1}`}
                      />
                      <input
                        type="text"
                        value={pillar.name}
                        onChange={(e) =>
                          updatePillar(idx, 'name', e.target.value)
                        }
                        placeholder={`Pilar ${idx + 1}`}
                        className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] px-2.5 py-1.5 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={pillar.percentage}
                          onChange={(e) =>
                            updatePillar(
                              idx,
                              'percentage',
                              Number(e.target.value) || 0
                            )
                          }
                          className="w-16 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] px-2 py-1.5 text-right font-mono text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500/60"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">%</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <select
                        value={pillar.default_format}
                        onChange={(e) =>
                          updatePillar(idx, 'default_format', e.target.value)
                        }
                        className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/60"
                      >
                        {FORMAT_OPTIONS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={pillar.objective}
                        onChange={(e) =>
                          updatePillar(idx, 'objective', e.target.value)
                        }
                        placeholder="Objetivo del pilar"
                        className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-500 outline-none focus:border-indigo-500/60"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                4. Brand Kit Visual
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Colores y tipografías para mantener coherencia visual en carruseles y portadas.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {(
                [
                  ['primary', 'Primario'],
                  ['secondary', 'Secundario'],
                  ['accent', 'Acento'],
                  ['background', 'Fondo'],
                  ['text', 'Texto'],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] p-3"
                >
                  <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.visual_brand_kit.colors[key]}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          visual_brand_kit: {
                            ...config.visual_brand_kit,
                            colors: {
                              ...config.visual_brand_kit.colors,
                              [key]: e.target.value,
                            },
                          },
                        })
                      }
                      className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-slate-300 dark:border-white/10 bg-transparent"
                    />
                    <span className="font-mono text-xs uppercase text-slate-700 dark:text-slate-300">
                      {config.visual_brand_kit.colors[key]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tipografía de títulos
                </label>
                <input
                  type="text"
                  value={config.visual_brand_kit.typography.headings}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      visual_brand_kit: {
                        ...config.visual_brand_kit,
                        typography: {
                          ...config.visual_brand_kit.typography,
                          headings: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder="Ej. Inter, Plus Jakarta Sans, Space Grotesk"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tipografía de cuerpo
                </label>
                <input
                  type="text"
                  value={config.visual_brand_kit.typography.body}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      visual_brand_kit: {
                        ...config.visual_brand_kit,
                        typography: {
                          ...config.visual_brand_kit.typography,
                          body: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder="Ej. Inter, DM Sans, Roboto"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>
            </div>

            {/* Live Brand Kit Preview */}
            <div
              className="rounded-2xl border border-slate-200 dark:border-white/[0.1] p-5 transition-colors"
              style={{
                backgroundColor: config.visual_brand_kit.colors.background,
                color: config.visual_brand_kit.colors.text,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: config.visual_brand_kit.colors.accent,
                      color: '#FFFFFF',
                    }}
                  >
                    Vista previa Brand Kit
                  </span>
                  <h3 className="mt-2 text-lg font-bold">
                    {config.identity.display_name || 'Tu Marca'} (
                    {config.identity.ig_handle || '@tumarca'})
                  </h3>
                  <p className="mt-1 text-xs opacity-80">
                    Títulos: {config.visual_brand_kit.typography.headings} ·
                    Cuerpo: {config.visual_brand_kit.typography.body}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white"
                    style={{
                      backgroundColor: config.visual_brand_kit.colors.primary,
                    }}
                  >
                    Primario
                  </span>
                  <span
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white"
                    style={{
                      backgroundColor: config.visual_brand_kit.colors.secondary,
                    }}
                  >
                    Secundario
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {(step === 1 || step === STEPS.length) &&
          !config.identity.telegram_chat_id.trim() && (
            <div className="mt-5 flex flex-col justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {step === 1
                    ? 'Aún no has ingresado tu Chat ID de Telegram. Sin este dato no podremos enviarte tus piezas diarias.'
                    : 'Recordatorio: tu Chat ID de Telegram sigue vacío. Agrégalo en el Paso 1 para recibir tu contenido diario.'}
                </span>
              </div>
              {step === STEPS.length && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="shrink-0 self-start rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200 transition hover:bg-amber-500/25 sm:self-auto"
                >
                  Ir al Paso 1
                </button>
              )}
            </div>
          )}

        {submitError && (
          <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
            {submitError}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 dark:border-white/[0.08] pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1 || submitting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-white/[0.07] disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Anterior</span>
          </button>

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500"
            >
              <span>Siguiente</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitOnboarding}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Enviando configuración...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Enviar mi configuración →</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
