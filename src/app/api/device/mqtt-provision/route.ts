import { NextResponse } from 'next/server';
import {
  allowProvisionAttempt,
  bearerMatchesAnonKey,
  callLightsailProvisioner,
  isMasterDeviceId,
  loadClaimedMaster,
  macMatchesClaimed,
  normalizeMac,
} from '@/lib/mqtt-provision';

/**
 * Alta MQTT do Master ja claimed em Supabase.
 * O ESP chama depois de register_device_with_email.
 * Nao logar mqtt_pass.
 */
export async function POST(request: Request) {
  try {
    if (!bearerMatchesAnonKey(request.headers.get('authorization'))) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const deviceId = String(body.device_id || '')
      .trim()
      .toUpperCase();
    const macAddress = normalizeMac(String(body.mac_address || ''));
    const mqttPass = String(body.mqtt_pass || '');

    if (!isMasterDeviceId(deviceId)) {
      return NextResponse.json({ error: 'device_id invalido' }, { status: 400 });
    }
    if (!macAddress) {
      return NextResponse.json({ error: 'mac_address invalido' }, { status: 400 });
    }
    if (mqttPass.length < 6) {
      return NextResponse.json({ error: 'mqtt_pass invalido' }, { status: 400 });
    }
    if (!allowProvisionAttempt(deviceId)) {
      return NextResponse.json({ error: 'rate limit' }, { status: 429 });
    }

    const claimed = await loadClaimedMaster(deviceId);
    if (!claimed.ok) {
      return NextResponse.json({ error: claimed.error }, { status: claimed.status });
    }
    if (!macMatchesClaimed(macAddress, claimed.device.mac_address)) {
      return NextResponse.json({ error: 'mac_address nao confere' }, { status: 403 });
    }

    const provisioned = await callLightsailProvisioner({
      deviceId,
      mqttPass,
    });
    if (!provisioned.ok) {
      console.error('[mqtt-provision] provisioner', provisioned.error);
      return NextResponse.json(
        { error: provisioned.error },
        { status: provisioned.status }
      );
    }

    console.log(
      `[mqtt-provision] ok device=${deviceId} created=${provisioned.created ? 1 : 0}`
    );
    return NextResponse.json({
      success: true,
      device_id: deviceId,
      created: Boolean(provisioned.created),
    });
  } catch (error) {
    console.error('[mqtt-provision]', error instanceof Error ? error.message : 'error');
    return NextResponse.json({ error: 'erro interno' }, { status: 500 });
  }
}
