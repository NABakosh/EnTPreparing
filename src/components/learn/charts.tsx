"use client";

import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LabelProps } from "recharts";

const AXIS = { fontSize: 13, fill: "var(--muted-foreground)" };
/* подписи значений — от руки, как в тетради */
const HAND = { fontFamily: "var(--font-caveat)", fontSize: 22, fontWeight: 700 };
const tooltipStyle = { borderRadius: 8, border: "1px solid var(--border)", boxShadow: "0 18px 40px -22px var(--paper-shadow)", background: "var(--popover)", color: "var(--popover-foreground)", fontSize: 13, fontWeight: 600 };

/** Динамика баллов: линия красной ручкой, точки-кружки, значения подписаны от руки. */
export function ScoreLine({ data, max, valueLabel }: { data: { label: string; score: number }[]; max: number; valueLabel: string }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 28, right: 20, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: "var(--ink)", strokeWidth: 2 }} tickMargin={8} padding={{ left: 24, right: 24 }} />
          <YAxis domain={[0, max]} tick={AXIS} tickLine={false} axisLine={false} width={44} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, valueLabel]} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} />
          <Line type="linear" dataKey="score" stroke="var(--pen)" strokeWidth={3} strokeLinecap="round" dot={{ r: 6, stroke: "var(--pen)", strokeWidth: 3, fill: "var(--card)" }} activeDot={{ r: 7, fill: "var(--pen)", stroke: "var(--pen)" }}>
            <LabelList dataKey="score" position="top" offset={12} style={{ ...HAND, fill: "var(--ink)" }} />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Процент верных по категориям: горизонтальные столбцы (подписи длинные — так читаются на телефоне). */
export function PctBars({ data, valueLabel }: { data: { name: string; pct: number }[]; valueLabel: string }) {
  const h = Math.max(160, data.length * 44 + 30);
  return (
    <div className="w-full" style={{ height: h }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barCategoryGap={12}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={AXIS} tickLine={false} axisLine={false} unit="%" />
          <YAxis type="category" dataKey="name" tick={AXIS} tickLine={false} axisLine={false} width={130} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, valueLabel]} cursor={{ fill: "var(--muted)" }} />
          <Bar dataKey="pct" fill="var(--ink)" radius={[0, 3, 3, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

type WeekPoint = { label: string; pct: number | null; total: number };

/**
 * Динамика % верных по неделям. Подписаны только первая и последняя точки — те же «было → стало»,
 * что в сводке над графиком; остальные значения во всплывающей подсказке.
 */
export function WeeklyPctLine({ data, valueLabel }: { data: WeekPoint[]; valueLabel: string }) {
  const filled = data.map((d, i) => (d.pct === null ? -1 : i)).filter((i) => i >= 0);
  const edge = new Set([filled[0], filled.at(-1)]);
  const label = ({ x, y, value, index }: LabelProps) =>
    edge.has(index as number) && value !== null && value !== undefined ? (
      <text x={Number(x)} y={Number(y) - 14} textAnchor="middle" style={{ ...HAND, fill: "var(--ink)" }}>{`${value}%`}</text>
    ) : null;
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 30, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: "var(--ink)", strokeWidth: 2 }} tickMargin={8} padding={{ left: 18, right: 18 }} interval="preserveStartEnd" />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={AXIS} tickLine={false} axisLine={false} width={48} unit="%" />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v === null || v === undefined ? "—" : `${v}%`, valueLabel]} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} />
          <Line type="linear" dataKey="pct" connectNulls stroke="var(--pen)" strokeWidth={3} strokeLinecap="round" dot={{ r: 5, stroke: "var(--pen)", strokeWidth: 3, fill: "var(--card)" }} activeDot={{ r: 7, fill: "var(--pen)", stroke: "var(--pen)" }}>
            <LabelList dataKey="pct" content={label} />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Сколько заданий решено за неделю — отдельный график (одна шкала на график). */
export function WeeklyCountBars({ data, valueLabel }: { data: WeekPoint[]; valueLabel: string }) {
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 20, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: "var(--ink)", strokeWidth: 2 }} tickMargin={8} interval="preserveStartEnd" />
          <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} width={48} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, valueLabel]} cursor={{ fill: "var(--muted)" }} />
          <Bar dataKey="total" fill="var(--ink)" radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
