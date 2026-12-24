import { isFirebaseConfigured, storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

export { storage, ref, uploadBytes, getDownloadURL, deleteObject };

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function compressImageToDataUrl(file: File, maxDim = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Validates and uploads a product or studio image.
 * Uses Firebase Storage when configured, ImgBB if provided, or compressed local data URL fallback.
 */
export const uploadFile = async (file: File, storagePath?: string): Promise<string> => {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Only PNG, JPEG, or WebP images are supported.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  if (isFirebaseConfigured) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const targetPath = storagePath || `products/${Date.now()}-${safeName}`;
    const fileRef = ref(storage, targetPath);
    await uploadBytes(fileRef, file, { contentType: file.type });
    return getDownloadURL(fileRef);
  }

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (apiKey && !apiKey.includes("your-")) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    if (data.success && data.data?.url) {
      return data.data.url as string;
    }
    throw new Error(data.error?.message || "Failed to upload image.");
  }

  return compressImageToDataUrl(file);
};
