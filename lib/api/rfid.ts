import { apiFetch } from '@/lib/api/client';
import type {
  AddRfidCardRequest,
  RfidCard,
  RfidEvent,
  RfidEventCountResponse,
  UpdateRfidCardRequest,
  WhitelistSyncResponse,
} from '@/type/api';

export function getRfidCards() {
  return apiFetch<RfidCard[]>('/api/rfid-cards');
}

export function addRfidCard(payload: AddRfidCardRequest) {
  return apiFetch<WhitelistSyncResponse>('/api/rfid-cards', {
    method: 'POST',
    body: payload,
  });
}

export function updateRfidCard(
  uid: string,
  payload: UpdateRfidCardRequest,
) {
  return apiFetch<WhitelistSyncResponse>(
    `/api/rfid-cards/${encodeURIComponent(uid)}`,
    { method: 'PATCH', body: payload },
  );
}

export function deleteRfidCard(uid: string) {
  return apiFetch<WhitelistSyncResponse>(
    `/api/rfid-cards/${encodeURIComponent(uid)}`,
    { method: 'DELETE' },
  );
}

export function getWhitelistSync() {
  return apiFetch<WhitelistSyncResponse>('/api/rfid-cards/sync');
}

export function resendWhitelist() {
  return apiFetch<WhitelistSyncResponse>('/api/rfid-cards/sync', {
    method: 'POST',
  });
}

export function getRfidEvents(limit?: number) {
  const qs = limit ? `?limit=${limit}` : '';

  return apiFetch<RfidEvent[]>(`/api/rfid-events${qs}`);
}

export function getRfidEventCount(from: Date) {
  return apiFetch<RfidEventCountResponse>(
    `/api/rfid-events/count?from=${encodeURIComponent(from.toISOString())}`,
  );
}
