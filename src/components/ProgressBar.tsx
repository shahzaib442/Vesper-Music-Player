import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { formatDuration } from '../utils/format';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';

interface ProgressBarProps {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
  qualityLabel?: string;
}

export function ProgressBar({
  position,
  duration,
  onSeek,
  qualityLabel,
}: ProgressBarProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragRatio, setDragRatio] = useState(0);

  const barRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const widthRef = useRef(0);
  const pageXRef = useRef(0);
  const durationRef = useRef(duration);
  const onSeekRef = useRef(onSeek);
  durationRef.current = duration;
  onSeekRef.current = onSeek;

  const measureBar = useCallback(() => {
    barRef.current?.measureInWindow((x, _y, w) => {
      if (w > 0) {
        pageXRef.current = x;
        widthRef.current = w;
      }
    });
  }, []);

  const ratioFromPageX = (pageX: number) => {
    if (widthRef.current <= 0) return 0;
    return Math.min(1, Math.max(0, (pageX - pageXRef.current) / widthRef.current));
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e: GestureResponderEvent) => {
          const px = e.nativeEvent.pageX;
          measureBar();
          setIsDragging(true);
          setDragRatio(ratioFromPageX(px));
        },
        onPanResponderMove: (e: GestureResponderEvent) => {
          setDragRatio(ratioFromPageX(e.nativeEvent.pageX));
        },
        onPanResponderRelease: (e: GestureResponderEvent) => {
          const ratio = ratioFromPageX(e.nativeEvent.pageX);
          setDragRatio(ratio);
          setIsDragging(false);
          if (durationRef.current > 0) {
            onSeekRef.current(ratio * durationRef.current);
          }
        },
        onPanResponderTerminate: () => {
          setIsDragging(false);
        },
      }),
    [measureBar]
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    widthRef.current = w;
    setWidth(w);
    requestAnimationFrame(measureBar);
  };

  const ratio = isDragging
    ? dragRatio
    : duration > 0
      ? Math.min(1, Math.max(0, position / duration))
      : 0;

  const displayPosition = isDragging ? ratio * duration : position;
  const fillWidth = width * ratio;

  return (
    <View style={styles.container}>
      <View
        ref={barRef}
        collapsable={false}
        style={styles.touchArea}
        onLayout={onLayout}
        {...panResponder.panHandlers}
      >
        <View
          pointerEvents="none"
          style={[
            styles.track,
            { backgroundColor: colors.surfaceContainerHighest },
          ]}
        >
          <View
            pointerEvents="none"
            style={[
              styles.fill,
              {
                width: fillWidth,
                backgroundColor: colors.primaryContainer,
              },
            ]}
          />
        </View>
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              left: Math.max(0, Math.min(width - 14, fillWidth - 7)),
              backgroundColor: colors.primary,
              transform: [{ scale: isDragging ? 1.25 : 1 }],
            },
          ]}
        />
      </View>

      <View style={styles.labels}>
        <Text style={[TYPOGRAPHY.monoSm, { color: colors.onSurfaceVariant }]}>
          {formatDuration(displayPosition)}
        </Text>
        {qualityLabel ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
          >
            <Text style={[TYPOGRAPHY.monoSm, { color: colors.secondary }]}>
              {qualityLabel}
            </Text>
          </View>
        ) : null}
        <Text style={[TYPOGRAPHY.monoSm, { color: colors.onSurfaceVariant }]}>
          {formatDuration(duration)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  touchArea: {
    height: 36,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: RADIUS.full,
  },
  labels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xxs,
  },
  badge: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
});
