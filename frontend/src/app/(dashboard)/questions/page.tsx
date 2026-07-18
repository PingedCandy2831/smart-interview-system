"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getQuestions, createQuestion, deleteQuestion, type Question } from "@/lib/api/questions";
import { Plus, Search, Trash2, Edit2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function QuestionsPage() {
  const { t } = useI18n();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newQ, setNewQ] = useState({ content: "", question_type: "open_ended", difficulty: "medium", tags: "" });

  useEffect(() => { loadQuestions(); }, [search]);

  async function loadQuestions() {
    const qs = await getQuestions({ search, page: 1, page_size: 50 });
    setQuestions(qs);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const q = await createQuestion(newQ);
    setQuestions([q, ...questions]);
    setNewQ({ content: "", question_type: "open_ended", difficulty: "medium", tags: "" });
    setShowForm(false);
  }

  async function handleDelete(id: number) {
    await deleteQuestion(id);
    setQuestions(questions.filter((q) => q.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("questions.title")}</h1>
          <p className="text-muted-foreground">{t("questions.subtitle")}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" /> {t("questions.add")}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>{t("questions.new_title")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                placeholder={t("questions.content_placeholder")}
                value={newQ.content}
                onChange={(e) => setNewQ({ ...newQ, content: e.target.value })}
                required
              />
              <div className="flex gap-3">
                <select
                  className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={newQ.question_type}
                  onChange={(e) => setNewQ({ ...newQ, question_type: e.target.value })}
                >
                  <option value="open_ended">{t("questions.type.open_ended")}</option>
                  <option value="multiple_choice">{t("questions.type.multiple_choice")}</option>
                  <option value="coding">{t("questions.type.coding")}</option>
                  <option value="behavioral">{t("questions.type.behavioral")}</option>
                </select>
                <select
                  className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={newQ.difficulty}
                  onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value })}
                >
                  <option value="easy">{t("questions.difficulty.easy")}</option>
                  <option value="medium">{t("questions.difficulty.medium")}</option>
                  <option value="hard">{t("questions.difficulty.hard")}</option>
                </select>
                <Input
                  placeholder={t("questions.tags_placeholder")}
                  value={newQ.tags}
                  onChange={(e) => setNewQ({ ...newQ, tags: e.target.value })}
                  className="flex-1"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t("questions.cancel")}</Button>
                <Button type="submit">{t("questions.create")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder={t("questions.search_placeholder")}
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {questions.map((q) => (
          <Card key={q.id}>
            <CardContent className="pt-6 flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="font-medium">{q.content}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">{q.difficulty}</Badge>
                  <Badge variant="outline">{q.question_type}</Badge>
                  {q.tags && (
                    <Badge variant="secondary">{q.tags}</Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDelete(q.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {questions.length === 0 && (
          <p className="text-center text-muted-foreground py-8">{t("questions.empty")}</p>
        )}
      </div>
    </div>
  );
}
