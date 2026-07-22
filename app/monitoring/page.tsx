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

const voltageData = [
  228, 234, 236, 233, 234, 227, 229, 228, 234, 235,
  234, 233, 238, 227, 232, 224, 229, 233, 231, 237,
  233, 228, 223, 222, 230, 224,
];

const currentPowerData = [
  230, 1420, 260, 730, 1280, 540, 1050, 610, 1220,
  270, 1290, 790, 1370, 1510, 1180, 1160, 330, 250,
  1270, 460, 1400, 1110, 930, 680,
];

const frequencyData = [
  50.02, 49.96, 49.98, 50.01, 50.05, 49.99,
  49.94, 50.03, 50.01, 50.07, 50.02, 49.98,
  49.97, 50.08, 50.01, 50.05, 50.07, 50.02,
  50.07, 50.03, 50.04, 50.02, 49.93, 50.02,
];

const timeLabels = [
  "04:41 AM",
  "04:45 AM",
  "04:49 AM",
  "04:53 AM",
  "04:57 AM",
  "05:01 AM",
];

export default function MonitoringPage() {
  return (
    <DashboardLayout>
      <main className="min-h-screen bg-[#091225] px-5 py-4 text-slate-100 md:px-6">
        <section className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricGauge
            title="Voltage"
            value={228.4}
            unit="V"
            minimumLabel={0}
            maximumLabel={250}
            percentage={(228.4 / 250) * 100}
            accentColor="#06b6d4"
            icon={<Zap className="h-4 w-4" />}
          />

          <MetricGauge
            title="Current"
            value={6.2}
            unit="A"
            minimumLabel={0}
            maximumLabel={20}
            percentage={(6.2 / 20) * 100}
            accentColor="#4ade80"
            icon={<Activity className="h-4 w-4" />}
          />

          <MetricGauge
            title="Power"
            value={1416}
            unit="W"
            minimumLabel={0}
            maximumLabel={5000}
            percentage={(1416 / 5000) * 100}
            accentColor="#0ea5e9"
            icon={<Gauge className="h-4 w-4" />}
          />

          <MetricGauge
            title="Frequency"
            value={50.02}
            unit="Hz"
            minimumLabel={45}
            maximumLabel={65}
            percentage={(50.02 / 65) * 100}
            accentColor="#22d3ee"
            icon={<Waves className="h-4 w-4" />}
          />
        </section>

        <section className="space-y-4">
          <AreaChartPanel
            title="Voltage History"
            data={voltageData}
            minimumValue={200}
            maximumValue={250}
            yAxisLabels={[250, 240, 230, 220, 210, 200]}
            xAxisLabels={timeLabels}
            strokeColor="#06b6d4"
            fillColor="#06b6d4"
          />

          <AreaChartPanel
            title="Current & Power Consumption"
            data={currentPowerData}
            minimumValue={0}
            maximumValue={1600}
            yAxisLabels={[
              1600,
              1400,
              1200,
              1000,
              800,
              600,
              400,
              200,
              0,
            ]}
            xAxisLabels={timeLabels}
            strokeColor="#0ea5e9"
            fillColor="#0ea5e9"
          />

          <StepChartPanel
            title="Frequency Stability"
            data={frequencyData}
            minimumValue={49.8}
            maximumValue={50.2}
            yAxisLabels={[50.2, 50.1, 50.0, 49.9, 49.8]}
            xAxisLabels={timeLabels}
            strokeColor="#5eead4"
          />
        </section>

        <div className="mt-4 flex items-center justify-end gap-2 text-xs text-slate-500">
          <Radio className="h-3.5 w-3.5 text-emerald-400" />

          <span>Live monitoring data</span>
        </div>
      </main>
    </DashboardLayout>
  );
}