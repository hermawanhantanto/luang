import {
  EyeIcon,
  EyeSlashIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';
import { useState } from 'react';
import {
  Pressable,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { FONTS, RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './text';

/** Optional inline action link rendered inside a field error line (e.g. "Masuk saja"). */
export type TextFieldErrorAction = {
  label: string;
  onPress: () => void;
  testID?: string;
};

/** Props for the design-system TextField component. */
export type TextFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label: string;
  helperText?: string;
  error?: string;
  errorAction?: TextFieldErrorAction;
  isPassword?: boolean;
  inputTestID?: string;
};

/** Labeled 52dp input field matching DESIGN.md border, error, and 48dp password toggle specs. */
export function TextField({
  label,
  helperText,
  error,
  errorAction,
  isPassword = false,
  inputTestID,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextFieldProps) {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error);
  const borderColor = hasError
    ? colors.danger
    : isFocused
      ? colors.text
      : colors.control;
  const secureEntry = isPassword && !isPasswordVisible;

  return (
    <View style={{ gap: 8 }}>
      <AppText
        variant="footnote"
        tone="default"
        style={{ fontFamily: FONTS.bodySemiBold }}
      >
        {label}
      </AppText>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          height: 52,
          borderRadius: RADII.sm,
          borderWidth: isFocused && !hasError ? 1.5 : 1,
          borderColor,
          backgroundColor: colors.surface,
        }}
      >
        <TextInput
          testID={inputTestID}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureEntry}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            {
              flex: 1,
              height: '100%',
              paddingLeft: 16,
              paddingRight: isPassword ? 4 : 16,
              color: colors.text,
              fontFamily: FONTS.bodyRegular,
              fontSize: 16,
            },
            style,
          ]}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            testID={inputTestID ? `${inputTestID}-toggle-visibility` : 'password-toggle'}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
            }
            accessibilityState={{ checked: isPasswordVisible }}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            style={{
              width: 48,
              height: 48,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: RADII.pill,
            }}
          >
            {isPasswordVisible ? (
              <EyeSlashIcon size={22} weight="regular" color={colors.textMuted} />
            ) : (
              <EyeIcon size={22} weight="regular" color={colors.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <View
          accessibilityRole="alert"
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 6,
          }}
        >
          <View style={{ marginTop: 1 }}>
            <WarningCircleIcon size={16} weight="fill" color={colors.danger} />
          </View>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
            <AppText variant="footnote" tone="danger">
              {error}
            </AppText>
            {errorAction ? (
              <Pressable
                testID={errorAction.testID}
                accessibilityRole="link"
                accessibilityLabel={errorAction.label}
                hitSlop={8}
                onPress={errorAction.onPress}
                style={{ marginLeft: 4 }}
              >
                <AppText
                  variant="footnote"
                  tone="primaryInk"
                  style={{ fontFamily: FONTS.bodySemiBold }}
                >
                  {errorAction.label}
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : helperText ? (
        <AppText variant="footnote" tone="muted">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
