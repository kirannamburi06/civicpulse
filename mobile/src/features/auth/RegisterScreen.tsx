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

interface RegisterScreenProps {
  onLogin: () => void;
}

export default function RegisterScreen({
  onLogin,
}: RegisterScreenProps) {
  const { register, loading, error } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  async function handleRegister() {
    setValidationError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setValidationError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (password.length < 12) {
      setValidationError(
        "Password must contain at least 12 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      setPassword("");
      setConfirmPassword("");
    } catch {
      // Registration errors are handled by AuthContext.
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
        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.description}>
          Join your community and make a difference
        </Text>

        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          maxLength={100}
          editable={!loading}
          accessibilityLabel="Full name"
        />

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
          maxLength={254}
          editable={!loading}
          accessibilityLabel="Email address"
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Minimum 12 characters"
          placeholderTextColor="#94A3B8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          maxLength={128}
          editable={!loading}
          accessibilityLabel="Password"
        />

        <Text style={styles.label}>Confirm Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Re-enter your password"
          placeholderTextColor="#94A3B8"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          maxLength={128}
          editable={!loading}
          accessibilityLabel="Confirm password"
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
          onPress={handleRegister}
          disabled={loading}
          accessibilityRole="button"
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Create Account
            </Text>
          )}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account?
          </Text>

          <Pressable
            onPress={onLogin}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.link}>Sign In</Text>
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
    marginBottom: 25,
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
    marginBottom: 15,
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