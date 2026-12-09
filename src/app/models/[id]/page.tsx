import { notFound } from "next/navigation";
import {
  getModel,
  listMetrics,
  listRunsWithMetrics,
} from "@/lib/data";
import { ModelDetailClient } from "@/components/model-detail-client";

export const instant = false;

export default async function ModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const model = await getModel(id);
  if (!model) notFound();
  const [metrics, runs] = await Promise.all([
    listMetrics(id),
    listRunsWithMetrics(id),
  ]);

  return (
    <ModelDetailClient model={model} metrics={metrics} runs={runs} />
  );
}
