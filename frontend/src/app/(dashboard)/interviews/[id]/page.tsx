"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  startInterview,
  sendMessage,
  getMessages,
  endInterview,
  getInterview,
  type ConversationMessage,
  type InterviewSession,
} from "@/lib/api/interviews";
import { Send, Loader2, Flag } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function InterviewDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const { t } = useI18n();
  const sessionId = parseInt(params.id as string || "0");

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    loadData();
  }, [sessionId]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  async function loadData() {
    try {
      const [s, msgs] = await Promise.all([getInterview(sessionId), getMessages(sessionId)]);
      setSession(s);
      setMessages(msgs);
    } catch {
      router.push("/interviews");
    } finally {
      setLoading(false);
    }
  }

  async function handleStart() {
    setLoading(true);
    try {
      const firstQuestion = await startInterview(sessionId);
      setMessages([{
        id: 0,
        session_id: sessionId,
        role: "interviewer",
        content: firstQuestion,
        created_at: new Date().toISOString(),
      }]);
      setSession((prev) => prev ? { ...prev, status: "in_progress" } : null);
    } catch {
      alert(t("interview.detail.alert.start_failed"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input;
    setInput("");
    setSending(true);

    try {
      // Show user message immediately
      const userMsg: ConversationMessage = {
        id: Date.now(),
        session_id: sessionId,
        role: "candidate",
        content: text,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // Send to backend and get AI response
      const aiMsg = await sendMessage(sessionId, text);
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setSending(false);
    }
  }

  async function handleEnd() {
    setEvaluating(true);
    try {
      await endInterview(sessionId);
      setSession((prev) => prev ? { ...prev, status: "completed" } : null);
      alert(t("interview.detail.alert.ended"));
      router.push("/results");
    } catch {
      alert(t("interview.detail.alert.end_failed"));
    }
    setEvaluating(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{session.title}</h1>
          <Badge variant={session.status === "completed" ? "default" : session.status === "in_progress" ? "secondary" : "outline"}>
            {session.status}
          </Badge>
        </div>
        <div className="flex gap-2">
          {session.status === "scheduled" && (
            <Button onClick={handleStart} disabled={loading}>
              <Flag className="w-4 h-4 mr-2" /> {t("interview.detail.start")}
            </Button>
          )}
          {session.status === "in_progress" && (
            <Button variant="destructive" onClick={handleEnd} disabled={evaluating}>
              {evaluating ? t("interview.detail.evaluating") : t("interview.detail.end")}
            </Button>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <Card className="flex-1 min-h-[500px] flex flex-col">
        <CardContent className="flex-1 p-4 overflow-y-auto space-y-4" style={{ maxHeight: "60vh" }}>
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-20">
              {session.status === "scheduled"
                ? t("interview.detail.click_start")
                : t("interview.detail.no_messages")}
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "candidate" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[70%] rounded-lg p-3 ${
                  msg.role === "candidate"
                    ? "bg-blue-600 text-white"
                    : "bg-muted"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.role === "candidate" ? "text-blue-200" : "text-muted-foreground"}`}>
                  {msg.role === "interviewer" ? t("interview.detail.ai") : t("interview.detail.you")} · {new Date(msg.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>
      </Card>

      {/* Input */}
      {session.status === "in_progress" && (
        <form onSubmit={handleSend} className="flex gap-2">
          <Textarea
            placeholder={t("interview.detail.placeholder")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 min-h-[60px]"
            disabled={sending}
          />
          <Button type="submit" disabled={sending || !input.trim()} className="self-end h-10">
            <Send className="w-4 h-4" /> {t("interview.detail.send")}
          </Button>
        </form>
      )}
    </div>
  );
}
