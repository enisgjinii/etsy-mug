"use client";

import { Group, Rect, Line, Text as KonvaText } from "react-konva";
import {
    LAYOUT_WIDTH_MM,
    LAYOUT_HEIGHT_MM,
    BLEED_MM,
    SAFE_MARGIN_MM,
    HANDLE_ZONE_START_MM,
    HANDLE_ZONE_END_MM,
    DIELINE_COLORS,
} from "@/lib/types";

interface DielineOverlayProps {
    scale?: number;
}

/**
 * Professional dieline overlay component for print production.
 * Renders industry-standard guide marks:
 * - Cut line (trim edge)
 * - Safe zone (important content boundary)
 * - Bleed area indicator
 * - Handle obstruction zone
 * - Registration marks
 * - Dimension rulers
 * - Color calibration bars
 */
export function DielineOverlay({ scale = 1 }: DielineOverlayProps) {
    const strokeWidth = 0.5 / scale; // Consistent visual stroke width

    return (
        <Group listening={false}>
            {/* Bleed Area Indicator (dashed, outside cut line) */}
            <Rect
                x={-BLEED_MM}
                y={-BLEED_MM}
                width={LAYOUT_WIDTH_MM + BLEED_MM * 2}
                height={LAYOUT_HEIGHT_MM + BLEED_MM * 2}
                stroke={DIELINE_COLORS.bleedArea}
                strokeWidth={strokeWidth}
                dash={[3, 2]}
            />

            {/* Cut Line (solid, at exact trim edge) */}
            <Rect
                x={0}
                y={0}
                width={LAYOUT_WIDTH_MM}
                height={LAYOUT_HEIGHT_MM}
                stroke={DIELINE_COLORS.cutLine}
                strokeWidth={strokeWidth * 1.5}
            />

            {/* Safe Zone (dashed, inside cut line) */}
            <Rect
                x={SAFE_MARGIN_MM}
                y={SAFE_MARGIN_MM}
                width={LAYOUT_WIDTH_MM - SAFE_MARGIN_MM * 2}
                height={LAYOUT_HEIGHT_MM - SAFE_MARGIN_MM * 2}
                stroke={DIELINE_COLORS.safeZone}
                strokeWidth={strokeWidth}
                dash={[4, 3]}
            />

            {/* Handle Obstruction Zone (shaded band) */}
            <Rect
                x={HANDLE_ZONE_START_MM}
                y={0}
                width={HANDLE_ZONE_END_MM - HANDLE_ZONE_START_MM}
                height={LAYOUT_HEIGHT_MM}
                fill={DIELINE_COLORS.handleZone}
            />
            {/* Handle zone label */}
            <KonvaText
                x={HANDLE_ZONE_START_MM + 2}
                y={LAYOUT_HEIGHT_MM / 2 - 4}
                text="HANDLE ZONE"
                fontSize={6}
                fontFamily="monospace"
                fill="rgba(255, 0, 0, 0.5)"
                rotation={0}
            />

            {/* Registration Marks - All four corners */}
            <RegistrationMark x={-BLEED_MM - 3} y={-BLEED_MM - 3} size={5} strokeWidth={strokeWidth} />
            <RegistrationMark x={LAYOUT_WIDTH_MM + BLEED_MM + 3} y={-BLEED_MM - 3} size={5} strokeWidth={strokeWidth} />
            <RegistrationMark x={-BLEED_MM - 3} y={LAYOUT_HEIGHT_MM + BLEED_MM + 3} size={5} strokeWidth={strokeWidth} />
            <RegistrationMark x={LAYOUT_WIDTH_MM + BLEED_MM + 3} y={LAYOUT_HEIGHT_MM + BLEED_MM + 3} size={5} strokeWidth={strokeWidth} />

            {/* Dimension Rulers - Top */}
            <DimensionRuler
                x={0}
                y={-BLEED_MM - 8}
                length={LAYOUT_WIDTH_MM}
                direction="horizontal"
                strokeWidth={strokeWidth}
            />

            {/* Dimension Rulers - Left */}
            <DimensionRuler
                x={-BLEED_MM - 8}
                y={0}
                length={LAYOUT_HEIGHT_MM}
                direction="vertical"
                strokeWidth={strokeWidth}
            />

            {/* Color Calibration Bars */}
            <ColorBars
                x={LAYOUT_WIDTH_MM + BLEED_MM + 5}
                y={10}
                barWidth={4}
                barHeight={10}
            />

            {/* Dimension Labels */}
            <KonvaText
                x={LAYOUT_WIDTH_MM / 2 - 15}
                y={-BLEED_MM - 15}
                text={`${LAYOUT_WIDTH_MM}mm`}
                fontSize={5}
                fontFamily="monospace"
                fill={DIELINE_COLORS.ruler}
            />
            <KonvaText
                x={-BLEED_MM - 20}
                y={LAYOUT_HEIGHT_MM / 2 - 3}
                text={`${LAYOUT_HEIGHT_MM}mm`}
                fontSize={5}
                fontFamily="monospace"
                fill={DIELINE_COLORS.ruler}
                rotation={-90}
            />
        </Group>
    );
}

