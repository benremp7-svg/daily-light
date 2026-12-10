import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import {
  BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetBackgroundProps, BottomSheetModal, BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from './ui';
import { alpha } from './tokens';

export type SheetHandle = { open: () => void; close: () => void };

/** Frosted-glass bottom sheet. Content scrolls; pass snapPoints for fixed heights. */
export const Sheet = forwardRef<SheetHandle, { children: React.ReactNode; snapPoints?: (string | number)[]; onClose?: () => void }>(
  ({ children, snapPoints, onClose }, ref) => {
    const t = useTheme();
    const insets = useSafeAreaInsets();
    const reduced = useReducedMotion();
    const m = useRef<BottomSheetModal>(null);
    useImperativeHandle(ref, () => ({ open: () => m.current?.present(), close: () => m.current?.dismiss() }));

    const Background = useCallback(
      ({ style }: BottomSheetBackgroundProps) => (
        <View style={[style, { borderRadius: 28, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: t.line }]}>
          <BlurView intensity={60} tint={t.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(t.surface, 0.82) }]} />
        </View>
      ),
      [t.mode, t.surface, t.line]
    );
    const Backdrop = useCallback(
      (p: BottomSheetBackdropProps) => <BottomSheetBackdrop {...p} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.5} />,
      []
    );

    return (
      <BottomSheetModal
        ref={m}
        snapPoints={snapPoints}
        enableDynamicSizing={!snapPoints}
        backgroundComponent={Background}
        backdropComponent={Backdrop}
        handleIndicatorStyle={{ backgroundColor: t.faint, width: 36 }}
        onDismiss={onClose}
        animateOnMount={!reduced}
        keyboardBlurBehavior="restore"
        maxDynamicContentSize={undefined}
      >
        <BottomSheetScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 28, gap: 14 }}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  }
);
