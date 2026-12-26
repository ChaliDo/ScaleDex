// Only the isolated upload-test mode accepts a test admin UID.
export const ADMIN_UID = import.meta.env.MODE === "upload-test"
  ? (import.meta.env.VITE_TEST_ADMIN_UID || "")
  : "gfWu8OkoaMP7jifEzRrxO8YqcZ22";
