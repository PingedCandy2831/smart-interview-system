"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getInterviews, getEvaluations } from "@/lib/api/interviews";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { useI18n } from "@/lib/i18n";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const { t } = useI18n();
  const [sessions, setSessions] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getInterviews(), getEvaluations()])
      .then(([s, e]) => { setSessions(s); setEvaluations(e); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12">{t("common.loading")}</div>;

  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.status === "completed").length;
  const avgScore = evaluations.length > 0
    ? evaluations.reduce((sum, e) => sum + e.overall_score, 0) / evaluations.length
    : 0;
  const hireCount = evaluations.filter((e) => e.recommendation === "hire" || e.recommendation === "strong_hire").length;
  const passRate = evaluations.length > 0 ? (hireCount / evaluations.length) * 100 : 0;

  const statusData = [
    { name: t("analytics.status.scheduled"), value: sessions.filter((s) => s.status === "scheduled").length },
    { name: t("analytics.status.in_progress"), value: sessions.filter((s) => s.status === "in_progress").length },
    { name: t("analytics.status.completed"), value: completedSessions },
  ];

  const scoreData = evaluations.map((e) => ({
    name: `#${e.session_id}`,
    score: e.overall_score,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("analytics.title")}</h1>
        <p className="text-muted-foreground">{t("analytics.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{totalSessions}</div>
            <div className="text-sm text-muted-foreground">{t("analytics.total_sessions")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{completedSessions}</div>
            <div className="text-sm text-muted-foreground">{t("analytics.completed")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{avgScore.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">{t("analytics.avg_score")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{passRate.toFixed(0)}%</div>
            <div className="text-sm text-muted-foreground">{t("analytics.pass_rate")}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>{t("analytics.score_distribution")}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scoreData}>
                <XAxis dataKey="name" fontSize={12} />
                <YAxis domain={[0, 10]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("analytics.session_status")}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {statusData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {evaluations.length > 0 && (
        <Card>
          <CardHeader><CardTitle>{t("analytics.avg_scores")}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { name: t("analytics.category.overall"), value: avgScore },
                  { name: t("analytics.category.technical"), value: evaluations.reduce((s, e) => s + e.technical_score, 0) / evaluations.length },
                  { name: t("analytics.category.communication"), value: evaluations.reduce((s, e) => s + e.communication_score, 0) / evaluations.length },
                  { name: t("analytics.category.problem_solving"), value: evaluations.reduce((s, e) => s + e.problem_solving_score, 0) / evaluations.length },
                ]}
              >
                <XAxis dataKey="name" fontSize={12} />
                <YAxis domain={[0, 10]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]}>
                  {[avgScore, 0, 0, 0].map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
