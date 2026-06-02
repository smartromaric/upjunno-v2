import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Palette, Typography } from '@/constants/theme';

let RNMapView: any = null;
let RNMarker: any = null;
let RNPolyline: any = null;

if (Platform.OS !== 'web') {
  try {
    const maps = require('react-native-maps');
    RNMapView = maps.default;
    RNMarker = maps.Marker;
    RNPolyline = maps.Polyline;
  } catch {
    // Not available
  }
}

interface MapProps {
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers?: Array<{
    id: string;
    coordinate: { latitude: number; longitude: number };
    title?: string;
    color?: string;
  }>;
  polyline?: Array<{ latitude: number; longitude: number }>;
  polylineColor?: string;
  showsUserLocation?: boolean;
  onRegionChangeComplete?: (region: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }) => void;
  style?: any;
  children?: React.ReactNode;
}

export const MapViewComponent = forwardRef(function MapViewComponent({
  initialRegion,
  markers = [],
  polyline,
  polylineColor = Palette.primary,
  showsUserLocation = true,
  onRegionChangeComplete,
  style,
  children,
}: MapProps, ref: any) {
  const mapRef = useRef<any>(null);

  useImperativeHandle(ref, () => ({
    animateToRegion: (region: any, duration?: number) => {
      mapRef.current?.animateToRegion(region, duration);
    },
  }));

  if (!RNMapView) {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>Carte Maps</Text>
        <Text style={styles.fallbackSub}>
          {initialRegion.latitude.toFixed(3)}°N, {Math.abs(initialRegion.longitude).toFixed(3)}°W
        </Text>
        {children}
      </View>
    );
  }

  return (
    <RNMapView
      ref={mapRef}
      style={[StyleSheet.absoluteFillObject, style]}
      initialRegion={initialRegion}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={false}
      onRegionChangeComplete={onRegionChangeComplete}
    >
      {markers.map((m: any) => (
        <RNMarker
          key={m.id}
          coordinate={m.coordinate}
          title={m.title}
          pinColor={m.color}
        />
      ))}
      {polyline && polyline.length > 1 && (
        <RNPolyline
          coordinates={polyline}
          strokeColor={polylineColor}
          strokeWidth={4}
        />
      )}
    </RNMapView>
  );
});

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    backgroundColor: '#E8F0E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    ...Typography.caption,
    color: Palette.gray500,
  },
  fallbackSub: {
    ...Typography.small,
    color: Palette.gray400,
    marginTop: 4,
  },
});
