"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  isPasswordConfigured,
  isUnlocked,
  passwordsMatch,
  SESSION_COOKIE,
  signSession,
} from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  addMetric,
  createModel,
  deleteMetric,
  deleteModel,
  deleteRun,
  logRun,
  updateRun,
} from "@/lib/data";
import { applyMetricFormulasNumeric } from "@/lib/metric-formulas";

async function requireMutation(): Promise<void> {
  assertSameOriginMutation(await headers());
  if (!(await isUnlocked())) {
    throw new Error("Locked");
  }
}

export async function unlockAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  assertSameOriginMutation(await headers());
  if (!isPasswordConfigured()) {
    return { error: "Lab password is not configured for this deployment." };
  }
  const password = String(formData.get("password") ?? "");
  if (!passwordsMatch(password)) {
    return { error: "Wrong password — try again, lab partner." };
  }
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await signSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/");
}

export async function lockAction(): Promise<void> {
  assertSameOriginMutation(await headers());
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/unlock");
}

export async function createModelAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireMutation();
  const name = String(formData.get("name") ?? "").trim();
  const accent = String(formData.get("accent") ?? "teal").trim() || "teal";
  if (!name) return { error: "Give your model a name." };
  const model = await createModel(name, accent);
  revalidatePath("/");
  redirect(`/models/${model.id}`);
}

export async function deleteModelAction(modelId: string): Promise<void> {
  await requireMutation();
  await deleteModel(modelId);
  revalidatePath("/");
  redirect("/");
}

export type UpsertRunPayload = {
  runId?: string;
  version_label: string;
  notes: string;
  values: Record<string, number | "">;
};

function parseMetricValues(
  values: Record<string, number | "">,
): { ok: true; values: Record<string, number> } | { ok: false; error: string } {
  const parsed: Record<string, number> = {};
  for (const [key, raw] of Object.entries(values)) {
    if (raw === "" || raw == null) continue;
    const num = typeof raw === "number" ? raw : Number(raw);
    if (Number.isNaN(num)) {
      return { ok: false, error: `“${key}” must be a number.` };
    }
    // Legacy accuracy is Within 1 day %.
    const normalizedKey = key === "accuracy" ? "within_1d_pct" : key;
    if (parsed[normalizedKey] == null) {
      parsed[normalizedKey] = num;
    }
  }
  if (Object.keys(parsed).length === 0) {
    return { ok: false, error: "Enter at least one metric value." };
  }
  return { ok: true, values: parsed };
}

export async function upsertRunAction(
  modelId: string,
  payload: UpsertRunPayload,
): Promise<{ error?: string; improved?: boolean; message?: string }> {
  await requireMutation();
  const version = payload.version_label.trim();
  const notes = payload.notes.trim();
  if (!version) return { error: "Version label is required." };

  const parsed = parseMetricValues(payload.values);
  if (!parsed.ok) return { error: parsed.error };
  const values = applyMetricFormulasNumeric(parsed.values);

  try {
    const result = payload.runId
      ? await updateRun(modelId, payload.runId, {
          version_label: version,
          notes,
          values,
        })
      : await logRun(modelId, {
          version_label: version,
          notes,
          values,
        });
    revalidatePath(`/models/${modelId}`);
    revalidatePath("/");
    return {
      improved: result.improved,
      message: result.improved ? "improved" : "saved",
    };
  } catch (error) {
    console.error("upsertRun failed", error);
    return { error: "Couldn't save — try again." };
  }
}

export async function addMetricAction(
  modelId: string,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireMutation();
  const label = String(formData.get("label") ?? "").trim();
  const keyRaw = String(formData.get("key") ?? "").trim().toLowerCase();
  const unit = String(formData.get("unit") ?? "").trim();
  const higher = String(formData.get("higher_is_better") ?? "true") === "true";
  const key = keyRaw || label.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  if (!label || !key) return { error: "Label is required." };
  if (!/^[a-z][a-z0-9_]*$/.test(key)) {
    return { error: "Key must be snake_case letters/numbers." };
  }
  try {
    await addMetric(modelId, {
      key,
      label,
      unit,
      higher_is_better: higher,
    });
    revalidatePath(`/models/${modelId}`);
    return {};
  } catch (error) {
    console.error("addMetric failed", error);
    return { error: "Couldn't add metric — key may already exist." };
  }
}

export async function deleteMetricAction(
  modelId: string,
  metricId: string,
): Promise<void> {
  await requireMutation();
  await deleteMetric(metricId);
  revalidatePath(`/models/${modelId}`);
}

export async function deleteRunAction(
  modelId: string,
  runId: string,
): Promise<void> {
  await requireMutation();
  await deleteRun(runId);
  revalidatePath(`/models/${modelId}`);
  revalidatePath("/");
}
