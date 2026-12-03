"use client";

import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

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
