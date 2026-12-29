'use client';

import {
  Activity,
  Gauge,
  Radio,
  Waves,
  Zap,
} from "lucide-react";

import DashboardLayout from "../../component/layout/DashboardLayout";
import AreaChartPanel from "../../component/monitoring/AreaChartPanel";
import MetricGauge from "../../component/monitoring/MetricGauge";
import StepChartPanel from "../../component/monitoring/StepChartPanel";
import { useDeviceContext } from "@/lib/deviceContext";
import { useDeviceState } from "@/hooks/useDeviceState";
import { useDeviceTelemetry } from "@/hooks/useDeviceTelemetry";
import type { TelemetryRecord } from "@/type/api";

const TELEMETRY_LIMIT = 50;
const MAX_AXIS_LABELS = 6;

function formatTimeLabel(iso: string | null) {
  if (!iso) return "--:--";

  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildSeries(
  records: TelemetryRecord[],
  selector: (record: TelemetryRecord) => number | null,
) {
  // Telemetry comes back newest-first; charts read left-to-right chronologically.
  const chronological = [...records].reverse();

  return chronological.reduce<{ values: number[]; times: string[] }>(
    (series, record) => {
      const value = selector(record);

      if (value == null) {
        return series;
      }

      series.values.push(value);
      series.times.push(formatTimeLabel(record.receivedAt));

      return series;
    },
    { values: [], times: [] },
  );
}

function sampleLabels(times: string[], maxLabels: number) {
  if (times.length === 0) {
    return [];
  }

  const step = Math.max(
    1,
    Math.ceil(times.length / maxLabels),
  );

  return times.filter((_, index) => index % step === 0);
}

export default function MonitoringPage() {
  const { selectedDeviceId } = useDeviceContext();
  const { state } = useDeviceState(selectedDeviceId);
  const { records } = useDeviceTelemetry(selectedDeviceId, {
    limit: TELEMETRY_LIMIT,
  });

  const voltageSeries = buildSeries(records, (r) => r.voltageB);
  const currentSeries = buildSeries(records, (r) => r.currentB);
  const powerSeries = buildSeries(records, (r) => r.powerB);
  const frequencySeries = buildSeries(records, (r) => r.frequencyB);

  const voltageValue = state?.voltageB ?? null;
  const currentValue = state?.currentB ?? null;
  const powerValue = state?.powerB ?? null;
  const frequencyValue = state?.frequencyB ?? null;

  return (
    <DashboardLayout>
      <main className="min-h-screen bg-[#091225] px-5 py-4 text-slate-100 md:px-6">
        <section className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricGauge
            title="Voltage"
            value={voltageValue}
            unit="V"
            minimumLabel={0}
            maximumLabel={250}
            percentage={((voltageValue ?? 0) / 250) * 100}
            accentColor="#06b6d4"
            icon={<Zap className="h-4 w-4" />}
          />

          <MetricGauge
            title="Current"
            value={currentValue}
            unit="A"
            minimumLabel={0}
            maximumLabel={20}
            percentage={((currentValue ?? 0) / 20) * 100}
            accentColor="#4ade80"
            icon={<Activity className="h-4 w-4" />}
          />

          <MetricGauge
            title="Power"
            value={powerValue}
            unit="W"
            minimumLabel={0}
            maximumLabel={5000}
            percentage={((powerValue ?? 0) / 5000) * 100}
            accentColor="#0ea5e9"
            icon={<Gauge className="h-4 w-4" />}
          />

          <MetricGauge
            title="Frequency"
            value={frequencyValue}
            unit="Hz"
            minimumLabel={45}
            maximumLabel={65}
            percentage={((frequencyValue ?? 0) / 65) * 100}
            accentColor="#22d3ee"
            icon={<Waves className="h-4 w-4" />}
          />
        </section>

        <section className="space-y-4">
          <AreaChartPanel
            title="Voltage History"
            data={voltageSeries.values}
            minimumValue={200}
            maximumValue={250}
            yAxisLabels={[250, 240, 230, 220, 210, 200]}
            xAxisLabels={sampleLabels(
              voltageSeries.times,
              MAX_AXIS_LABELS,
            )}
            strokeColor="#06b6d4"
            fillColor="#06b6d4"
          />

          <AreaChartPanel
            title="Current & Power Consumption"
            data={powerSeries.values}
            minimumValue={0}
            maximumValue={5000}
            yAxisLabels={[5000, 4000, 3000, 2000, 1000, 0]}
            xAxisLabels={sampleLabels(
              powerSeries.times,
              MAX_AXIS_LABELS,
            )}
            strokeColor="#0ea5e9"
            fillColor="#0ea5e9"
          />

          <StepChartPanel
            title="Frequency Stability"
            data={frequencySeries.values}
            minimumValue={49.8}
            maximumValue={50.2}
            yAxisLabels={[50.2, 50.1, 50.0, 49.9, 49.8]}
            xAxisLabels={sampleLabels(
              frequencySeries.times,
              MAX_AXIS_LABELS,
            )}
            strokeColor="#5eead4"
          />
        </section>

        {currentSeries.values.length === 0 &&
          powerSeries.values.length === 0 && (
            <p className="mt-4 text-center text-xs text-slate-500">
              Current/power history belum tersedia — firmware belum
              mengirim field ini.
            </p>
          )}

        <div className="mt-4 flex items-center justify-end gap-2 text-xs text-slate-500">
          <Radio className="h-3.5 w-3.5 text-emerald-400" />

          <span>Live monitoring data</span>
        </div>
      </main>
    </DashboardLayout>
  );
}
