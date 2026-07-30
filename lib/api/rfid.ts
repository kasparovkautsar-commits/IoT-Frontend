import { apiFetch } from '@/lib/api/client';
import type {
  AddRfidCardRequest,
  RfidCard,
  RfidEvent,
  UpdateRfidCardRequest,
} from '@/type/api';

export function getRfidCards() {
  return apiFetch<RfidCard[]>('/api/rfid-cards');
}

export function addRfidCard(payload: AddRfidCardRequest) {
  return apiFetch<void>('/api/rfid-cards', {
    method: 'POST',
    body: payload,
  });
}

export function updateRfidCard(
  uid: string,
  payload: UpdateRfidCardRequest,
) {
  return apiFetch<void>(
    `/api/rfid-cards/${encodeURIComponent(uid)}`,
    { method: 'PATCH', body: payload },
  );
}

export function deleteRfidCard(uid: string) {
  return apiFetch<void>(
    `/api/rfid-cards/${encodeURIComponent(uid)}`,
    { method: 'DELETE' },
  );
}

export function getRfidEvents(limit?: number) {
  const qs = limit ? `?limit=${limit}` : '';

  return apiFetch<RfidEvent[]>(`/api/rfid-events${qs}`);
}
