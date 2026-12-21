import Honeybadger from "@honeybadger-io/js";
import { captureRouterTransitionStart } from "@honeybadger-io/nextjs";

export interface ClientNoticeLike {
  name?: string;
  message?: string;
  originalError?: unknown;
  context?: Record<string, unknown>;
}

function hasCloudfrontUrl(stack: string): boolean {
  const urls = stack.match(/https?:\/\/[^\s)'"]+/g) ?? [];
  return urls.some((raw) => {
    try {
      const hostname = new URL(raw).hostname.toLowerCase();
      return hostname === "cloudfront.net" || hostname.endsWith(".cloudfront.net");
    } catch {
      return false;
    }
  });
}

export function shouldReportClientNotice(
  notice: ClientNoticeLike | undefined,
  userAgent?: string,
): boolean {
  if (!notice) {
    return false;
  }

  const ua = userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  if (/Lightpanda/i.test(ua)) {
    return false;
  }

  const message = typeof notice.message === "string" ? notice.message : "";
  const name = typeof notice.name === "string" ? notice.name : "";

  if (
    name === "ChunkLoadError" ||
    /failed to load chunk/i.test(message) ||
    /loading chunk/i.test(message)
  ) {
    return false;
  }

  if (
    message.includes('{"isTrusted":true}') ||
    (typeof (notice.originalError as { isTrusted?: unknown } | null | undefined)?.isTrusted === "boolean")
  ) {
    return false;
  }

  const stack: string =
    typeof notice.context?.stack === "string"
      ? notice.context.stack
      : typeof (notice.originalError as Error | undefined)?.stack === "string"
        ? String((notice.originalError as Error).stack)
        : "";

  const isHoneybadgerTransportFailure =
    /failed to fetch/i.test(message) &&
    (message.includes("/rls") ||
      stack.includes("/rls") ||
      hasCloudfrontUrl(stack));

  if (isHoneybadgerTransportFailure) {
    return false;
  }

  return true;
}

export const config = {
  apiKey: process.env.NEXT_PUBLIC_HONEYBADGER_API_KEY,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV || process.env.NODE_ENV,
  revision: process.env.NEXT_PUBLIC_HONEYBADGER_REVISION,
  ignoreBrowserExtensionErrors: true,
};

Honeybadger.configure(config);
Honeybadger.beforeNotify((notice) => shouldReportClientNotice(notice));
Honeybadger.logger.debug("Honeybadger configured for browser");

export const onRouterTransitionStart = captureRouterTransitionStart;
