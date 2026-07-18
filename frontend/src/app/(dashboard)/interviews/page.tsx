"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInterviews, createInterview, type InterviewSession } from "@/lib/api/interviews";
import { Plus, Play, Eye } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function InterviewsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newInterview, setNewInterview] = useState({
    title: "",
    candidate_id: 1,
    question_count: 10,
    difficulty_filter: "medium",
    language: "zh-CN",
  });

  useEffect(() => { loadSessions(); }, []);

  async function loadSessions() {
    const data = await getInterviews();
    setSessions(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const session = await createInterview(newInterview);
    setSessions([session, ...sessions]);
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("interviews.title")}</h1>
          <p className="text-muted-foreground">{t("interviews.subtitle")}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" /> {t("interviews.new_session")}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>{t("interviews.new_title")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                placeholder={t("interviews.session_title_placeholder")}
                value={newInterview.title}
                onChange={(e) => setNewInterview({ ...newInterview, title: e.target.value })}
                required
              />
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">{t("interviews.difficulty")}</label>
                  <select
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    value={newInterview.difficulty_filter}
                    onChange={(e) => setNewInterview({ ...newInterview, difficulty_filter: e.target.value })}
                  >
                    <option value="easy">{t("questions.difficulty.easy")}</option>
                    <option value="medium">{t("questions.difficulty.medium")}</option>
                    <option value="hard">{t("questions.difficulty.hard")}</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">{t("interviews.language")}</label>
                  <select
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    value={newInterview.language}
                    onChange={(e) => setNewInterview({ ...newInterview, language: e.target.value })}
                  >
                    <option value="zh-CN">中文</option>
                    <option value="en-US">English</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">{t("interviews.question_count")}</label>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={newInterview.question_count}
                    onChange={(e) => setNewInterview({ ...newInterview, question_count: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t("questions.cancel")}</Button>
                <Button type="submit">{t("interviews.create_session")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.map((session) => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{session.title}</CardTitle>
              <Badge variant={session.status === "completed" ? "default" : session.status === "in_progress" ? "secondary" : "outline"}>
                {session.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                {session.question_count} {t("interviews.questions_suffix")} · {session.difficulty_filter || "medium"} {t("questions.difficulty.medium")}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push(`/interviews/${session.id}`)}
                >
                  <Eye className="w-4 h-4 mr-1" /> {t("interviews.view")}
                </Button>
                {session.status === "scheduled" && (
                  <Button size="sm" onClick={() => router.push(`/interviews/${session.id}?start=true`)}>
                    <Play className="w-4 h-4 mr-1" /> {t("interviews.start")}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {sessions.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-12">
            {t("interviews.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
