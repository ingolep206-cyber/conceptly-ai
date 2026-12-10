"use strict";

import { FormEvent, useState } from "react";
import { Check, Copy, RefreshCw, Send, Sparkles } from "lucide-react";
import type { ChatMessage, Explanation } from "@/types/explanation";

export default function ExplanationView({
  explanation,
  level,
  topic,
  subject,
  onAction,
  busy,
}: {
  explanation: Explanation;
  level: string;
  topic: string;
  subject: string;
  onAction: (mode: "simpler" | "example" | "quiz" | "deeper") => void;
  busy: boolean;
}) {
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  async function copyExplanation() {
    const text = [
      explanation.title,
      `Simple meaning: ${explanation.simpleDefinition}`,
      `Why it matters: ${explanation.whyItMatters}`,
      `Analogy: ${explanation.analogy}`,
      `Steps:\n${explanation.steps.map((step, i) => `${i + 1}. ${step}`).join("\n")}`,
      `Worked example: ${explanation.example}`,
      `Key points:\n${explanation.keyPoints.map((point) => `- ${point}`).join("\n")}`,
      `Recap: ${explanation.recap}`,
    ].join("\n\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function askFollowUp(event: FormEvent) {
    event.preventDefault();
    const message = question.trim();
    if (message.length < 2) return;

    setQuestion("");
    setChat((current) => [...current, { role: "user", content: message }]);
    setChatLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level, subject: subject || undefined, message, context: JSON.stringify(explanation).slice(0, 12000) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to answer this question.");
      setChat((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setChat((current) => [...current, { role: "assistant", content: error instanceof Error ? error.message : "Unable to answer this question." }]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <section className="results" aria-labelledby="result-title">
      <div className="result-heading">
        <div>
          <p className="eyebrow">Your explanation</p>
          <h2 id="result-title">{explanation.title}</h2>
        </div>
        <span className="level-badge">{level}</span>
      </div>

      <article className="overview-panel">
        <p className="card-kicker">Overview</p>
        <p>{explanation.overview}</p>
      </article>

      <div className="study-layout">
      <div className="result-grid">
        <article className="result-card result-card-wide">
          <p className="card-kicker">Simple meaning</p>
          <p className="card-copy lead-copy">{explanation.simpleDefinition}</p>
        </article>

        <article className="result-card accent-card">
          <p className="card-kicker">Why it matters</p>
          <p className="card-copy">{explanation.whyItMatters}</p>
        </article>

        <article className="result-card">
          <p className="card-kicker">Real-life analogy</p>
          <p className="card-copy">{explanation.analogy}</p>
        </article>

        <article className="result-card">
          <p className="card-kicker">Prerequisites</p>
          <ul className="key-list">{explanation.prerequisites.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>

        {explanation.deepSections.map((section) => (
          <article className="result-card" key={section.heading}>
            <p className="card-kicker">{section.heading}</p>
            <p className="card-copy">{section.content}</p>
          </article>
        ))}

        <article className="result-card result-card-wide">
          <p className="card-kicker">How it works</p>
          <ol className="steps-list">
            {explanation.steps.map((step, index) => (
              <li key={step}><span>{index + 1}</span><p>{step}</p></li>
            ))}
          </ol>
        </article>

        <article className="result-card result-card-wide example-card">
          <p className="card-kicker">Worked example</p>
          <p className="card-copy example-copy">{explanation.example}</p>
          {explanation.examples.length > 0 && (
            <div className="example-list">{explanation.examples.map((item) => <p key={item}>{item}</p>)}</div>
          )}
        </article>

        <article className="result-card">
          <p className="card-kicker">Key points</p>
          <ul className="key-list">
            {explanation.keyPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </article>

        <article className="result-card">
          <p className="card-kicker">Common misconceptions</p>
          <ul className="key-list">{explanation.commonMisconceptions.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>

        <article className="result-card">
          <p className="card-kicker">Edge cases</p>
          <ul className="key-list">{explanation.edgeCases.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>

        <article className="result-card">
          <p className="card-kicker">Limitations</p>
          <ul className="key-list">{explanation.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>

        <article className="result-card">
          <p className="card-kicker">Recap</p>
          <p className="card-copy">{explanation.recap}</p>
        </article>

        <article className="flashcard-panel result-card-wide">
          <div className="quiz-heading"><div><p className="card-kicker">Study flashcards</p><h3>Test recall</h3></div></div>
          <div className="flashcard-grid">{explanation.flashcards.map((card) => (
            <details className="flashcard" key={card.front}><summary>{card.front}</summary><p>{card.back}</p></details>
          ))}</div>
        </article>

        <article className="quiz-card result-card-wide">
          <div className="quiz-heading">
            <div>
              <p className="card-kicker">Quick quiz</p>
              <h3>Check your understanding</h3>
            </div>
            <button className="icon-button" type="button" onClick={() => onAction("quiz")} disabled={busy} aria-label="Generate another quiz" title="Generate another quiz">
              <RefreshCw size={18} />
            </button>
          </div>
          <div className="quiz-list">
            {explanation.quiz.map((item, questionIndex) => (
              <fieldset className="quiz-question" key={`${item.question}-${questionIndex}`}>
                <legend>{questionIndex + 1}. {item.question}</legend>
                <div className="quiz-options">
                  {item.options.map((option) => {
                    const choice = selected[questionIndex];
                    const answered = choice !== undefined;
                    const isCorrect = option === item.answer;
                    const isChoice = choice === option;
                    let state = "";
                    if (answered && isCorrect) state = "correct";
                    else if (answered && isChoice) state = "incorrect";
                    return (
                      <button
                        type="button"
                        key={option}
                        className={`quiz-option ${state}`}
                        onClick={() => setSelected((current) => ({ ...current, [questionIndex]: option }))}
                        disabled={answered}
                      >
                        <span>{option}</span>
                        {answered && isCorrect && <Check size={16} />}
                      </button>
                    );
                  })}
                </div>
                {selected[questionIndex] !== undefined && <p className="quiz-explanation"><strong>{selected[questionIndex] === item.answer ? "Correct." : "Not quite."}</strong> {item.why}</p>}
              </fieldset>
            ))}
          </div>
        </article>
      </div>

      <aside className="chat-panel" aria-label="Ask follow-up questions">
        <div className="chat-heading"><p className="card-kicker">Concept tutor</p><h3>Ask about this topic</h3></div>
        <div className="chat-messages" aria-live="polite">
          {chat.length === 0 && (
            <div className="chat-empty">
              <p>Ask for a deeper explanation, a new example, or a comparison.</p>
              <button type="button" onClick={() => setQuestion("Explain the hardest part of this topic")}>Explain the hardest part</button>
              <button type="button" onClick={() => setQuestion("Give me another real-world example")}>Another real-world example</button>
            </div>
          )}
          {chat.map((message, index) => (
            <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
              <strong>{message.role === "user" ? "You" : "Conceptly"}</strong><p>{message.content}</p>
            </div>
          ))}
          {chatLoading && <div className="chat-message assistant"><strong>Conceptly</strong><p>Thinking through the answer…</p></div>}
        </div>
        <form className="chat-form" onSubmit={askFollowUp}>
          <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a follow-up…" maxLength={1000} aria-label="Follow-up question" />
          <button type="submit" disabled={chatLoading || question.trim().length < 2} aria-label="Send follow-up"><Send size={17} /></button>
        </form>
      </aside>
      </div>

      <div className="result-actions" aria-label="Explanation actions">
        <button type="button" className="secondary-button" onClick={copyExplanation}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Copied" : "Copy"}</button>
        <button type="button" className="secondary-button" onClick={() => onAction("simpler")} disabled={busy}><Sparkles size={17} />Explain more simply</button>
        <button type="button" className="secondary-button" onClick={() => onAction("deeper")} disabled={busy}><Sparkles size={17} />Go deeper</button>
        <button type="button" className="secondary-button" onClick={() => onAction("example")} disabled={busy}><RefreshCw size={17} />Try another example</button>
      </div>
    </section>
  );
}
