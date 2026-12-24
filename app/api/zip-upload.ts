import { adminSecurity } from "./admin-security";
import { apiUrl, ensureAccessToken, HostingApiError } from "./client";
import { getAccessToken } from "./session";

export type ZipUploadResult = {
  id: string;
  /** `zip://<uuid>`: dağıtım oluştururken `repoUrl` olarak gönderilir. */
  repoUrl: string;
  branch: string;
  fileCount: number;
  expandedBytes: number;
  uploadBytes: number;
};

const ZIP_UPLOAD_PATH = "/deployments/zip-uploads";

function send(file: File, token: string | null, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<ZipUploadResult> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", apiUrl(ZIP_UPLOAD_PATH));
    request.withCredentials = true;
    request.setRequestHeader("Content-Type", "application/octet-stream"); // biçimi sunucu ilk baytlardan anlar (zip, tar, tar.gz)
    if (token) request.setRequestHeader("Authorization", `Bearer ${token}`);
    const unlock = adminSecurity.headerUnlock();
    if (unlock) request.setRequestHeader("X-Admin-Unlock", unlock.token);
    request.upload.onprogress = (event) => { if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total); };
    request.onerror = () => reject(new HostingApiError({ httpStatus: 0, code: "NETWORK", message: "Network error" }));
    request.onabort = () => reject(new HostingApiError({ httpStatus: 0, code: "ABORTED", message: "Aborted" }));
    request.onload = () => {
      let payload: Record<string, unknown> = {};
      try { payload = JSON.parse(request.responseText) as Record<string, unknown>; } catch { /* JSON olmayan yanıt */ }
      const upload = payload.upload as Partial<ZipUploadResult> | undefined;
      if (request.status >= 200 && request.status < 300 && upload && typeof upload.id === "string" && typeof upload.repoUrl === "string") {
        resolve(upload as ZipUploadResult);
        return;
      }
      reject(new HostingApiError({
        httpStatus: request.status,
        code: typeof payload.code === "string" ? payload.code : undefined,
        message: typeof payload.status === "string" ? payload.status : `HTTP ${request.status}`,
        retryAfterSeconds: typeof payload.retryAfterSeconds === "number" ? payload.retryAfterSeconds : undefined,
      }));
    };
    signal?.addEventListener("abort", () => request.abort(), { once: true });
    request.send(file);
  });
}

/**
 * ZIP'i ham gövde olarak yükler (fetch yükleme ilerlemesi vermediği için XHR). Jeton yoksa/401 alırsa bir kez tazeler.
 * Dosya içeriği hiçbir yere günlüklenmez.
 */
export async function uploadZipArchive(file: File, { onProgress, signal }: { onProgress: (fraction: number) => void; signal?: AbortSignal }): Promise<ZipUploadResult> {
  if (!getAccessToken()) await ensureAccessToken();
  try {
    return await send(file, getAccessToken(), onProgress, signal);
  } catch (error) {
    const expired = error instanceof HostingApiError && error.httpStatus === 401 && (!error.code || ["NO_SESSION", "SESSION_REVOKED"].includes(error.code));
    if (!expired || !(await ensureAccessToken(true))) throw error;
    return send(file, getAccessToken(), onProgress, signal);
  }
}
