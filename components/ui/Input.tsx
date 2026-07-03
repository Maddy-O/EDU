import React, { useState, useRef, useEffect } from 'react';
import {
  View, TextInput, Text, Pressable,
  TextInputProps, Animated, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  secureToggle?: boolean;
  leftIconName?: IoniconsName;
}

const CONTAINER_H = 56;
const LABEL_REST_TOP = 18;
const LABEL_FLOAT_TOP = -10;
const ICON_SLOT = 34;

export function Input({
  label,
  error,
  secureToggle = false,
  secureTextEntry,
  onFocus,
  onBlur,
  value,
  placeholder,
  leftIconName,
  ...rest
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isSecure = secureToggle ? !showPassword : (secureTextEntry ?? false);

  const hasValue = Boolean(value);
  const isFloating = isFocused || hasValue;
  const floatAnim = useRef(new Animated.Value(isFloating ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(floatAnim, {
      toValue: isFloating ? 1 : 0,
      duration: 160,
      useNativeDriver: false,
    }).start();
  }, [isFloating]);

  const labelLeftRest = leftIconName ? ICON_SLOT + 8 : 12;

  const labelTop = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [LABEL_REST_TOP, LABEL_FLOAT_TOP] });
  const labelLeft = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [labelLeftRest, 12] });
  const labelSize = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [15, 12] });

  const labelColor = error ? Colors.error : isFocused ? Colors.primary : Colors.muted;
  const borderColor = error ? Colors.error : isFocused ? Colors.primary : Colors.border;
  const iconColor = error ? Colors.error : isFocused ? Colors.primary : Colors.muted;

  const handleFocus = (e: any) => { setIsFocused(true); onFocus?.(e); };
  const handleBlur = (e: any) => { setIsFocused(false); onBlur?.(e); };

  return (
    <View style={s.wrapper}>
      <View style={[s.container, { borderColor, height: CONTAINER_H }]}>
        {leftIconName ? (
          <Ionicons name={leftIconName} size={18} color={iconColor} style={s.icon} />
        ) : null}
        {label ? (
          <Animated.Text
            pointerEvents="none"
            style={[s.label, { top: labelTop, left: labelLeft, fontSize: labelSize, color: labelColor }]}
          >
            {label}
          </Animated.Text>
        ) : null}
        <TextInput
          value={value ?? ''}
          style={s.input}
          placeholderTextColor={Colors.muted}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={!isFloating && label ? undefined : placeholder}
          {...rest}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
    marginTop: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  icon: {
    marginRight: 8,
  },
  label: {
    position: 'absolute',
    backgroundColor: Colors.card,
    paddingHorizontal: 4,
    zIndex: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  error: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
    marginLeft: 4,
  },
});
