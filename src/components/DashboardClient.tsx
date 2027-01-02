'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  LayoutGrid,
  List,
  MessageSquareText,
  Send,
  SlidersHorizontal,
  Sparkles,
  Video,
} from 'lucide-react';
import { GridItemModal } from '@/components/GridItemModal';
import type {
  BrandConfig,
  ContentStatus,
  GridItem,
  MonthlyGrid,
} from '@/types/portal';

const DAY_EN_TO_ES: Record<string, string> = {
  Monday: 'Lunes',
  Tuesday: 'Martes',
  Wednesday: 'Miércoles',
  Thursday: 'Jueves',
  Friday: 'Viernes',
  Saturday: 'Sábado',
  Sunday: 'Domingo',
};

const DAY_EVERY_ES: Record<string, string> = {
  Monday: 'Todos los lunes',
  Tuesday: 'Todos los martes',
  Wednesday: 'Todos los miércoles',
  Thursday: 'Todos los jueves',
  Friday: 'Todos los viernes',
  Saturday: 'Todos los sábados',
  Sunday: 'Todos los domingos',
};

interface DashboardClientProps {
  clientId: string;
}

const DEFAULT_PILLAR_COLORS: Record<string, string> = {
  Educación: '#6366F1',
  Atracción: '#3B82F6',
  Conexión: '#A855F7',
  Oferta: '#10B981',
};

const STATUS_BADGE: Record<ContentStatus, string> = {
  Pendiente:
    'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-700 dark:text-amber-300',
  Aprobado:
    'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-600 dark:text-indigo-300',
  Publicado:
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-700 dark:text-emerald-300',
};

const SAMPLE_DEMO_ITEMS: GridItem[] = [
  {
    id: 'demo-1',
    date: '2027-01-04',
    day_name: 'Lunes',
    suggested_time: '18:30',
    pillar: 'Educación',
    format: 'Carrusel 4:5',
    topic: '3 errores que frenan tu alcance orgánico en 2027',
    hook_3s: 'Si tus Reels se quedan en 200 vistas, estás cometiendo el error #2.',
    cta_keyword: 'SISTEMA',
    status: 'Aprobado',
    script_or_slides: [
      'Lámina 1 (Portada): 3 errores que frenan tu alcance orgánico.',
      'Lámina 2: Error #1 — Hablarle a todo el mundo sin nicho claro.',
      'Lámina 3: Error #2 — No tener un gancho visual en los primeros 3s.',
      'Lámina 4: Error #3 — Publicar sin mecanismo de conversión a DM.',
      'Lámina 5 (CTA): Comenta SISTEMA y te envío la plantilla.',
    ],
    caption:
      'La mayoría cree que necesita publicar 3 veces al día para crecer.\n\nLa realidad: necesitas 4 piezas estratégicas a la semana con retención y un CTA claro a DM.\n\nComenta "SISTEMA" y te paso nuestra estructura paso a paso.',
    hashtags: [
      '#marketingdigital',
      '#estrategiadecontenido',
      '#crecimientoeninstagram',
      '#marcapersonal',
      '#zenithwebcraft',
    ],
  },
  {
    id: 'demo-2',
    date: '2027-01-06',
    day_name: 'Miércoles',
    suggested_time: '12:00',
    pillar: 'Atracción',
    format: 'Trial Reel',
    topic: 'Cómo validar ganchos virales sin quemar tu feed principal',
    hook_3s: 'El botón oculto de Instagram que duplica tu alcance en frío.',
    cta_keyword: 'TRIAL',
    status: 'Pendiente',
    script_or_slides: [
      '0-3s: Toma frontal con texto grande: "El botón que duplica tu alcance".',
      '3-15s: Explica qué es un Trial Reel y cómo testea audiencias nuevas.',
      '15-25s: Muestra 2 métricas clave: retención a 3s y compartidos.',
      '25-30s: CTA directo: Comenta TRIAL para recibir 5 hooks listos.',
    ],
    caption:
      'Los Trial Reels te permiten probar ideas con personas que aún no te siguen.\n\nGuarda este video y comenta TRIAL si quieres nuestra lista de ganchos.',
    hashtags: [
      '#trialreels',
      '#instagramtips',
      '#contenidoviral',
      '#creadoresdecontenido',
      '#estrategiadigital',
    ],
  },
  {
    id: 'demo-3',
    date: '2027-01-08',
    day_name: 'Viernes',
    suggested_time: '19:00',
    pillar: 'Oferta',
    format: 'Reel',
    topic: 'De seguidores pasivos a reuniones agendadas por DM',
    hook_3s: 'Así convertimos 14 comentarios en 6 llamadas calificadas en 48h.',
    cta_keyword: 'GRID',
    status: 'Pendiente',
    script_or_slides: [
      '0-3s: Gancho con resultado real y prueba en pantalla.',
      '3-18s: Desglosa el flujo: Reel educativo → Palabra clave → DM automatizado.',
      '18-30s: Invitación a implementar el sistema con Zenith Studio Portal.',
    ],
    caption:
      'No necesitas 100K seguidores para facturar con Instagram.\n\nNecesitas un embudo claro desde tu contenido hasta tu DM.\n\nComenta GRID para ver cómo lo implementamos.',
    hashtags: [
      '#ventasporinstagram',
      '#embudodeventas',
      '#negociosdigitales',
      '#b2bmarketing',
      '#commenttodm',
    ],
  },
  {
    id: 'demo-4',
    date: '2027-01-09',
    day_name: 'Sábado',
    suggested_time: '10:30',
    pillar: 'Conexión',
    format: 'Reset',
    topic: 'Reset semanal de Stories + detrás de cámaras',
    hook_3s: 'Hoy reiniciamos las Stories para preparar la semana.',
    cta_keyword: 'RESET',
    status: 'Publicado',
    script_or_slides: [
      'Story 1: Deja expirar las stories anteriores (Reset limpio).',
      'Story 2: Encuesta rápida sobre el mayor reto de la semana.',
      'Story 3: Caja de preguntas abierta para responder en video.',
    ],
    caption:
      'Sábado de Reset en Stories: limpiamos el canal para arrancar la próxima semana con máxima interacción.',
    hashtags: [
      '#storiesinstagram',
      '#comunidad',
      '#marcapersonal',
      '#detrasdecamaras',
      '#estrategiaig',
    ],
  },
];

