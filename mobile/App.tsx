import { useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AuthProvider,
  useAuth,
} from "./src/features/auth/AuthContext";

import LoginScreen from "./src/features/auth/LoginScreen";
import RegisterScreen from "./src/features/auth/RegisterScreen";
import ProfileScreen from "./src/features/auth/ProfileScreen";

import CitizenHome from "./CitizenHome";

function AppContent() {
  const {
    user,
    loading,
    error,
    restoreSession,
  } = useAuth();

  const [authScreen, setAuthScreen] = useState<
    "login" | "register"
  >("login");

  const [showProfile, setShowProfile] = useState(false);

  if (!user) {
    return (
      <View style={styles.screen}>
        <StatusBar barStyle="dark-content" />

        {authScreen === "register" ? (
          <RegisterScreen
            onLogin={() => setAuthScreen("login")}
          />
        ) : (
          <LoginScreen
            onRegister={() => setAuthScreen("register")}
          />
        )}

        {error && !loading ? (
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              void restoreSession();
            }}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>
              Retry saved session
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (user.role !== "citizen") {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Access denied. Citizen account required.
        </Text>
      </View>
    );
  }

  if (showProfile) {
    return (
      <View style={styles.screen}>
        <ProfileScreen
          onBack={() => setShowProfile(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.accountBar}>
        <View style={styles.accountInfo}>
          <Text style={styles.welcome}>
            Welcome, {user.name}
          </Text>

          <Text style={styles.role}>
            Citizen Account
          </Text>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => setShowProfile(true)}
          disabled={loading}
          accessibilityRole="button"
        >
          <Text style={styles.profileButtonText}>
            My Profile
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator color="#0F766E" />
      ) : null}

      <View style={styles.home}>
        <CitizenHome />
      </View>
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F8F7",
  },

  home: {
    flex: 1,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F5F8F7",
  },

  accountBar: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E4ECE8",
    gap: 12,
  },

  accountInfo: {
    flex: 1,
  },

  welcome: {
    color: "#102A2A",
    fontSize: 16,
    fontWeight: "800",
  },

  role: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },

  profileButton: {
    backgroundColor: "#0F766E",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
  },

  profileButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  retryButton: {
    alignItems: "center",
    padding: 15,
  },

  retryText: {
    color: "#0F766E",
    fontWeight: "700",
  },

  error: {
    color: "#B91C1C",
    fontSize: 15,
  },
});