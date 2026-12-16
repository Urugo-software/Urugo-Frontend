import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { toUserFacingApiError } from "@/lib/api-error";
import { normalizeApiBaseUrl } from "@/lib/api-url";

// error handler
export function AxiosErrorHandler(error: unknown) {
  throw toUserFacingApiError(error);
}

const configuredApiBaseUrl = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

const api = axios.create({
  baseURL: configuredApiBaseUrl,
  withCredentials: true,
});

declare module "axios" {
  export interface AxiosRequestConfig {
    _skipAuthRefresh?: boolean;
  }
}

type RetryableAuthRequest = InternalAxiosRequestConfig & {
  _authRetried?: boolean;
  _skipAuthRefresh?: boolean;
};

let refreshInFlight: Promise<void> | null = null;

function isProtectedApiRequest(request: RetryableAuthRequest | undefined): boolean {
  const url = request?.url;
  if (!url) return false;
  if (/^\/api\/requests\/[^/]+$/.test(url)) return request?.method?.toLowerCase() === "get";
  return /^\/api\/(?:auth\/session|auth\/landlord\/(?:plan|activate)|admin|landlord|renter|schedules)(?:\/|$)/.test(url);
}

async function refreshSessionOnce(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = axios
      .post(
        `${configuredApiBaseUrl}/api/auth/refresh`,
        {},
        { withCredentials: true },
      )
      .then(() => undefined)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!(error instanceof AxiosError)) {
      return Promise.reject(toUserFacingApiError(error));
    }

    const request = error.config as RetryableAuthRequest | undefined;
    if (
      error.response?.status === 401 &&
      request &&
      !request._authRetried &&
      !request._skipAuthRefresh &&
      isProtectedApiRequest(request)
    ) {
      request._authRetried = true;
      try {
        await refreshSessionOnce();
        return await api(request);
      } catch {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("urugo:auth-expired"));
        }
      }
    }

    const url = error.config?.url ?? "";
    const context = url.includes("/auth/login") ? "login" : url.includes("/auth/google") ? "google" : "default";
    return Promise.reject(toUserFacingApiError(error, undefined, context));
  },
);

export default api;
