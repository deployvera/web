import { useCallback, useEffect, useRef, useState } from "react";
import type { ZipUploadCapabilities } from "../../../api/client";
import { apiMessage, type ApiMessage } from "../../../api/errors";
import { zipFileProblem } from "../../../api/zip-file";
import { uploadZipArchive, type ZipUploadResult } from "../../../api/zip-upload";

export type ZipUploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string; progress: number }
  | { status: "processing"; fileName: string }
  | { status: "done"; fileName: string; result: ZipUploadResult }
  | { status: "error"; error: ApiMessage };

const IDLE: ZipUploadState = { status: "idle" };

/** `DEPLOYMENT_POLICY_BLOCKED` başka akışlarda farklı gösterilir; yükleme anında kendi iletisini alır. */
function uploadErrorMessage(error: unknown): ApiMessage {
  const message = apiMessage(error);
  return message.code === "DEPLOYMENT_POLICY_BLOCKED" ? { key: "dw.zipErrPolicy", code: message.code } : message;
}

/** Tek ZIP yüklemesinin durumu. Başarıda `onUploaded`, yeni dosya seçilince/sıfırlanınca `onCleared` çağrılır. */
export function useZipUpload({ caps, onUploaded, onCleared }: {
  caps: ZipUploadCapabilities | null;
  onUploaded: (result: ZipUploadResult, fileName: string) => void;
  onCleared: () => void;
}) {
  const [state, setState] = useState<ZipUploadState>(IDLE);
  const controller = useRef<AbortController | null>(null);
  const latest = useRef({ onUploaded, onCleared });
  latest.current = { onUploaded, onCleared };

  useEffect(() => () => controller.current?.abort(), []);

  const reset = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setState(IDLE);
    latest.current.onCleared();
  }, []);

  const start = useCallback(async (file: File) => {
    controller.current?.abort();
    latest.current.onCleared();
    const problem = zipFileProblem(file, { maxUploadBytes: caps?.maxUploadBytes });
    if (problem) {
      setState({ status: "error", error: { key: problem === "ZIP_TOO_LARGE" ? "dw.zipErrTooLarge" : "dw.zipErrNotZip", code: problem } });
      return;
    }
    const mine = new AbortController();
    controller.current = mine;
    setState({ status: "uploading", fileName: file.name, progress: 0 });
    try {
      const result = await uploadZipArchive(file, {
        signal: mine.signal,
        onProgress: (fraction) => {
          if (mine.signal.aborted) return;
          setState(fraction >= 1 ? { status: "processing", fileName: file.name } : { status: "uploading", fileName: file.name, progress: fraction });
        },
      });
      if (mine.signal.aborted) return;
      setState({ status: "done", fileName: file.name, result });
      latest.current.onUploaded(result, file.name);
    } catch (caught) {
      if (mine.signal.aborted) return;
      setState({ status: "error", error: uploadErrorMessage(caught) });
    }
  }, [caps?.maxUploadBytes]);

  return { state, start, reset };
}

export type ZipUpload = ReturnType<typeof useZipUpload>;
