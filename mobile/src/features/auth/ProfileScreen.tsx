import { useEffect, useState } from "react";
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

interface ProfileScreenProps {
  onBack: () => void;
}

export default function ProfileScreen({
  onBack,
}: ProfileScreenProps) {
  const {
    user,
    loading,
    error,
    editProfile,
    refreshProfile,
    logout,
  } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [editing, setEditing] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setName(user?.name ?? "");
  }, [user?.name]);

  async function handleSave() {
    setValidationError("");
    setSuccessMessage("");

    if (!name.trim()) {
      setValidationError("Name cannot be empty.");
      return;
    }

    if (name.trim().length > 100) {
      setValidationError("Name cannot exceed 100 characters.");
      return;
    }

    try {
      await editProfile({
        name: name.trim(),
      });

      setEditing(false);
      setSuccessMessage("Profile updated successfully.");
    } catch {
      // Errors are handled by AuthContext.
    }
  }

  async function handleRefresh() {
    setSuccessMessage("");
    setValidationError("");

    try {
      await refreshProfile();
    } catch {
      // Errors are handled by AuthContext.
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // Errors are handled by AuthContext.
    }
  }

  function handleCancel() {
    setName(user?.name ?? "");
    setEditing(false);
    setValidationError("");
  }

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>
          Profile unavailable
        </Text>

        <Text style={styles.muted}>
          Please sign in to access your profile.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        onPress={onBack}
        disabled={loading}
        accessibilityRole="button"
      >
        <Text style={styles.back}>{"< Back"}</Text>
      </Pressable>

      <Text style={styles.heading}>My Profile</Text>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.profileName}>
          {user.name}
        </Text>

        <Text style={styles.roleBadge}>
          Citizen
        </Text>

        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={[
            styles.input,
            !editing && styles.readOnly,
          ]}
          value={name}
          onChangeText={setName}
          editable={editing && !loading}
          maxLength={100}
          accessibilityLabel="Full name"
        />

        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={[styles.input, styles.readOnly]}
          value={user.email}
          editable={false}
          accessibilityLabel="Email address"
        />

        <Text style={styles.label}>Account Role</Text>

        <TextInput
          style={[styles.input, styles.readOnly]}
          value={user.role}
          editable={false}
          accessibilityLabel="Account role"
        />

        {(validationError || error) ? (
          <Text
            style={styles.error}
            accessibilityLiveRegion="polite"
          >
            {validationError || error}
          </Text>
        ) : null}

        {successMessage ? (
          <Text
            style={styles.success}
            accessibilityLiveRegion="polite"
          >
            {successMessage}
          </Text>
        ) : null}

        {loading ? (
          <ActivityIndicator
            color="#0F766E"
            style={styles.loader}
          />
        ) : null}

        {editing ? (
          <>
            <Pressable
              style={styles.primaryButton}
              onPress={handleSave}
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>
                Save Changes
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={handleCancel}
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>
                Cancel
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              style={styles.primaryButton}
              onPress={() => {
                setEditing(true);
                setSuccessMessage("");
              }}
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>
                Edit Profile
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={handleRefresh}
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>
                Refresh Profile
              </Text>
            </Pressable>
          </>
        )}

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
          accessibilityRole="button"
        >
          <Text style={styles.logoutText}>
            Logout
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F5F8F7",
    padding: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  back: {
    color: "#0F766E",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 20,
  },
  heading: {
    color: "#102A2A",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 20,
  },
  title: {
    color: "#102A2A",
    fontSize: 22,
    fontWeight: "800",
  },
  muted: {
    color: "#64748B",
    marginTop: 10,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E4ECE8",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#D7F2EA",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  avatarText: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F766E",
  },
  profileName: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#102A2A",
    marginTop: 12,
  },
  roleBadge: {
    alignSelf: "center",
    color: "#0F766E",
    backgroundColor: "#D7F2EA",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
    marginBottom: 15,
    fontWeight: "700",
  },
  label: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DCE7E1",
    borderRadius: 12,
    padding: 14,
    color: "#102A2A",
    fontSize: 14,
  },
  readOnly: {
    backgroundColor: "#F1F5F3",
  },
  primaryButton: {
    backgroundColor: "#0F766E",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: "#F1F5F3",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryText: {
    color: "#0F766E",
    fontWeight: "700",
  },
  logoutButton: {
    backgroundColor: "#FEE2E2",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  logoutText: {
    color: "#B91C1C",
    fontWeight: "800",
    fontSize: 15,
  },
  error: {
    color: "#B91C1C",
    marginTop: 12,
    fontSize: 13,
  },
  success: {
    color: "#15803D",
    marginTop: 12,
    fontSize: 13,
  },
  loader: {
    marginTop: 16,
  },
});