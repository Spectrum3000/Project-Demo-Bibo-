import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text as NativeText,
  type TextProps,
  View,
} from 'react-native';
import { colors, styles } from './styles';

export function Text({ style, ...props }: TextProps) {
  const resolvedStyle = StyleSheet.flatten(style);
  const weight = resolvedStyle?.fontWeight;
  const fontFamily = resolvedStyle?.fontFamily ?? (
      weight === undefined || weight === '400' || weight === 400
      ? 'Nunito_400Regular'
      : Number(weight) >= 800
        ? 'Nunito_800ExtraBold'
        : 'Nunito_700Bold'
  );
  return <NativeText {...props} style={[style, { fontFamily }]} />;
}
export function BiboFace({
  size,
  color = colors.teal,
}: {
  size: number;
  color?: string;
}) {
  return (
    <View style={[styles.biboFace, {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color,
    }]}>
      <View style={[styles.biboEye, {
        top: size * 0.27,
        left: size * 0.16,
        width: size * 0.27,
        height: size * 0.31,
      }]}>
        <View style={[styles.biboPupil, {
          width: size * 0.12,
          height: size * 0.12,
          borderRadius: size * 0.06,
        }]} />
      </View>
      <View style={[styles.biboEye, {
        top: size * 0.27,
        right: size * 0.16,
        width: size * 0.27,
        height: size * 0.31,
      }]}>
        <View style={[styles.biboPupil, {
          width: size * 0.12,
          height: size * 0.12,
          borderRadius: size * 0.06,
        }]} />
      </View>
      <View style={[styles.biboBeak, {
        top: size * 0.52,
        borderLeftWidth: size * 0.08,
        borderRightWidth: size * 0.08,
        borderTopWidth: size * 0.1,
      }]} />
      <View style={[styles.biboBase, {
        bottom: size * 0.08,
        left: size * 0.25,
        width: size * 0.5,
        height: size * 0.22,
        borderTopLeftRadius: size * 0.04,
        borderTopRightRadius: size * 0.04,
        borderBottomLeftRadius: size * 0.25,
        borderBottomRightRadius: size * 0.25,
      }]} />
    </View>
  );
}
export function NavButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.navItem}
    >
      <Text style={[styles.navIcon, active && styles.navIconActive]}>{icon}</Text>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function SectionHeading({ title, aside }: { title: string; aside: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionAside}>{aside}</Text>
    </View>
  );
}
export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  tone = 'teal',
  fullWidth = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'teal' | 'coral' | 'ink';
  fullWidth?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress()}
      style={({ pressed }) => [
        styles.primaryButton,
        tone === 'coral' && styles.primaryButtonCoral,
        tone === 'ink' && styles.primaryButtonInk,
        fullWidth && styles.primaryButtonFullWidth,
        disabled && styles.primaryButtonDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.primaryButtonText, disabled && styles.primaryButtonTextDisabled]}>
        {title}
      </Text>
    </Pressable>
  );
}
export function formatTime(seconds: number): string {
  const tenths = Math.max(0, Math.round(seconds * 10));
  const minutes = Math.floor(tenths / 600);
  const remainder = tenths % 600;
  const wholeSeconds = Math.floor(remainder / 10);
  const fractionalSecond = remainder % 10;
  return `${String(minutes).padStart(2, '0')}:${String(wholeSeconds).padStart(2, '0')}.${fractionalSecond}`;
}
