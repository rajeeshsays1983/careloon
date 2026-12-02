import { upload } from "@vercel/blob/client";
import {
  extensionForUpload,
  kindFromMime,
  MAX_ATTACHMENT_BYTES,
  SERVER_UPLOAD_MAX_BYTES,
  type MediaAttachment,
} from "@/lib/attachments";

const BLOB_UPLOAD_PREFIX = "careloon/uploads";
const HANDLE_UPLOAD_URL = "/api/uploads/blob";

function buildAttachment(
  file: File,
  id: string,
  storedName: string,
  kind: MediaAttachment["kind"],
): MediaAttachment {
  return {
    id,
    name: file.name || `Assessment ${kind}`,
    kind,
    mimeType: file.type,
    size: file.size,
    url: `/api/uploads?name=${encodeURIComponent(storedName)}`,
  };
}

async function uploadThroughServer(file: File): Promise<MediaAttachment> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/uploads", { method: "POST", body });
  const raw = await response.text();

  let payload: (MediaAttachment & { error?: string }) | null = null;
  try {
    payload = JSON.parse(raw) as MediaAttachment & { error?: string };
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error(
        `${file.name} is too large to upload through the server. Please try a smaller file.`,
      );
    }
    throw new Error(payload?.error || "Could not upload the file.");
  }
  if (!payload?.url) {
    throw new Error("Could not upload the file.");
  }
  return payload;
}

async function uploadDirectToBlob(file: File): Promise<MediaAttachment> {
  const kind = kindFromMime(file.type);
  if (!kind) throw new Error(`${file.name} is not a supported file type.`);

  const id = crypto.randomUUID();
  const storedName = `${id}.${extensionForUpload(file, kind)}`;

  await upload(`${BLOB_UPLOAD_PREFIX}/${storedName}`, file, {
    access: "private",
    handleUploadUrl: HANDLE_UPLOAD_URL,
    contentType: file.type || undefined,
  });

  return buildAttachment(file, id, storedName, kind);
}

/**
 * Uploads an attachment from the browser.
 *
 * Small files go through the API route. Larger files bypass Vercel's ~4.5 MB
 * function body limit by uploading straight from the browser to Blob. Locally
 * (where no Blob token is configured) the direct upload fails, so we retry the
 * API route which writes to the local filesystem instead.
 */
export async function uploadAttachment(file: File): Promise<MediaAttachment> {
  const kind = kindFromMime(file.type);
  if (!kind) throw new Error(`${file.name} is not a supported file type.`);
  if (file.size <= 0) throw new Error(`${file.name} is empty.`);
  if (file.size > MAX_ATTACHMENT_BYTES) throw new Error(`${file.name} is larger than 100 MB.`);

  if (file.size <= SERVER_UPLOAD_MAX_BYTES) {
    return uploadThroughServer(file);
  }

  try {
    return await uploadDirectToBlob(file);
  } catch {
    return uploadThroughServer(file);
  }
}
