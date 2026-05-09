/**
 * أسرار الجلسة والمشرف — في الإنتاج يجب ضبطها عبر البيئة (بدون قيم افتراضية ضعيفة).
 */
export function assertProductionSecurityConfig(): void {
  const isProduction = process.env.NODE_ENV === "production";

  const jwt = process.env.SESSION_SECRET?.trim() ?? "";
  if (jwt.length < 32) {
    if (isProduction) {
      throw new Error(
        "SESSION_SECRET is required in production (min 32 characters). Example: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"",
      );
    } else {
      console.warn(
        "[security] SESSION_SECRET not set — using insecure dev fallback. Set SESSION_SECRET before deploying.",
      );
    }
  }

  const sup = process.env.SUPERVISOR_MASTER_KEY?.trim() ?? "";
  if (sup.length < 16) {
    if (isProduction) {
      throw new Error(
        "SUPERVISOR_MASTER_KEY is required in production (min 16 random characters).",
      );
    } else {
      console.warn(
        "[security] SUPERVISOR_MASTER_KEY not set — using insecure dev fallback. Set SUPERVISOR_MASTER_KEY before deploying.",
      );
    }
  }

  const notifKey = process.env.SEND_NOTIFICATION_API_KEY?.trim() ?? "";
  if (!notifKey && isProduction) {
    throw new Error(
      "SEND_NOTIFICATION_API_KEY is required in production. Generate with: node -e \"console.log(require('crypto').randomBytes(24).toString('hex'))\"",
    );
  }
}

export function getJwtSecret(): string {
  const s = process.env.SESSION_SECRET?.trim() ?? "";
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET missing after production assert");
  }
  return "shootha_secret_2026_dev_only";
}

export function getSupervisorMasterKey(): string {
  const s = process.env.SUPERVISOR_MASTER_KEY?.trim() ?? "";
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SUPERVISOR_MASTER_KEY missing after production assert");
  }
  return "shootha_supervisor_2026_dev_only";
}
