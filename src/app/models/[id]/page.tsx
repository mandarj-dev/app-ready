import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ensureDefaultMetrics,
  getModel,
  listRunsWithMetrics,
} from "@/lib/data";
import { ModelDetailClient } from "@/components/model-detail-client";

export const instant = false;

export default async function ModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const model = await getModel(id);
  if (!model) notFound();
  const [metrics, runs] = await Promise.all([
    ensureDefaultMetrics(id),
    listRunsWithMetrics(id),
  ]);

  return (
    <ModelDetailClient model={model} metrics={metrics} runs={runs} />
  );
}
