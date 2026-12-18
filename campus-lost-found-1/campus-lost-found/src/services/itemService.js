// src/services/itemService.js
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  limit as fsLimit,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../config/firebase";

// ---- Upload photo to Firebase Storage, scoped under the college's folder ----
export async function uploadItemPhoto(collegeId, localUri) {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const filename = `${collegeId}/${Date.now()}.jpg`;
  const storageRef = ref(storage, `item-photos/${filename}`);
  await uploadBytes(storageRef, blob);
  return await getDownloadURL(storageRef);
}

// ---- Create a new "found" item post ----
export async function postFoundItem({
  collegeId,
  postedByUid,
  postedByName,
  photoUrl,
  description,
  category,
  locationFound,
  timeFound, // ISO string, when the finder found it
}) {
  return await addDoc(collection(db, "items"), {
    collegeId,
    postedByUid,
    postedByName,
    photoUrl,
    description,
    category,
    locationFound,
    timeFound,
    status: "unclaimed", // unclaimed -> pending_claim -> claimed
    claimedByUid: null,
    createdAt: serverTimestamp(),
  });
}

// ---- Live subscription to items feed, scoped to one college ----
// filters: { category, locationFound, status }
export function subscribeToItems(collegeId, filters = {}, callback) {
  let q = query(
    collection(db, "items"),
    where("collegeId", "==", collegeId),
    orderBy("createdAt", "desc"),
    fsLimit(100)
  );

  if (filters.status) {
    q = query(
      collection(db, "items"),
      where("collegeId", "==", collegeId),
      where("status", "==", filters.status),
      orderBy("createdAt", "desc"),
      fsLimit(100)
    );
  }

  const unsubscribe = onSnapshot(q, (snapshot) => {
    let items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Client-side filter for category/location (keeps Firestore indexes simple)
    if (filters.category) {
      items = items.filter((i) => i.category === filters.category);
    }
    if (filters.locationFound) {
      items = items.filter((i) => i.locationFound === filters.locationFound);
    }

    callback(items);
  });

  return unsubscribe; // call this to stop listening (e.g. on screen unmount)
}

// ---- A student claims an item as theirs ----
// This just flags it as pending; an in-app chat/verification step should
// happen before it's marked fully "claimed" to avoid false claims.
export async function markItemPendingClaim(itemId, claimantUid, claimantName) {
  await updateDoc(doc(db, "items", itemId), {
    status: "pending_claim",
    claimedByUid: claimantUid,
    claimedByName: claimantName,
    claimRequestedAt: serverTimestamp(),
  });
}

// ---- The finder confirms the claim is legitimate ----
export async function confirmClaim(itemId) {
  await updateDoc(doc(db, "items", itemId), {
    status: "claimed",
    resolvedAt: serverTimestamp(),
  });
}

// ---- The finder rejects a false claim, reopening the item ----
export async function rejectClaim(itemId) {
  await updateDoc(doc(db, "items", itemId), {
    status: "unclaimed",
    claimedByUid: null,
    claimedByName: null,
  });
}
