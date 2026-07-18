"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getEvaluations, type EvaluationReport } from "@/lib/api/interviews";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Trophy, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const recommendationIcons: Record<string, typeof Trophy> = {
  hire: CheckCircle2,
  strong_hire: Trophy,
  weak_hire: AlertTriangle,
  no_recommendation: XCircle,
};

const recommendationColors: Record<string, string> = {
  hire: "text-green-600",
  strong_hire: "text-emerald-600",
  weak_hire: "text-amber-600",
  no_recommendation: "text-red-600",
};

export default function ResultsPage() {
  const { t } = useI18n();
  const [evaluations, setEvaluations] = useState<EvaluationReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEvaluations()
      .then((data) => { setEvaluations(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12">{t("common.loading")}</div>;

  const chartData = evaluations.map((e) => ({
    name: `Session #${e.session_id}`,
    overall: e.overall_score,
    technical: e.technical_score,
    communication: e.communication_score,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("results.title")}</h1>
        <p className="text-muted-foreground">{t("results.subtitle")}</p>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>{t("results.score_overview")}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" fontSize={12} />
                <YAxis domain={[0, 10]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="overall" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="technical" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="communication" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {evaluations.map((eval_) => {
          const Icon = recommendationIcons[eval_.recommendation] || XCircle;
          return (
            <Card key={eval_.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Session #{eval_.session_id}</CardTitle>
                  <Icon className={`w-5 h-5 ${recommendationColors[eval_.recommendation] || "text-gray-400"}`} />
                </div>
                <Badge>{eval_.recommendation.replace("_", " ")}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {[
                    { label: t("results.overall"), value: eval_.overall_score, color: "bg-blue-500" },
                    { label: t("results.technical"), value: eval_.technical_score, color: "bg-green-500" },
                    { label: t("results.communication"), value: eval_.communication_score, color: "bg-amber-500" },
                    { label: t("results.problem_solving"), value: eval_.problem_solving_score, color: "bg-purple-500" },
                  ].map((score) => (
                    <div key={score.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{score.label}</span>
                        <span className="font-medium">{score.value.toFixed(1)}/10</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${score.color} rounded-full transition-all`}
                          style={{ width: `${(score.value / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {eval_.summary && (
                  <div>
                    <h4 className="text-sm font-medium mb-1">{t("results.summary")}</h4>
                    <p className="text-sm text-muted-foreground">{eval_.summary}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-sm">
                  {eval_.strengths && (
                    <div>
                      <h4 className="font-medium text-green-600 mb-1">{t("results.strengths")}</h4>
                      <p className="text-muted-foreground">{eval_.strengths}</p>
                    </div>
                  )}
                  {eval_.weaknesses && (
                    <div>
                      <h4 className="font-medium text-red-600 mb-1">{t("results.weaknesses")}</h4>
                      <p className="text-muted-foreground">{eval_.weaknesses}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {evaluations.length === 0 && (
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            {t("results.empty")}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
