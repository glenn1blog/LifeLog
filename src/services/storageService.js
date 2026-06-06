import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase/firebase";

function safeFileName(name) {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned || "photo";
}

export async function uploadLogPhotos(uid, logId, files) {
  if (!uid || !logId) throw new Error("缺少照片上傳路徑資訊。");

  return Promise.all(
    Array.from(files).map(async (file, index) => {
      if (!file.type.startsWith("image/")) {
        throw new Error(`${file.name} 不是支援的圖片格式。`);
      }

      const uniqueName = `${Date.now()}-${index}-${safeFileName(file.name)}`;
      const storagePath = `users/${uid}/logs/${logId}/${uniqueName}`;
      const photoRef = ref(storage, storagePath);
      await uploadBytes(photoRef, file, { contentType: file.type });
      const url = await getDownloadURL(photoRef);

      return {
        url,
        storagePath,
        name: file.name,
      };
    }),
  );
}
