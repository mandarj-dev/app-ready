import { connection } from "next/server";
import { isPasswordConfigured } from "@/lib/auth";
import { UnlockScreen } from "@/components/unlock-screen";

export const instant = false;

export default async function UnlockPage() {
  await connection();
  const configured = isPasswordConfigured();

  return <UnlockScreen configured={configured} />;
}