export function DashboardClient({ clientId }: DashboardClientProps) {
  const [brandConfig, setBrandConfig] = useState<BrandConfig | null>(null);
  const [grid, setGrid] = useState<MonthlyGrid | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [pillarFilter, setPillarFilter] = useState<string>('Todos');
  const [selectedItem, setSelectedItem] = useState<GridItem | null>(null);
  const [previewSample, setPreviewSample] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadClientData() {
      setLoading(true);
      try {
        const [brandRes, gridRes] = await Promise.allSettled([
          fetch(
            `/data/clients/${encodeURIComponent(clientId)}/brand_config.json`,
            { cache: 'no-store' }
          ),
          fetch(
            `/data/clients/${encodeURIComponent(clientId)}/monthly_grid.json`,
            { cache: 'no-store' }
          ),
        ]);

        if (!active) return;

        if (brandRes.status === 'fulfilled' && brandRes.value.ok) {
          const b = (await brandRes.value.json()) as BrandConfig;
          setBrandConfig(b);
        }

        if (gridRes.status === 'fulfilled' && gridRes.value.ok) {
          const g = (await gridRes.value.json()) as MonthlyGrid;
          setGrid(g);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadClientData();
    return () => {
      active = false;
    };
  }, [clientId]);

  const pillarColorMap = useMemo(() => {
    const map: Record<string, string> = { ...DEFAULT_PILLAR_COLORS };
    brandConfig?.cadence_and_pillars?.pillars?.forEach((p) => {
      if (p.name && p.color) {
        map[p.name] = p.color;
      }
    });
    return map;
  }, [brandConfig]);

  const activeItems = useMemo(() => {
    const base = previewSample ? SAMPLE_DEMO_ITEMS : grid?.items || [];
    if (pillarFilter === 'Todos') return base;
    return base.filter((item) => item.pillar === pillarFilter);
  }, [grid, pillarFilter, previewSample]);

  const isEmpty =
    !previewSample && (!grid || !Array.isArray(grid.items) || grid.items.length === 0);

  const pillars = brandConfig?.cadence_and_pillars?.pillars || [];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#111622]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-2xl border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#111622]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Brand Summary */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-0.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                {brandConfig?.identity?.ig_handle || `@${clientId}`}
              </span>
              {grid?.month && (
                <span className="rounded-full border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] px-2.5 py-0.5 text-xs text-slate-700 dark:text-slate-300">
                  {grid.month}
                </span>
              )}
              {previewSample && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Modo vista previa demo
                </span>
              )}
            </div>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {brandConfig?.identity?.display_name || clientId} · Grilla Mensual
            </h1>
          </div>

          {/* Pillars summary */}
          {pillars.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pillars.map((p) => (
                <div
                  key={p.id || p.name}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B0E14] px-3 py-1.5 text-xs"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        p.color || pillarColorMap[p.name] || '#6366F1',
                    }}
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">{p.name}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {p.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Telegram Automatic Deliveries Card */}
      {brandConfig && (
        <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.06] pb-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                <Send className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Tus entregas automáticas por Telegram
                  </h2>
                  {brandConfig.identity?.telegram_chat_id?.trim() ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Telegram conectado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      Pendiente de vincular
                    </span>
                  )}
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Globe className="h-3.5 w-3.5 text-slate-500" />
                  <span>Zona horaria activa:</span>
                  <code className="rounded bg-slate-100 dark:bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {brandConfig.identity?.timezone || 'UTC'}
                  </code>
                </p>
              </div>
            </div>

            <a
              href="https://t.me/zwc_radar_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Abrir bot @zwc_radar_bot</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/80 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Publicaciones en Feed</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                {(brandConfig.cadence_and_pillars?.preferred_days || [])
                  .map((d) => DAY_EN_TO_ES[d] || d)
                  .join(', ') || 'Sin definir'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Recibes el álbum PNG listo + copy y hashtags ese mismo día.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/80 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-300">
                <Video className="h-3.5 w-3.5" />
                <span>Lote semanal de guiones (Reels)</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                {DAY_EVERY_ES[
                  brandConfig.cadence_and_pillars?.batch_video_scripts_day || ''
                ] ||
                  brandConfig.cadence_and_pillars?.batch_video_scripts_day ||
                  'Todos los domingos'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Resumen con los hooks y guiones para grabar la semana siguiente.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-slate-50 dark:bg-[#0B0E14]/80 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-purple-700 dark:text-purple-300">
                <Clock className="h-3.5 w-3.5" />
                <span>Recordatorio de Stories</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                {DAY_EVERY_ES[
                  brandConfig.cadence_and_pillars?.stories_reset_day || ''
                ] ||
                  brandConfig.cadence_and_pillars?.stories_reset_day ||
                  'Todos los sábados'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Pausa de 24h en Stories para reiniciar el alcance algorítmico.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {isEmpty ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-white/[0.12] bg-white/80 dark:bg-white dark:bg-[#111622]/70 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <CalendarDays className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
            Tu grilla mensual está en preparación
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Aún no hay publicaciones cargadas en{' '}
            <code className="rounded bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
              /public/data/clients/{clientId}/monthly_grid.json
            </code>
            . Completa tu onboarding para generar tu configuración de marca o
            vuelve pronto.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Ir a Onboarding</span>
            </Link>
            <button
              type="button"
              onClick={() => setPreviewSample(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-slate-900 dark:text-white"
            >
              <Eye className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span>Ver ejemplo interactivo</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Controls Bar */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {['Todos', ...pillars.map((p) => p.name)].map((pillarName) => (
                <button
                  key={pillarName}
                  type="button"
                  onClick={() => setPillarFilter(pillarName)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    pillarFilter === pillarName
                      ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {pillarName}
                </button>
              ))}
              {previewSample && (
                <button
                  type="button"
                  onClick={() => setPreviewSample(false)}
                  className="ml-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 transition hover:bg-amber-500/20"
                >
                  Salir de vista previa
                </button>
              )}
            </div>

            <div className="inline-flex self-start rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-1">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === 'calendar'
                    ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Calendario</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === 'list'
                    ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Lista por Día</span>
              </button>
            </div>
          </div>

          {/* Grid / List */}
          {viewMode === 'calendar' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {activeItems.map((item) => {
                const color = pillarColorMap[item.pillar] || '#6366F1';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-4 text-left transition hover:-translate-y-0.5 hover:border-indigo-500/40 hover:bg-slate-50 dark:hover:bg-[#151B2B]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {item.pillar}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {item.day_name ? `${item.day_name} · ` : ''}
                          {item.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                          {item.suggested_time}
                        </span>
                      </div>

                      <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:text-indigo-200">
                        {item.topic}
                      </h3>

                      <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B0E14] p-2.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          <Sparkles className="h-3 w-3" />
                          Hook 3s
                        </span>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-700 dark:text-slate-300">
                          “{item.hook_3s}”
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 dark:border-white/[0.06] pt-3 text-xs">
                      <span className="rounded-md border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] px-2 py-0.5 font-medium text-slate-700 dark:text-slate-300">
                        {item.format}
                      </span>
                      {item.cta_keyword && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-600 dark:text-indigo-300">
                          <MessageSquareText className="h-3 w-3" />
                          {item.cta_keyword}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {activeItems.map((item) => {
                const color = pillarColorMap[item.pillar] || '#6366F1';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="group flex w-full flex-col justify-between gap-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111622] p-4 text-left transition hover:border-indigo-500/40 hover:bg-slate-50 dark:hover:bg-[#151B2B] sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {item.date} · {item.suggested_time}
                        </span>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {item.pillar}
                        </span>
                        <span className="rounded-md border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                          {item.format}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:text-indigo-200 sm:text-base">
                        {item.topic}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Hook: “{item.hook_3s}”
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {item.cta_keyword && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs text-indigo-600 dark:text-indigo-300">
                          <MessageSquareText className="h-3.5 w-3.5" />
                          {item.cta_keyword}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          STATUS_BADGE[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      <GridItemModal
        item={selectedItem}
        pillarColor={
          selectedItem
            ? pillarColorMap[selectedItem.pillar] || '#6366F1'
            : '#6366F1'
        }
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
