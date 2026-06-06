import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

function categoriesRef(uid) {
  if (!uid) throw new Error("缺少使用者 uid。");
  return collection(db, "users", uid, "categories");
}

export function subscribeToCategories(uid, onData, onError) {
  const categoriesQuery = query(categoriesRef(uid), orderBy("sortOrder", "asc"));
  return onSnapshot(
    categoriesQuery,
    (snapshot) => {
      onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    },
    onError,
  );
}

export function addCategory(uid, { name, icon = "", sortOrder = 0 }) {
  return addDoc(categoriesRef(uid), {
    name: name.trim(),
    icon: icon.trim(),
    sortOrder: Number(sortOrder) || 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
