import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import type { BrandConfig } from '@/types/portal';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const adminChatId = process.env.ADMIN_TELEGRAM_CHAT_ID;

  if (!botToken || !adminChatId) {
    return NextResponse.json(
      {
        error:
          'Faltan variables de entorno de administración (TELEGRAM_BOT_TOKEN o ADMIN_TELEGRAM_CHAT_ID).',
      },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as Partial<BrandConfig>;
    if (!body || !body.identity || !body.brand_context) {
      return NextResponse.json(
        { error: 'El payload de configuración es inválido.' },
        { status: 400 }
      );
    }

    const clientId = user.clientId;
    const normalizedConfig: BrandConfig = {
      ...(body as BrandConfig),
      client_id: clientId,
      updated_at: new Date().toISOString(),
    };

    const keyTopics = normalizedConfig.knowledge_base?.key_topics ?? [];
    const hasNotes = Boolean(
      normalizedConfig.knowledge_base?.raw_knowledge_notes?.trim()
    );

    const summaryLines = [
      `🚀 <b>Nuevo Onboarding Recibido — ${escapeHtml(clientId)}</b>`,
      '',
      `👤 <b>Marca:</b> ${escapeHtml(normalizedConfig.identity.display_name || clientId)} (${escapeHtml(normalizedConfig.identity.ig_handle || '')})`,
      `🏷 <b>Nicho:</b> <code>${escapeHtml(normalizedConfig.identity.niche)}</code> | 👥 <b>Tamaño:</b> <code>${escapeHtml(normalizedConfig.identity.account_size)}</code>`,
      `🌍 <b>Timezone:</b> <code>${escapeHtml(normalizedConfig.identity.timezone)}</code>`,
      `💬 <b>Telegram Cliente:</b> <code>${escapeHtml(normalizedConfig.identity.telegram_chat_id || 'No indicado')}</code>`,
      '',
      `🎯 <b>Oferta principal:</b> ${escapeHtml(normalizedConfig.brand_context.main_offer || 'No indicada')}`,
      `🔑 <b>DM Keywords:</b> ${escapeHtml((normalizedConfig.brand_context.dm_keywords || []).join(', ') || 'N/A')}`,
      `📚 <b>Temas clave (Base de conocimiento):</b> ${escapeHtml(keyTopics.join(', ') || 'No indicados')}`,
      `📝 <b>Notas / FAQs pegadas:</b> ${hasNotes ? 'Sí (ver JSON adjunto)' : 'No'}`,
    ];

    // 1. Enviar mensaje resumen al administrador
    const msgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: adminChatId,
          text: summaryLines.join('\n'),
          parse_mode: 'HTML',
        }),
      }
    );

    if (!msgRes.ok) {
      const errText = await msgRes.text();
      console.error('Telegram sendMessage error:', msgRes.status, errText);
      return NextResponse.json(
        { error: 'No se pudo enviar el resumen al administrador en Telegram.' },
        { status: 502 }
      );
    }

    const msgData = await msgRes.json();

    // 2. Enviar archivo adjunto brand_config_<client_id>.json
    const jsonString = JSON.stringify(normalizedConfig, null, 2);
    const fileName = `brand_config_${clientId}.json`;
    const formData = new FormData();
    formData.append('chat_id', adminChatId);
    formData.append(
      'document',
      new Blob([jsonString], { type: 'application/json' }),
      fileName
    );
    formData.append(
      'caption',
      `Configuración completa de ${normalizedConfig.identity.ig_handle || clientId}`
    );

    const docRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendDocument`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!docRes.ok) {
      const errText = await docRes.text();
      console.error('Telegram sendDocument error:', docRes.status, errText);
      return NextResponse.json(
        { error: 'Se envió el resumen, pero falló el adjunto JSON en Telegram.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        messageId: msgData?.result?.message_id ?? null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in /api/submit-onboarding:', error);
    return NextResponse.json(
      { error: 'Error interno al enviar la configuración.' },
      { status: 500 }
    );
  }
}
