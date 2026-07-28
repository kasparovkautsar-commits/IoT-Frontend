import { apiFetch, ApiError } from '@/lib/api/client';
import type {
  CommandStatusResponse,
  DeviceState,
  DeviceSummary,
  HealthResponse,
  RelayCommandHistoryItem,
  RelayCommandResponse,
  TelemetryQuery,
  TelemetryRecord,
} from '@/type/api';

export function getHealth() {
  return apiFetch<HealthResponse>('/api/health');
}

export function getDevices() {
  return apiFetch<DeviceSummary[]>('/api/devices');
}

export async function getDeviceState(
  deviceId: string,
): Promise<DeviceState | null> {
  try {
    return await apiFetch<DeviceState>(
      `/api/devices/${deviceId}/state`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export function getDeviceTelemetry(
  deviceId: string,
  query: TelemetryQuery = {},
) {
  const params = new URLSearchParams();

  if (query.from) params.set('from', query.from);
  if (query.to) params.set('to', query.to);
  if (query.limit) params.set('limit', String(query.limit));

  const qs = params.toString();

  return apiFetch<TelemetryRecord[]>(
    `/api/devices/${deviceId}/telemetry${qs ? `?${qs}` : ''}`,
  );
}

export function postRelay(deviceId: string, state: boolean) {
  return apiFetch<RelayCommandResponse>(
    `/api/devices/${deviceId}/relay`,
    { method: 'POST', body: { state } },
  );
}

export function getCommand(commandId: string) {
  return apiFetch<CommandStatusResponse>(
    `/api/commands/${commandId}`,
  );
}

export function getRelayCommandHistory(
  deviceId: string,
  limit?: number,
) {
  const qs = limit ? `?limit=${limit}` : '';

  return apiFetch<RelayCommandHistoryItem[]>(
    `/api/devices/${deviceId}/relay-commands${qs}`,
  );
}
