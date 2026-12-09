import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase-server';

/**
 * Traspaso de propiedad de dispositivo entre usuarios.
 *
 * - GET ?email=x&direction=in|out → solicitudes pendientes
 * - POST { action: 'request', device_id, from_email, to_email }
 * - POST { action: 'accept' | 'reject', transfer_id, email }
 * - POST { action: 'cancel', transfer_id, email }
 *
 * La contraseña se verifica en la web antes de pedir el traspaso;
 * acá solo se valida que el solicitante sea el dueño actual.
 */

function norm(email: unknown): string {
  return String(email ?? '').trim().toLowerCase();
}

function emailOk(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = norm(searchParams.get('email'));
    const direction = searchParams.get('direction') === 'out' ? 'out' : 'in';
    if (!emailOk(email)) {
      return NextResponse.json({ error: 'email inválido' }, { status: 400 });
    }
    const sb = getSupabaseServerClient();
    const col = direction === 'out' ? 'from_email' : 'to_email';
    const { data, error } = await sb
      .from('device_transfers')
      .select('*')
      .eq(col, email)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ transfers: data ?? [] });
  } catch (error) {
    console.error('[device/transfer] GET', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro interno' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');
    const sb = getSupabaseServerClient();

    if (action === 'request') {
      const deviceId = String(body.device_id ?? '').trim();
      const fromEmail = norm(body.from_email);
      const toEmail = norm(body.to_email);
      if (!deviceId || !emailOk(fromEmail) || !emailOk(toEmail)) {
        return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
      }
      if (fromEmail === toEmail) {
        return NextResponse.json(
          { error: 'O destinatário deve ser outro usuário' },
          { status: 400 }
        );
      }
      const { data: device, error: devErr } = await sb
        .from('device_status')
        .select('device_id,user_email')
        .eq('device_id', deviceId)
        .maybeSingle();
      if (devErr) throw devErr;
      if (!device || norm(device.user_email) !== fromEmail) {
        return NextResponse.json(
          { error: 'Você não é o dono deste dispositivo' },
          { status: 403 }
        );
      }
      await sb
        .from('device_transfers')
        .update({ status: 'cancelled', decided_at: new Date().toISOString() })
        .eq('device_id', deviceId)
        .eq('status', 'pending');
      const { data, error } = await sb
        .from('device_transfers')
        .insert({ device_id: deviceId, from_email: fromEmail, to_email: toEmail })
        .select('*')
        .single();
      if (error) throw error;
      return NextResponse.json({ transfer: data }, { status: 201 });
    }

    if (action === 'accept' || action === 'reject') {
      const transferId = String(body.transfer_id ?? '').trim();
      const email = norm(body.email);
      if (!transferId || !emailOk(email)) {
        return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
      }
      const { data: transfer, error: tErr } = await sb
        .from('device_transfers')
        .select('*')
        .eq('id', transferId)
        .maybeSingle();
      if (tErr) throw tErr;
      if (!transfer || transfer.status !== 'pending') {
        return NextResponse.json({ error: 'Solicitud no disponible' }, { status: 404 });
      }
      if (norm(transfer.to_email) !== email) {
        return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
      }
      if (new Date(transfer.expires_at).getTime() < Date.now()) {
        await sb
          .from('device_transfers')
          .update({ status: 'cancelled', decided_at: new Date().toISOString() })
          .eq('id', transferId);
        return NextResponse.json({ error: 'Solicitud vencida' }, { status: 410 });
      }
      if (action === 'reject') {
        const { error } = await sb
          .from('device_transfers')
          .update({ status: 'rejected', decided_at: new Date().toISOString() })
          .eq('id', transferId);
        if (error) throw error;
        return NextResponse.json({ ok: true });
      }
      const { data: device, error: devErr } = await sb
        .from('device_status')
        .select('device_id,user_email')
        .eq('device_id', transfer.device_id)
        .maybeSingle();
      if (devErr) throw devErr;
      if (!device || norm(device.user_email) !== norm(transfer.from_email)) {
        return NextResponse.json(
          { error: 'El dueño ya cambió; solicitud obsoleta' },
          { status: 409 }
        );
      }
      const { error: updErr } = await sb
        .from('device_status')
        .update({
          user_email: norm(transfer.to_email),
          previous_user_email: norm(transfer.from_email),
          last_reassignment_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('device_id', transfer.device_id);
      if (updErr) throw updErr;
      const { error: doneErr } = await sb
        .from('device_transfers')
        .update({ status: 'accepted', decided_at: new Date().toISOString() })
        .eq('id', transferId);
      if (doneErr) throw doneErr;
      return NextResponse.json({ ok: true });
    }

    if (action === 'cancel') {
      const transferId = String(body.transfer_id ?? '').trim();
      const email = norm(body.from_email ?? body.email);
      if (!transferId || !emailOk(email)) {
        return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
      }
      const { data: transfer, error: tErr } = await sb
        .from('device_transfers')
        .select('*')
        .eq('id', transferId)
        .maybeSingle();
      if (tErr) throw tErr;
      if (!transfer || norm(transfer.from_email) !== email || transfer.status !== 'pending') {
        return NextResponse.json({ error: 'Sin permiso' }, { status: 403 });
      }
      const { error } = await sb
        .from('device_transfers')
        .update({ status: 'cancelled', decided_at: new Date().toISOString() })
        .eq('id', transferId);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acción desconocida' }, { status: 400 });
  } catch (error) {
    console.error('[device/transfer] POST', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro interno' },
      { status: 500 }
    );
  }
}
