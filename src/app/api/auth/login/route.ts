import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyCredentials,
} from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: 'credentials' | 'code';
      email?: string;
      password?: string;
      accessCode?: string;
    };

    const mode = body.mode === 'code' ? 'code' : 'credentials';
    const user = verifyCredentials({
      mode,
      email: body.email,
      password: body.password,
      accessCode: body.accessCode,
    });

    if (!user) {
      return NextResponse.json(
        {
          error:
            mode === 'code'
              ? 'Código de acceso inválido.'
              : 'Correo o contraseña incorrectos.',
        },
        { status: 401 }
      );
    }

    const token = signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 200 });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Solicitud inválida.' },
      { status: 400 }
    );
  }
}
