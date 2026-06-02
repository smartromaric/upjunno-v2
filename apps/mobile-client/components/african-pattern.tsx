import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Palette } from '@/constants/theme';

/**
 * Fond décoratif avec motifs géométriques africains
 * Utilise des View RN pour créer un pattern subtil qui se fond dans le design.
 * Inspiré des motifs Adinkra (Ghana/CIV) et Kente.
 */

interface AfricanPatternProps {
  color?: string;
  opacity?: number;
  style?: any;
}

function DiamondShape({ size, color, x, y }: { size: number; color: string; x: number; y: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        transform: [{ rotate: '45deg' }],
        borderWidth: 1.5,
        borderColor: color,
        borderRadius: 2,
      }}
    />
  );
}

function CrossPattern({ size, color, x, y }: { size: number; color: string; x: number; y: number }) {
  return (
    <View style={{ position: 'absolute', left: x, top: y }}>
      <View style={{ width: size, height: 1.5, backgroundColor: color, position: 'absolute', top: size / 2 }} />
      <View style={{ width: 1.5, height: size, backgroundColor: color, position: 'absolute', left: size / 2 }} />
    </View>
  );
}

function DotGrid({ color, x, y }: { color: string; x: number; y: number }) {
  return (
    <View style={{ position: 'absolute', left: x, top: y, flexDirection: 'row', gap: 6 }}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={{ gap: 6 }}>
          {[0, 1, 2].map((col) => (
            <View
              key={col}
              style={{
                width: 3,
                height: 3,
                borderRadius: 1.5,
                backgroundColor: color,
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function ZigzagLine({ color, x, y, width: w }: { color: string; x: number; y: number; width: number }) {
  const segments = Math.floor(w / 12);
  return (
    <View style={{ position: 'absolute', left: x, top: y, flexDirection: 'row' }}>
      {Array.from({ length: segments }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: 6,
            borderRightWidth: 6,
            borderBottomWidth: i % 2 === 0 ? 8 : 0,
            borderTopWidth: i % 2 !== 0 ? 8 : 0,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: i % 2 === 0 ? color : 'transparent',
            borderTopColor: i % 2 !== 0 ? color : 'transparent',
          }}
        />
      ))}
    </View>
  );
}

function ConcentricCircle({ color, x, y, size }: { color: string; x: number; y: number; size: number }) {
  return (
    <View style={{ position: 'absolute', left: x, top: y, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.2, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, borderWidth: 1.2, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: size * 0.25, height: size * 0.25, borderRadius: size * 0.125, backgroundColor: color }} />
        </View>
      </View>
    </View>
  );
}

export function AfricanPattern({ color = Palette.primary, opacity = 0.06, style }: AfricanPatternProps) {
  const patternColor = color;

  return (
    <View style={[styles.container, { opacity }, style]} pointerEvents="none">
      {/* Row 1 */}
      <DiamondShape size={18} color={patternColor} x={20} y={15} />
      <CrossPattern size={14} color={patternColor} x={80} y={30} />
      <DotGrid color={patternColor} x={150} y={10} />
      <ConcentricCircle color={patternColor} x={230} y={20} size={22} />
      <DiamondShape size={12} color={patternColor} x={310} y={25} />

      {/* Row 2 */}
      <ZigzagLine color={patternColor} x={10} y={65} width={100} />
      <ConcentricCircle color={patternColor} x={130} y={55} size={18} />
      <DiamondShape size={20} color={patternColor} x={200} y={60} />
      <CrossPattern size={12} color={patternColor} x={270} y={55} />
      <DotGrid color={patternColor} x={330} y={60} />

      {/* Row 3 */}
      <DotGrid color={patternColor} x={40} y={100} />
      <DiamondShape size={15} color={patternColor} x={110} y={105} />
      <ZigzagLine color={patternColor} x={160} y={110} width={80} />
      <ConcentricCircle color={patternColor} x={280} y={95} size={20} />

      {/* Row 4 */}
      <ConcentricCircle color={patternColor} x={15} y={145} size={16} />
      <CrossPattern size={16} color={patternColor} x={90} y={150} />
      <DiamondShape size={14} color={patternColor} x={170} y={148} />
      <DotGrid color={patternColor} x={240} y={142} />
      <ZigzagLine color={patternColor} x={300} y={155} width={70} />

      {/* Row 5 */}
      <ZigzagLine color={patternColor} x={30} y={195} width={90} />
      <DiamondShape size={22} color={patternColor} x={155} y={190} />
      <CrossPattern size={10} color={patternColor} x={230} y={195} />
      <ConcentricCircle color={patternColor} x={300} y={185} size={24} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
});