/** Registration crosshair mark for alignment */
function RegistrationMark({
    x,
    y,
    size,
    strokeWidth,
}: {
    x: number;
    y: number;
    size: number;
    strokeWidth: number;
}) {
    return (
        <Group>
            {/* Horizontal line */}
            <Line
                points={[x - size / 2, y, x + size / 2, y]}
                stroke={DIELINE_COLORS.registrationMark}
                strokeWidth={strokeWidth}
            />
            {/* Vertical line */}
            <Line
                points={[x, y - size / 2, x, y + size / 2]}
                stroke={DIELINE_COLORS.registrationMark}
                strokeWidth={strokeWidth}
            />
            {/* Circle */}
            <Line
                points={(() => {
                    const points: number[] = [];
                    const radius = size / 3;
                    for (let i = 0; i <= 32; i++) {
                        const angle = (i / 32) * Math.PI * 2;
                        points.push(x + Math.cos(angle) * radius);
                        points.push(y + Math.sin(angle) * radius);
                    }
                    return points;
                })()}
                stroke={DIELINE_COLORS.registrationMark}
                strokeWidth={strokeWidth}
                closed
            />
        </Group>
    );
}

/** Ruler with tick marks for dimensions */
function DimensionRuler({
    x,
    y,
    length,
    direction,
    strokeWidth,
}: {
    x: number;
    y: number;
    length: number;
    direction: "horizontal" | "vertical";
    strokeWidth: number;
}) {
    const tickSpacing = 10; // Every 10mm
    const majorTickSpacing = 50; // Every 50mm
    const tickSize = 2;
    const majorTickSize = 3;

    const ticks = [];
    for (let i = 0; i <= length; i += tickSpacing) {
        const isMajor = i % majorTickSpacing === 0;
        const size = isMajor ? majorTickSize : tickSize;

        if (direction === "horizontal") {
            ticks.push(
                <Line
                    key={i}
                    points={[x + i, y, x + i, y + size]}
                    stroke={DIELINE_COLORS.ruler}
                    strokeWidth={strokeWidth}
                />
            );
            if (isMajor && i > 0 && i < length) {
                ticks.push(
                    <KonvaText
                        key={`label-${i}`}
                        x={x + i - 3}
                        y={y + size + 1}
                        text={`${i}`}
                        fontSize={3}
                        fontFamily="monospace"
                        fill={DIELINE_COLORS.ruler}
                    />
                );
            }
        } else {
            ticks.push(
                <Line
                    key={i}
                    points={[x, y + i, x + size, y + i]}
                    stroke={DIELINE_COLORS.ruler}
                    strokeWidth={strokeWidth}
                />
            );
            if (isMajor && i > 0 && i < length) {
                ticks.push(
                    <KonvaText
                        key={`label-${i}`}
                        x={x + size + 1}
                        y={y + i - 1.5}
                        text={`${i}`}
                        fontSize={3}
                        fontFamily="monospace"
                        fill={DIELINE_COLORS.ruler}
                    />
                );
            }
        }
    }

    // Main ruler line
    const mainLine =
        direction === "horizontal" ? (
            <Line
                points={[x, y, x + length, y]}
                stroke={DIELINE_COLORS.ruler}
                strokeWidth={strokeWidth}
            />
        ) : (
            <Line
                points={[x, y, x, y + length]}
                stroke={DIELINE_COLORS.ruler}
                strokeWidth={strokeWidth}
            />
        );

    return (
        <Group>
            {mainLine}
            {ticks}
        </Group>
    );
}

/** CMYK Color calibration bars */
function ColorBars({
    x,
    y,
    barWidth,
    barHeight,
}: {
    x: number;
    y: number;
    barWidth: number;
    barHeight: number;
}) {
    const colors = [
        "#00FFFF", // Cyan
        "#FF00FF", // Magenta
        "#FFFF00", // Yellow
        "#000000", // Black (Key)
        "#FF0000", // Red
        "#00FF00", // Green
        "#0000FF", // Blue
        "#FFFFFF", // White
    ];

    return (
        <Group>
            {colors.map((color, i) => (
                <Rect
                    key={i}
                    x={x}
                    y={y + i * barHeight}
                    width={barWidth}
                    height={barHeight}
                    fill={color}
                    stroke="#333333"
                    strokeWidth={0.2}
                />
            ))}
            <KonvaText
                x={x}
                y={y - 5}
                text="CMYK"
                fontSize={3}
                fontFamily="monospace"
                fill={DIELINE_COLORS.ruler}
            />
        </Group>
    );
}
