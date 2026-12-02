import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { isBlobMode } from "@/server/json-store";
import {
  EXTENSION_MIME,
  extensionForUpload,
  kindFromMime,
  MAX_ATTACHMENT_BYTES,
  STORED_NAME_PATTERN,
  type MediaAttachment,
} from "@/lib/attachments";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const BLOB_UPLOAD_PREFIX = "careloon/uploads";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Could not read the uploaded file." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json(
      { error: "Choose a PDF, video, audio or picture to upload." },
      { status: 400 },
    );
  }

  const kind = kindFromMime(file.type);
  if (!kind) {
    return Response.json(
      { error: "Only PDF, video, audio and picture files can be uploaded." },
      { status: 415 },
    );
  }

  if (file.size <= 0) {
    return Response.json({ error: "The selected file is empty." }, { status: 400 });
  }

  if (file.size > MAX_ATTACHMENT_BYTES) {
    return Response.json({ error: "Files must be 100 MB or smaller." }, { status: 413 });
  }

  const id = crypto.randomUUID();
  const extension = extensionForUpload(file, kind);
  const storedName = `${id}.${extension}`;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    if (isBlobMode()) {
      await put(`${BLOB_UPLOAD_PREFIX}/${storedName}`, buffer, {
        access: "private",
        contentType: file.type || EXTENSION_MIME[extension] || "application/octet-stream",
      });
    } else {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      await fs.writeFile(path.join(UPLOAD_DIR, storedName), buffer);
    }
  } catch (error) {
    console.error("[uploads] save failed", { blobMode: isBlobMode(), error });
    return Response.json({ error: "Could not save the uploaded file." }, { status: 500 });
  }

  const attachment: MediaAttachment = {
    id,
    name: file.name || `Assessment ${kind}`,
    kind,
    mimeType: file.type,
    size: file.size,
    url: `/api/uploads?name=${encodeURIComponent(storedName)}`,
  };

  return Response.json(attachment);
}

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";
  if (!STORED_NAME_PATTERN.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  const extension = path.extname(name).slice(1).toLowerCase();
  const headers = {
    "Content-Type": EXTENSION_MIME[extension] ?? "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  try {
    if (isBlobMode()) {
      const result = await get(`${BLOB_UPLOAD_PREFIX}/${name}`, { access: "private" });
      if (!result?.stream) return new Response("Not found", { status: 404 });
      return new Response(result.stream, { headers });
    }
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(data, {
      headers: { ...headers, "Content-Length": String(data.byteLength) },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
