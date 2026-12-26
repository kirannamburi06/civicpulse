import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "./AuthContext";

interface LoginScreenProps {
  onRegister: () => void;
}

export default function LoginScreen({
  onRegister,
}: LoginScreenProps) {
  const { login, loading, error } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  async function handleLogin() {
    setValidationError("");

    if (!email.trim() || !password) {
      setValidationError("Please enter email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      setPassword("");
    } catch {
      // Authentication errors are handled by AuthContext.
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.brand}>CivicPulse</Text>

      <Text style={styles.subtitle}>
        Together for better neighbourhoods
      </Text>

      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>

        <Text style={styles.description}>
          Sign in to your citizen account
        </Text>

        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#94A3B8"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
          maxLength={254}
          accessibilityLabel="Email address"
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#94A3B8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
          maxLength={128}
          accessibilityLabel="Password"
        />

        {(validationError || error) ? (
          <Text
            style={styles.error}
            accessibilityLiveRegion="polite"
          >
            {validationError || error}
          </Text>
        ) : null}

        <Pressable
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={loading}
          accessibilityRole="button"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Sign In</Text>
          )}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Don't have an account?
          </Text>

          <Pressable
            onPress={onRegister}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.link}>Create Account</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F5F8F7",
  },
  brand: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F766E",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E4ECE8",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#102A2A",
  },
  description: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DCE7E1",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#102A2A",
  },
  button: {
    backgroundColor: "#0F766E",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    marginTop: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  error: {
    color: "#B91C1C",
    fontSize: 13,
    marginTop: 12,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    marginTop: 24,
  },
  footerText: {
    color: "#64748B",
    fontSize: 12,
  },
  link: {
    color: "#0F766E",
    fontSize: 12,
    fontWeight: "800",
  },
});