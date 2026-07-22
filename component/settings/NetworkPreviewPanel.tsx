import {
  ArrowRight,
  Cpu,
  Database,
  RadioTower,
  Server,
} from 'lucide-react';

import type { NetworkSettings } from '@/type/settings';

interface NetworkPreviewPanelProps {
  network: NetworkSettings;
}

const nodes = [
  {
    label: 'ESP32 Node',
    icon: Cpu,
  },
  {
    label: 'MQTT Broker',
    icon: RadioTower,
  },
  {
    label: 'Backend API',
    icon: Server,
  },
  {
    label: 'Database',
    icon: Database,
  },
];

export default function NetworkPreviewPanel({
  network,
}: NetworkPreviewPanelProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#091225] p-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">
          UCA SABO IoT Program Preview
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Current logical communication flow.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        {nodes.map(({ label, icon: Icon }, index) => (
          <div
            key={label}
            className="contents"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-slate-800 bg-[#0d1729] p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10">
                <Icon className="h-4 w-4 text-cyan-400" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-300">
                  {label}
                </p>

                <p className="mt-1 wrap-anywhere text-[11px] text-slate-600">
                  {label === 'MQTT Broker'
                    ? `${network.mqttHost}:${network.mqttPort}`
                    : label === 'Backend API'
                      ? network.backendHost
                      : 'Connected'}
                </p>
              </div>
            </div>

            {index < nodes.length - 1 && (
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 lg:block" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}