import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { demoIssues } from "./src/features/complaints/mockIssues";
import type { CivicIssue } from "./src/features/complaints/types";

type Tab = "nearby" | "report" | "activity";

const categoryLabels: Record<CivicIssue["category"], string> = {
  pothole: "Road damage",
  damaged_road: "Damaged road",
  garbage_overflow: "Garbage",
  drainage_overflow: "Drainage",
  open_manhole: "Open manhole",
  other: "Other"
};

function IssueCard({ issue }: { issue: CivicIssue }) {
  return (
    <View style={styles.issueCard}>
      <View style={styles.issueHeader}>
        <Text style={styles.category}>{categoryLabels[issue.category]}</Text>
        <Text style={styles.priority}>Priority {issue.priorityScore}</Text>
      </View>
      <Text style={styles.issueTitle}>{issue.title}</Text>
      <Text style={styles.muted}>{issue.area} · {issue.distanceKm.toFixed(1)} km away</Text>
      <Text style={styles.description}>{issue.description}</Text>
      <View style={styles.issueFooter}>
        <Text style={styles.muted}>{issue.supportCount} people affected</Text>
        <Text style={styles.status}>{issue.status.replaceAll("_", " ")}</Text>
      </View>
    </View>
  );
}

function ReportForm({ onCancel }: { onCancel: () => void }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("pothole");

  return (
    <View style={styles.panel}>
      <Text style={styles.sectionTitle}>Report a civic issue</Text>
      <Text style={styles.muted}>
        This starter form is local-only. Evidence upload and GPS capture will be added in the next stories.
      </Text>
      <Text style={styles.fieldLabel}>Issue category</Text>
      <View style={styles.chipRow}>
        {["pothole", "garbage", "drainage", "other"].map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[styles.chip, category === item && styles.chipSelected]}
          >
            <Text style={[styles.chipText, category === item && styles.chipTextSelected]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.fieldLabel}>What happened?</Text>
      <TextInput
        multiline
        value={description}
        onChangeText={setDescription}
        placeholder="Describe the issue and nearby landmark..."
        placeholderTextColor="#94A3B8"
        style={styles.textArea}
        textAlignVertical="top"
      />
      <View style={styles.buttonRow}>
        <Pressable style={styles.secondaryButton} onPress={onCancel}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <Pressable
          style={styles.primaryButton}
          onPress={() => setDescription("")}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>Save draft</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("nearby");
  const nearbyCount = useMemo(() => demoIssues.length, []);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F8F7" />
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>CivicPulse</Text>
          <Text style={styles.location}>Your neighbourhood · Demo location</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>C</Text></View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === "nearby" && (
          <>
            <View style={styles.hero}>
              <Text style={styles.heroEyebrow}>COMMUNITY IMPACT</Text>
              <Text style={styles.heroTitle}>Small reports. Better neighbourhoods.</Text>
              <Text style={styles.heroCopy}>
                Report local problems and follow their progress with your community.
              </Text>
              <Pressable style={styles.heroButton} onPress={() => setActiveTab("report")}>
                <Text style={styles.heroButtonText}>+ Report an issue</Text>
              </Pressable>
            </View>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Issues near you</Text>
              <Text style={styles.muted}>{nearbyCount} demo reports</Text>
            </View>
            {demoIssues.map((issue) => <IssueCard key={issue.id} issue={issue} />)}
            <Text style={styles.disclaimer}>
              Demo data only. No real complaints or citizen locations are loaded.
            </Text>
          </>
        )}

        {activeTab === "report" && <ReportForm onCancel={() => setActiveTab("nearby")} />}

        {activeTab === "activity" && (
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>Your activity</Text>
            <Text style={styles.muted}>
              Submitted reports and status updates will appear here once authentication and API integration are implemented.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(["nearby", "report", "activity"] as const).map((tab) => (
          <Pressable key={tab} onPress={() => setActiveTab(tab)} style={styles.tab}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === "nearby" ? "Nearby" : tab === "report" ? "Report" : "Activity"}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F8F7" },
  header: {
    paddingHorizontal: 22, paddingTop: 18, paddingBottom: 16,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between"
  },
  brand: { color: "#102A2A", fontSize: 22, fontWeight: "800" },
  location: { color: "#64748B", fontSize: 12, marginTop: 3 },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: "#D7F2EA",
    alignItems: "center", justifyContent: "center"
  },
  avatarText: { color: "#0F766E", fontWeight: "800" },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  hero: { backgroundColor: "#0F766E", borderRadius: 22, padding: 22, marginBottom: 24 },
  heroEyebrow: { color: "#A7F3D0", fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { color: "#FFFFFF", fontSize: 25, fontWeight: "800", marginTop: 12, lineHeight: 31 },
  heroCopy: { color: "#D1FAE5", fontSize: 13, lineHeight: 20, marginTop: 9 },
  heroButton: {
    alignSelf: "flex-start", backgroundColor: "#FFFFFF", borderRadius: 12,
    paddingHorizontal: 15, paddingVertical: 11, marginTop: 18
  },
  heroButtonText: { color: "#0F766E", fontWeight: "800", fontSize: 13 },
  sectionHeading: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginBottom: 12
  },
  sectionTitle: { color: "#102A2A", fontSize: 18, fontWeight: "800" },
  issueCard: {
    backgroundColor: "#FFFFFF", borderRadius: 17, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: "#E4ECE8"
  },
  issueHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  category: { color: "#0F766E", fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  priority: { color: "#9A3412", fontSize: 11, fontWeight: "800" },
  issueTitle: { color: "#102A2A", fontSize: 16, fontWeight: "800", marginTop: 9 },
  muted: { color: "#64748B", fontSize: 12, lineHeight: 18 },
  description: { color: "#334155", fontSize: 13, lineHeight: 19, marginTop: 9 },
  issueFooter: {
    borderTopWidth: 1, borderTopColor: "#EEF2F0", marginTop: 13, paddingTop: 11,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center"
  },
  status: { color: "#475569", fontSize: 11, textTransform: "capitalize", fontWeight: "700" },
  disclaimer: { textAlign: "center", color: "#94A3B8", fontSize: 10, marginTop: 8, marginBottom: 10 },
  panel: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 18, borderColor: "#E4ECE8", borderWidth: 1 },
  fieldLabel: { color: "#334155", fontSize: 12, fontWeight: "800", marginTop: 18, marginBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: "#DCE7E1", paddingVertical: 8, paddingHorizontal: 12, borderRadius: 30 },
  chipSelected: { backgroundColor: "#D7F2EA", borderColor: "#0F766E" },
  chipText: { color: "#475569", fontSize: 11, textTransform: "capitalize" },
  chipTextSelected: { color: "#0F766E", fontWeight: "800" },
  textArea: {
    minHeight: 120, borderWidth: 1, borderColor: "#DCE7E1", borderRadius: 12,
    padding: 12, color: "#102A2A", fontSize: 14
  },
  buttonRow: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 18 },
  primaryButton: { backgroundColor: "#0F766E", borderRadius: 11, paddingHorizontal: 16, paddingVertical: 11 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  secondaryButton: { borderRadius: 11, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: "#F1F5F3" },
  secondaryButtonText: { color: "#475569", fontSize: 12, fontWeight: "800" },
  tabBar: {
    backgroundColor: "#FFFFFF", borderTopColor: "#E4ECE8", borderTopWidth: 1,
    flexDirection: "row", paddingTop: 12, paddingBottom: 18
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 6 },
  tabText: { color: "#94A3B8", fontSize: 12, fontWeight: "700" },
  tabTextActive: { color: "#0F766E" }
});