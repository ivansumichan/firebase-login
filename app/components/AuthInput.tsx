import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';
import { colors, spacing } from '../theme';

type AuthInputProps = TextInputProps & {
  label: string;
  containerStyle?: StyleProp<ViewStyle>;
  secureEntry?: boolean;
};

export default function AuthInput({
  label,
  containerStyle,
  secureEntry = false,
  ...inputProps
}: AuthInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const showVisibilityToggle = secureEntry;

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          {...inputProps}
          style={styles.input}
          placeholderTextColor="#9AA2B1"
          secureTextEntry={secureEntry && !isPasswordVisible}
          autoCapitalize={inputProps.autoCapitalize ?? 'none'}
          autoCorrect={false}
        />
        {showVisibilityToggle ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'
            }
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}
          >
            <Text style={styles.visibilityText}>
              {isPasswordVisible ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 15,
  },
  visibilityButton: {
    paddingVertical: 10,
    paddingLeft: 12,
  },
  visibilityText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
