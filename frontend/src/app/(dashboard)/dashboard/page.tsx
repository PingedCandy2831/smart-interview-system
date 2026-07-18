"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getInterviews, type InterviewSession } from "@/lib/api/interviews";
import { getQuestions } from "@/lib/api/questions";
import { BarChart3, Users, Clock, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function DashboardPage() {
  const { t } = useI18n();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [questions, setQuestions] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getInterviews(), getQuestions()]).then(([interviews, qs]) => {
      setSessions(interviews);
      setQuestions(qs.length);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const stats = [
    { label: t("dashboard.stats.sessions"), value: sessions.length, icon: Clock, color: "text-blue-600" },
    { label: t("dashboard.stats.questions"), value: questions, icon: BarChart3, color: "text-green-600" },
    { label: t("dashboard.stats.completed"), value: sessions.filter((s) => s.status === "completed").length, icon: CheckCircle2, color: "text-emerald-600" },
    { label: t("dashboard.stats.in_progress"), value: sessions.filter((s) => s.status === "in_progress").length, icon: Users, color: "text-amber-600" },
  ];

  if (loading) {
    return <div className="text-center py-12">{t("common.loading")}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("dashboard.title")}</h1>
        <p className="text-muted-foreground">{t("dashboard.welcome")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6 flex items-center gap-4">
              <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.recent_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              {t("dashboard.no_sessions")}
            </p>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div>
                    <Link href={`/interviews/${session.id}`} className="font-medium hover:underline">
                      {session.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {t("dashboard.created")} {new Date(session.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={session.status === "completed" ? "default" : session.status === "in_progress" ? "secondary" : "outline"}>
                    {session.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <a href="/questions" className="flex-1">
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer text-center py-8">
            <CardContent>
              <BarChart3 className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="font-medium">{t("dashboard.manage_questions")}</div>
            </CardContent>
          </Card>
        </a>
        <a href="/interviews" className="flex-1">
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer text-center py-8">
            <CardContent>
              <Clock className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="font-medium">{t("dashboard.start_interview")}</div>
            </CardContent>
          </Card>
        </a>
      </div>
    </div>
  );
}
