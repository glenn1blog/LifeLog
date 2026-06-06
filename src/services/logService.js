import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { uploadLogPhotos } from "./storageService";

function logsRef(uid) {
  if (!uid) throw new Error("缺少使用者 uid。");
  return collection(db, "users", uid, "logs");
}

export function subscribeToLogs(uid, onData, onError) {
  const logsQuery = query(logsRef(uid), orderBy("occurredAt", "desc"));
  return onSnapshot(
    logsQuery,
    (snapshot) => {
      onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    },
    onError,
  );
}

export async function addLog(uid, data, files = []) {
  const logRef = doc(logsRef(uid));
  const photos = files.length
    ? await uploadLogPhotos(uid, logRef.id, files)
    : [];

  await setDoc(logRef, {
    categoryId: data.categoryId,
    itemId: data.itemId,
    title: data.title.trim(),
    occurredAt: data.occurredAt,
    note: data.note.trim(),
    amount: data.amount === "" ? null : Number(data.amount),
    values: data.values,
    photos,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return logRef;
}

export async function getLatestLogForItem(uid, itemId) {
  const itemLogsQuery = query(logsRef(uid), where("itemId", "==", itemId));
  const snapshot = await getDocs(itemLogsQuery);
  const logs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));

  return (
    logs.sort((a, b) => {
      const aTime = a.occurredAt?.toMillis?.() || 0;
      const bTime = b.occurredAt?.toMillis?.() || 0;
      return bTime - aTime;
    })[0] || null
  );
}
