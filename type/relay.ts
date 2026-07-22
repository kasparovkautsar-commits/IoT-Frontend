export type RelayPowerState = 'on' | 'off';

export type RelayConnectionState =
  | 'connected'
  | 'disconnected';

export type RelaySystemState =
  | 'online'
  | 'offline';

export type RelayProtectionState =
  | 'armed'
  | 'disarmed';

export type RelayBadgeStatus =
  | RelayPowerState
  | RelayConnectionState
  | RelaySystemState
  | RelayProtectionState
  | 'engaged'
  | 'standby';

export type RelayEventKind =
  | 'automation'
  | 'maintenance'
  | 'restore';

export interface RelayDevice {
  nodeId: string;
  location: string;
  relayState: RelayPowerState;
  systemState: RelaySystemState;
  interlockEngaged: boolean;
  protectionState: RelayProtectionState;
  lastActivation: string;
  activationDuration: string;
}

export interface RelayEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  kind: RelayEventKind;
}