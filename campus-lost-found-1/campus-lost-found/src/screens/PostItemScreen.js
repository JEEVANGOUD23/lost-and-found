// src/screens/PostItemScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../context/AuthContext";
import { getCollegeById } from "../config/colleges";
import { uploadItemPhoto, postFoundItem } from "../services/itemService";

const CATEGORIES = ["Electronics", "ID Card", "Bag", "Books", "Clothing", "Keys", "Other"];

export default function PostItemScreen({ navigation }) {
  const { user, profile } = useAuth();
  const college = profile ? getCollegeById(profile.collegeId) : null;

  const [photoUri, setPhotoUri] = useState(null);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [locationFound, setLocationFound] = useState(college?.locations?.[0] || "");
  const [submitting, setSubmitting] = useState(false);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Camera permission needed", "Please allow camera access to post a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.6 });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!photoUri || !description || !locationFound) {
      Alert.alert("Missing info", "Please add a photo, description, and location.");
      return;
    }
    setSubmitting(true);
    try {
      const photoUrl = await uploadItemPhoto(profile.collegeId, photoUri);
      await postFoundItem({
        collegeId: profile.collegeId,
        postedByUid: user.uid,
        postedByName: profile.name,
        photoUrl,
        description,
        category,
        locationFound,
        timeFound: new Date().toISOString(),
      });
      Alert.alert("Posted!", "Thanks for helping a fellow student.");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Failed to post", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Post a Found Item</Text>

      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.preview} />
      ) : (
        <View style={styles.previewPlaceholder}>
          <Text style={{ color: "#999" }}>No photo yet</Text>
        </View>
      )}

      <View style={styles.photoButtons}>
        <TouchableOpacity style={styles.secondaryButton} onPress={takePhoto}>
          <Text style={styles.secondaryButtonText}>Take Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={pickFromGallery}>
          <Text style={styles.secondaryButtonText}>Choose from Gallery</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Black Wildcraft backpack, has a keychain"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, category === cat && styles.chipActive]}
            onPress={() => setCategory(cat)}
          >
            <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Where did you find it?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {(college?.locations || []).map((loc) => (
          <TouchableOpacity
            key={loc}
            style={[styles.chip, locationFound === loc && styles.chipActive]}
            onPress={() => setLocationFound(loc)}
          >
            <Text style={[styles.chipText, locationFound === loc && styles.chipTextActive]}>{loc}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Post Item</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 16 },
  preview: { width: "100%", height: 220, borderRadius: 12, marginBottom: 12 },
  previewPlaceholder: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  photoButtons: { flexDirection: "row", gap: 10, marginBottom: 20 },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  secondaryButtonText: { color: "#2563eb", fontWeight: "600" },
  label: { fontSize: 14, fontWeight: "600", marginTop: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    minHeight: 60,
    textAlignVertical: "top",
  },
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
  submitButton: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 26,
    marginBottom: 40,
  },
  submitButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
