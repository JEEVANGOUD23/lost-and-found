// src/screens/ItemDetailScreen.js
import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";
import { markItemPendingClaim, confirmClaim, rejectClaim } from "../services/itemService";

export default function ItemDetailScreen({ route, navigation }) {
  const { item } = route.params;
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const isOwnerOfPost = user?.uid === item.postedByUid; // the person who found it
  const isClaimant = user?.uid === item.claimedByUid;

  const handleClaim = async () => {
    setLoading(true);
    try {
      await markItemPendingClaim(item.id, user.uid, profile.name);
      Alert.alert(
        "Claim requested",
        "The person who found this item will be notified. Coordinate with them to verify and pick it up."
      );
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await confirmClaim(item.id);
      Alert.alert("Marked as returned", "Great job helping a fellow student!");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await rejectClaim(item.id);
      Alert.alert("Claim rejected", "The item is open for claims again.");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: item.photoUrl }} style={styles.image} />

      <View style={styles.body}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.meta}>Category: {item.category}</Text>
        <Text style={styles.meta}>Found at: {item.locationFound}</Text>
        <Text style={styles.meta}>
          Found on: {new Date(item.timeFound).toLocaleString()}
        </Text>
        <Text style={styles.meta}>Posted by: {item.postedByName}</Text>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Status: {item.status.replace("_", " ")}</Text>
        </View>

        {loading && <ActivityIndicator style={{ marginTop: 20 }} />}

        {!loading && item.status === "unclaimed" && !isOwnerOfPost && (
          <TouchableOpacity style={styles.primaryButton} onPress={handleClaim}>
            <Text style={styles.primaryButtonText}>This is mine — claim it</Text>
          </TouchableOpacity>
        )}

        {!loading && item.status === "pending_claim" && isOwnerOfPost && (
          <>
            <Text style={styles.pendingText}>
              {item.claimedByName} says this is theirs. Message them to verify details before confirming.
            </Text>
            <TouchableOpacity style={styles.primaryButton} onPress={handleConfirm}>
              <Text style={styles.primaryButtonText}>Confirm & mark as returned</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleReject}>
              <Text style={styles.secondaryButtonText}>Not them — reject claim</Text>
            </TouchableOpacity>
          </>
        )}

        {!loading && item.status === "pending_claim" && isClaimant && (
          <Text style={styles.pendingText}>
            Claim sent. Wait for the finder to confirm — they may reach out to verify it's really yours.
          </Text>
        )}

        {!loading && item.status === "claimed" && (
          <Text style={styles.pendingText}>This item has already been returned to its owner.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  image: { width: "100%", height: 280 },
  body: { padding: 18 },
  description: { fontSize: 19, fontWeight: "700", marginBottom: 10 },
  meta: { fontSize: 14, color: "#555", marginBottom: 4 },
  statusBadge: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "#eef2ff",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusText: { color: "#3730a3", fontWeight: "600", fontSize: 13, textTransform: "capitalize" },
  primaryButton: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 22,
  },
  primaryButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#dc2626",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryButtonText: { color: "#dc2626", fontWeight: "600" },
  pendingText: { marginTop: 20, color: "#555", fontSize: 14, lineHeight: 20 },
});
