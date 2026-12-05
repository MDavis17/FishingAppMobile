import { format, parseISO } from "date-fns";
import {
  formatCatchDate,
  formatCatchLength,
} from "features/analysis/utils/catchHistoryUtils";
import React, { useMemo, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import Svg, { Circle, Line } from "react-native-svg";
import { SpeciesCatchHistoryItem } from "types";

const CHART_HEIGHT = 140;
const CHART_PADDING = { left: 36, right: 12, top: 8, bottom: 28 };
const DOT_RADIUS = 5;
const PB_RADIUS = 7;
const HIT_SIZE = 28;

interface Props {
  catches: SpeciesCatchHistoryItem[];
  personalBestId: number | null;
  lengthUnit: string;
}

function yAxisConfig(peak: number): {
  maxValue: number;
  ticks: number[];
} {
  if (peak <= 0) {
    return { maxValue: 1, ticks: [0, 1] };
  }
  if (peak <= 4) {
    const ticks = Array.from({ length: peak + 1 }, (_, i) => i);
    return { maxValue: peak, ticks };
  }
  const noOfSections = 4;
  const stepValue = Math.max(1, Math.ceil(peak / noOfSections));
  const maxValue = stepValue * noOfSections;
  const ticks: number[] = [];
  for (let v = 0; v <= maxValue; v += stepValue) {
    ticks.push(v);
  }
  return { maxValue, ticks };
}

function hasNumericLength(length: number | null | undefined): length is number {
  return length != null && Number.isFinite(length);
}

function buildTimeRange(minMs: number, maxMs: number): {
  minMs: number;
  maxMs: number;
} {
  if (minMs === maxMs) {
    const halfDay = 12 * 60 * 60 * 1000;
    return { minMs: minMs - halfDay, maxMs: maxMs + halfDay };
  }
  return { minMs, maxMs };
}

function lengthToY(
  length: number,
  maxLength: number,
  plotHeight: number,
): number {
  if (maxLength <= 0) {
    return CHART_PADDING.top + plotHeight;
  }
  const ratio = length / maxLength;
  return CHART_PADDING.top + plotHeight * (1 - ratio);
}

function timeToX(
  ms: number,
  minMs: number,
  maxMs: number,
  plotLeft: number,
  plotWidth: number,
): number {
  const span = maxMs - minMs;
  if (span <= 0) {
    return plotLeft + plotWidth / 2;
  }
  const ratio = (ms - minMs) / span;
  return plotLeft + ratio * plotWidth;
}

function formatShortAxisDate(iso: string): string {
  return format(parseISO(iso), "MMM d");
}

export default function SpeciesCatchClusterChart({
  catches,
  personalBestId,
  lengthUnit,
}: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) {
      setWidth(w);
    }
  };

  const missingLengthCount = useMemo(
    () => catches.filter((c) => !hasNumericLength(c.length)).length,
    [catches],
  );

  const plottable = useMemo(
    () => catches.filter((c) => hasNumericLength(c.length)),
    [catches],
  );

  const scales = useMemo(() => {
    if (width <= 0 || plottable.length === 0) {
      return null;
    }

    const times = plottable.map((c) => parseISO(c.dateTime).getTime());
    const lengths = plottable.map((c) => c.length as number);
    const rawMinMs = Math.min(...times);
    const rawMaxMs = Math.max(...times);
    const { minMs, maxMs } = buildTimeRange(rawMinMs, rawMaxMs);
    const peakLength = Math.max(...lengths);
    const yAxis = yAxisConfig(peakLength);

    const plotLeft = CHART_PADDING.left;
    const plotWidth = width - CHART_PADDING.left - CHART_PADDING.right;
    const plotHeight =
      CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;

    const points = plottable.map((item) => {
      const ms = parseISO(item.dateTime).getTime();
      const length = item.length as number;
      return {
        item,
        isPersonalBest: personalBestId != null && item.id === personalBestId,
        x: timeToX(ms, minMs, maxMs, plotLeft, plotWidth),
        y: lengthToY(length, yAxis.maxValue, plotHeight),
      };
    });

    const minYear = new Date(minMs).getFullYear();
    const maxYear = new Date(maxMs).getFullYear();
    const yearLabels: { year: number; x: number }[] = [];
    if (minYear !== maxYear) {
      for (let year = minYear + 1; year <= maxYear; year++) {
        const janMs = new Date(year, 0, 1).getTime();
        if (janMs > minMs && janMs < maxMs) {
          yearLabels.push({
            year,
            x: timeToX(janMs, minMs, maxMs, plotLeft, plotWidth),
          });
        }
      }
    }

    const sortedByDate = [...plottable].sort(
      (a, b) =>
        parseISO(a.dateTime).getTime() - parseISO(b.dateTime).getTime(),
    );
    const firstIso = sortedByDate[0]?.dateTime;
    const lastIso = sortedByDate[sortedByDate.length - 1]?.dateTime;

    return {
      points,
      yAxis,
      plotLeft,
      plotWidth,
      plotHeight,
      minMs,
      maxMs,
      yearLabels,
      firstIso,
      lastIso,
    };
  }, [width, plottable, personalBestId]);

  const selectedCatch = useMemo(() => {
    if (selectedId == null) {
      return null;
    }
    return plottable.find((c) => c.id === selectedId) ?? null;
  }, [plottable, selectedId]);

  const hitOrder = useMemo(() => {
    if (!scales) {
      return [];
    }
    return [...scales.points].sort((a, b) => a.y - b.y);
  }, [scales]);

  const primary = theme.colors.primary;
  const gridColor = theme.colors.surfaceVariant;
  const muted = theme.colors.onSurfaceVariant;
  const dotFill = theme.colors.primaryContainer;

  if (plottable.length === 0) {
    return (
      <View style={styles.container}>
        <Text variant="bodySmall" style={[styles.emptyMessage, { color: muted }]}>
          No catches with length recorded to plot.
        </Text>
        {missingLengthCount > 0 ? (
          <Text variant="bodySmall" style={[styles.caption, { color: muted }]}>
            {`${missingLengthCount} catch${missingLengthCount === 1 ? "" : "es"} omitted (no length).`}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container} onLayout={onLayout}>
      {width > 0 && scales ? (
        <>
          <Text style={[styles.yUnit, { color: muted }]}>{lengthUnit}</Text>
          <View style={styles.chartWrap}>
            <Svg width={width} height={CHART_HEIGHT}>
              {scales.yAxis.ticks.map((tick) => {
                const y = lengthToY(tick, scales.yAxis.maxValue, scales.plotHeight);
                return (
                  <Line
                    key={`grid-${tick}`}
                    x1={CHART_PADDING.left}
                    y1={y}
                    x2={width - CHART_PADDING.right}
                    y2={y}
                    stroke={gridColor}
                    strokeWidth={1}
                  />
                );
              })}

              {scales.points.map(({ item, isPersonalBest, x, y }) => {
                const selected = selectedId === item.id;
                const r = isPersonalBest ? PB_RADIUS : DOT_RADIUS;
                return (
                  <Circle
                    key={item.id}
                    cx={x}
                    cy={y}
                    r={selected ? r + 1 : r}
                    fill={isPersonalBest ? primary : dotFill}
                    stroke={primary}
                    strokeWidth={selected ? 2.5 : isPersonalBest ? 2 : 1.5}
                    opacity={isPersonalBest ? 1 : 0.85}
                  />
                );
              })}
            </Svg>

            {scales.yAxis.ticks.map((tick) => {
              const y = lengthToY(tick, scales.yAxis.maxValue, scales.plotHeight);
              return (
                <Text
                  key={`ylabel-${tick}`}
                  style={[styles.yLabel, { top: y - 8, color: muted }]}
                >
                  {tick}
                </Text>
              );
            })}

            {scales.firstIso ? (
              <Text
                style={[
                  styles.xLabel,
                  {
                    left: CHART_PADDING.left,
                    top: CHART_HEIGHT - CHART_PADDING.bottom + 4,
                    color: muted,
                  },
                ]}
              >
                {formatShortAxisDate(scales.firstIso)}
              </Text>
            ) : null}

            {scales.lastIso ? (
              <Text
                style={[
                  styles.xLabelEnd,
                  {
                    right: CHART_PADDING.right,
                    top: CHART_HEIGHT - CHART_PADDING.bottom + 4,
                    color: muted,
                  },
                ]}
              >
                {formatShortAxisDate(scales.lastIso)}
              </Text>
            ) : null}

            {scales.yearLabels.map(({ year, x }) => (
              <Text
                key={`year-${year}`}
                style={[
                  styles.yearLabel,
                  {
                    left: x - 14,
                    top: CHART_HEIGHT - CHART_PADDING.bottom + 18,
                    color: muted,
                  },
                ]}
              >
                {String(year)}
              </Text>
            ))}

            {hitOrder.map(({ item, x, y }) => (
              <Pressable
                key={`hit-${item.id}`}
                accessibilityRole="button"
                accessibilityLabel="Select catch on chart"
                hitSlop={4}
                onPress={() =>
                  setSelectedId((prev) =>
                    prev === item.id ? null : item.id,
                  )
                }
                style={[
                  styles.hitTarget,
                  {
                    left: x - HIT_SIZE / 2,
                    top: y - HIT_SIZE / 2,
                    width: HIT_SIZE,
                    height: HIT_SIZE,
                  },
                ]}
              />
            ))}
          </View>

          {selectedCatch ? (
            <Text variant="bodySmall" style={styles.callout}>
              {`${formatCatchDate(selectedCatch.dateTime)} · ${formatCatchLength(selectedCatch.length, lengthUnit)}`}
            </Text>
          ) : (
            <Text variant="bodySmall" style={[styles.calloutHint, { color: muted }]}>
              Tap a point for catch details
            </Text>
          )}

          {missingLengthCount > 0 ? (
            <Text variant="bodySmall" style={[styles.caption, { color: muted }]}>
              {`${missingLengthCount} catch${missingLengthCount === 1 ? "" : "es"} omitted (no length).`}
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 8,
    marginRight: 20,
    paddingTop: 4,
  },
  chartWrap: {
    position: "relative",
    minHeight: CHART_HEIGHT,
  },
  yLabel: {
    position: "absolute",
    left: 0,
    width: CHART_PADDING.left - 4,
    fontSize: 10,
    textAlign: "right",
  },
  yUnit: {
    width: CHART_PADDING.left - 4,
    fontSize: 9,
    textAlign: "right",
    marginBottom: 2,
  },
  xLabel: {
    position: "absolute",
    fontSize: 10,
  },
  xLabelEnd: {
    position: "absolute",
    fontSize: 10,
    textAlign: "right",
  },
  yearLabel: {
    position: "absolute",
    width: 28,
    fontSize: 9,
    textAlign: "center",
    opacity: 0.85,
  },
  hitTarget: {
    position: "absolute",
  },
  callout: {
    textAlign: "center",
    marginTop: 4,
  },
  calloutHint: {
    textAlign: "center",
    marginTop: 4,
    opacity: 0.7,
  },
  caption: {
    textAlign: "center",
    marginTop: 4,
    opacity: 0.75,
  },
  emptyMessage: {
    textAlign: "center",
    paddingVertical: 24,
    opacity: 0.8,
  },
});