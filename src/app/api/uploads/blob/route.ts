import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import {
  MAX_ATTACHMENT_BYTES,
  STORED_NAME_PATTERN,
} from "@/lib/attachments";
import { isBlobMode } from "@/server/json-store";

const BLOB_UPLOAD_PREFIX = "careloon/uploads/";

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!isBlobMode()) {
          throw new Error("Blob storage is not configured.");
        }
        if (!pathname.startsWith(BLOB_UPLOAD_PREFIX)) {
          throw new Error("Invalid upload path.");
        }
        const storedName = pathname.slice(BLOB_UPLOAD_PREFIX.length);
        if (!STORED_NAME_PATTERN.test(storedName)) {
          throw new Error("Invalid upload name.");
        }
        return {
          allowedContentTypes: ["image/*", "video/*", "audio/*", "application/pdf"],
          maximumSizeInBytes: MAX_ATTACHMENT_BYTES,
          addRandomSuffix: false,
          allowOverwrite: false,
        };
      },
    });

    return Response.json(response);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not upload the file." },
      { status: 400 },
    );
  }
}
