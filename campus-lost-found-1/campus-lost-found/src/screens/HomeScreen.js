// src/screens/HomeScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { subscribeToItems } from "../services/itemService";
import { getCollegeById } from "../config/colleges";

const CATEGORIES = ["All", "Electronics", "ID Card", "Bag", "Books", "Clothing", "Keys", "Other"];

export default function HomeScreen({ navigation }) {
  const { profile } = useAuth();
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState(null);

  const college = profile ? getCollegeById(profile.collegeId) : null;

  useEffect(() => {
    if (!profile?.collegeId) return;
    const filters = {};
    if (selectedCategory !== "All") filters.category = selectedCategory;
    if (selectedLocation) filters.locationFound = selectedLocation;

    const unsubscribe = subscribeToItems(profile.collegeId, filters, setItems);
    return unsubscribe;
  }, [profile?.collegeId, selectedCategory, selectedLocation]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("ItemDetail", { item })}
    >
      <Image source={{ uri: item.photoUrl }} style={styles.thumb} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.cardMeta}>{item.category} · {item.locationFound}</Text>
        <Text style={styles.cardStatus(item.status)}>
          {item.status === "unclaimed" ? "Unclaimed" : item.status === "pending_claim" ? "Claim pending" : "Claimed"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{college?.name || "Lost & Found"}</Text>
        <TouchableOpacity style={styles.postButton} onPress={() => navigation.navigate("PostItem")}>
          <Text style={styles.postButtonText}>+ Post Found Item</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, selectedCategory === cat && styles.chipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.chipText, selectedCategory === cat && styles.chipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No items match your filters yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: { padding: 16, paddingTop: 50, backgroundColor: "#fff" },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  postButton: {
    marginTop: 10,
    backgroundColor: "#2563eb",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  postButtonText: { color: "#fff", fontWeight: "600" },
  filterRow: { paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
  },
  chipActive: { backgroundColor: "#2563eb" },
  chipText: { color: "#333", fontSize: 13 },
  chipTextActive: { color: "#fff" },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 1,
  },
  thumb: { width: 90, height: 90 },
  cardInfo: { flex: 1, padding: 10, justifyContent: "center" },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  cardMeta: { fontSize: 13, color: "#666", marginTop: 2 },
  cardStatus: (status) => ({
    fontSize: 12,
    marginTop: 4,
    fontWeight: "600",
    color: status === "unclaimed" ? "#16a34a" : status === "pending_claim" ? "#d97706" : "#6b7280",
  }),
  emptyText: { textAlign: "center", color: "#999", marginTop: 40 },
});
