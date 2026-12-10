"use strict";

import { useState } from "react";
import { Check, Copy, RefreshCw, Sparkles } from "lucide-react";
import type { Explanation } from "@/types/explanation";

export default function ExplanationView({
  explanation,
  level,
  onAction,
  busy,
}: {
  explanation: Explanation;
  level: string;
  onAction: (mode: "simpler" | "example" | "quiz") => void;
  busy: boolean;
}) {
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);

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

  return (
    <section className="results" aria-labelledby="result-title">
      <div className="result-heading">
        <div>
          <p className="eyebrow">Your explanation</p>
          <h2 id="result-title">{explanation.title}</h2>
        </div>
        <span className="level-badge">{level}</span>
      </div>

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
        </article>

        <article className="result-card">
          <p className="card-kicker">Key points</p>
          <ul className="key-list">
            {explanation.keyPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </article>

        <article className="result-card">
          <p className="card-kicker">Recap</p>
          <p className="card-copy">{explanation.recap}</p>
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

      <div className="result-actions" aria-label="Explanation actions">
        <button type="button" className="secondary-button" onClick={copyExplanation}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Copied" : "Copy"}</button>
        <button type="button" className="secondary-button" onClick={() => onAction("simpler")} disabled={busy}><Sparkles size={17} />Explain more simply</button>
        <button type="button" className="secondary-button" onClick={() => onAction("example")} disabled={busy}><RefreshCw size={17} />Try another example</button>
      </div>
    </section>
  );
}
