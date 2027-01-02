'use client';

import { useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Hash,
  MessageSquareText,
  Sparkles,
  X,
} from 'lucide-react';
import type { ContentStatus, GridItem } from '@/types/portal';

interface GridItemModalProps {
  item: GridItem | null;
  pillarColor: string;
  onClose: () => void;
}

const STATUS_STYLES: Record<ContentStatus, string> = {
  Pendiente:
    'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  Aprobado:
    'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
  Publicado:
    'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
};

export function GridItemModal({
  item,
  pillarColor,
  onClose,
}: GridItemModalProps) {
  const [copiedCopy, setCopiedCopy] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);

  if (!item) return null;

  async function copyText(text: string, type: 'copy' | 'tags') {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'copy') {
        setCopiedCopy(true);
        setTimeout(() => setCopiedCopy(false), 2000);
      } else {
        setCopiedTags(true);
        setTimeout(() => setCopiedTags(false), 2000);
      }
    } catch {
      // Ignorar errores de portapapeles
    }
  }

  const slides = Array.isArray(item.script_or_slides)
    ? item.script_or_slides
    : item.script_or_slides
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#0F131D]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 dark:border-white/[0.08] sm:p-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: pillarColor }}
              >
                {item.pillar}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-200">
                {item.format}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  STATUS_STYLES[item.status]
                }`}
              >
                {item.status}
              </span>
            </div>

            <h2 className="text-lg font-semibold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {item.topic}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                {item.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                {item.suggested_time} hrs
              </span>
              {item.cta_keyword && (
                <span className="inline-flex items-center gap-1.5 font-mono text-indigo-700 dark:text-indigo-300">
                  <MessageSquareText className="h-3.5 w-3.5" />
                  DM: {item.cta_keyword}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            aria-label="Cerrar panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Hook 3s */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gancho de 3 segundos (Hook)
            </span>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-900 dark:text-white">
              “{item.hook_3s}”
            </p>
          </div>

          {/* Guion o estructura de láminas */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Guion / Estructura de Láminas
            </h3>
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#0B0E14]">
              {slides.length > 0 ? (
                slides.map((line, idx) => (
                  <div key={idx} className="flex gap-3 text-sm text-slate-800 dark:text-slate-200">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-100 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-white/[0.06] dark:text-indigo-300">
                      {idx + 1}
                    </span>
                    <p className="leading-relaxed">{line}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  Sin estructura detallada cargada.
                </p>
              )}
            </div>
          </div>

          {/* Copy / Caption */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Copy para Instagram
              </h3>
              <button
                type="button"
                onClick={() => void copyText(item.caption, 'copy')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
              >
                {copiedCopy ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>¡Copy copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-slate-200">
              {item.caption}
            </div>
          </div>

          {/* 5 Hashtags SEO */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Hash className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                5 Hashtags SEO
              </h3>
              {item.hashtags.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    void copyText(item.hashtags.join(' '), 'tags')
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                >
                  {copiedTags ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      <span>Copiados</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {item.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-indigo-700 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-indigo-300"
                >
                  {tag.startsWith('#') ? tag : `#${tag}`}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
