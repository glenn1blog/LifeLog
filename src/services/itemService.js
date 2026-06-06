import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

function itemsRef(uid) {
  if (!uid) throw new Error("缺少使用者 uid。");
  return collection(db, "users", uid, "items");
}

export function subscribeToItems(uid, onData, onError) {
  const itemsQuery = query(itemsRef(uid), orderBy("createdAt", "desc"));
  return onSnapshot(
    itemsQuery,
    (snapshot) => {
      onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    },
    onError,
  );
}

export function addItem(uid, { categoryId, name, note = "" }) {
  return addDoc(itemsRef(uid), {
    categoryId,
    name: name.trim(),
    note: note.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
