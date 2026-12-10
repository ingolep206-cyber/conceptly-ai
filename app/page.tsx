"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, BookOpen, ChevronDown } from "lucide-react";
import ExplanationView from "@/components/ExplanationView";
import LoadingState from "@/components/LoadingState";
import type { Difficulty, Explanation } from "@/types/explanation";

const examples = ["Photosynthesis", "Pointers in C", "DBMS Normalization"];

export default function Home() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<Difficulty>("Beginner");
  const [subject, setSubject] = useState("");
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(mode: "explain" | "simpler" | "example" | "quiz" | "deeper" = "explain") {
    if (topic.trim().length < 2) {
      setError("Enter a topic with at least 2 characters.");
      return;
    }
    if (topic.trim().length > 200) {
      setError("Keep the topic to 200 characters or fewer.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), level, subject: subject.trim() || undefined, mode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't generate this right now.");
      setExplanation(data.explanation);
      requestAnimationFrame(() => document.getElementById("result-title")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We couldn't generate this right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void generate("explain");
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Conceptly home">
          <span className="brand-mark"><BookOpen size={21} strokeWidth={2.2} /></span>
          <span>Conceptly</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <button type="button" className="saved-link" disabled title="Saved explanations require sign-in">Saved</button>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Clear learning, one idea at a time</p>
          <h1>Understand any concept, <em>simply.</em></h1>
          <p className="hero-description">Turn confusing topics into clear explanations, examples, and quick checks.</p>
        </div>

        <form className="topic-form" onSubmit={submit} noValidate>
          <label htmlFor="topic">What do you want to understand today?</label>
          <div className="topic-input-wrap">
            <input
              id="topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Try “Binary Search”"
              maxLength={200}
              aria-describedby={error ? "form-error" : undefined}
              aria-invalid={Boolean(error)}
            />
          </div>

          <div className="form-controls">
            <div className="select-field">
              <label htmlFor="level">Difficulty</label>
              <div className="select-wrap">
                <select id="level" value={level} onChange={(event) => setLevel(event.target.value as Difficulty)}>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </div>

            <div className="subject-field">
              <label htmlFor="subject">Subject <span>(optional)</span></label>
              <input id="subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Computer Science" maxLength={80} />
            </div>

            <button className="primary-button" type="submit" disabled={loading || !topic.trim()}>
              {loading ? "Creating…" : "Explain concept"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </div>

          {error && <p className="form-error" id="form-error" role="alert">{error}</p>}

          <div className="topic-chips" aria-label="Example topics">
            <span>Try:</span>
            {examples.map((example) => (
              <button type="button" key={example} onClick={() => setTopic(example)}>{example}</button>
            ))}
          </div>
        </form>

        <p className="disclaimer">AI-generated explanations may contain mistakes. Verify important details.</p>
      </section>

      {loading && <LoadingState />}

      {explanation && !loading && (
        <ExplanationView
          explanation={explanation}
          level={level}
          topic={topic}
          subject={subject}
          onAction={(mode) => void generate(mode)}
          busy={loading}
        />
      )}

      <footer id="about">
        <div>
          <strong>Conceptly</strong>
          <p>AI-assisted learning should support study, not replace course material or trusted sources.</p>
        </div>
        <p>Do not submit sensitive personal information.</p>
      </footer>
    </main>
  );
}
