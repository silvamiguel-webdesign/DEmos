"use client";
import { useRouter } from "next/navigation";
import { useCallback, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Alert, Meter, Panel } from "@/components/ui/display";
import { inputClass } from "@/components/ui/form";
import { finishInterview, saveAnswer } from "@/modules/interviews/actions";
import { ANSWER_MAX } from "@/modules/interviews/schema";
import { useAutosave } from "./use-autosave";

type Question = { position: number; question: string; hint: string; answer: string };

export function InterviewRunner({ id, questions }: { id: string; questions: Question[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState(() => questions.map((q) => q.answer));
  const [step, setStep] = useState(() => Math.max(0, questions.findIndex((q) => !q.answer.trim())));
  const [message, setMessage] = useState<string>();
  const [finishing, start] = useTransition();
  const fieldId = useId();
  const sent = useRef(answers);

  const save = useCallback(async (next: string[]) => {
    for (const [i, text] of next.entries()) {
      if (text === sent.current[i]) continue;
      const result = await saveAnswer(id, questions[i]!.position, text);
      if (!result.ok) return result;
      sent.current = sent.current.map((t, j) => (j === i ? text : t));
    }
    return { ok: true };
  }, [id, questions]);
  const { status, error, flush } = useAutosave(answers, save);

  const current = questions[step]!;
  const last = step === questions.length - 1;
  const blank = answers.filter((a) => !a.trim()).length;

  const finish = () =>
    start(async () => {
      setMessage(undefined);
      if (!(await flush())) return;
      const result = await finishInterview(id);
      if (result.ok) router.refresh();
      else setMessage(result.message);
    });

  return (
    <Panel>
      <Meter label={`Pergunta ${step + 1}`} value={step + 1} max={questions.length} text={`${step + 1} de ${questions.length}`} />
      <label htmlFor={fieldId} className="mt-7 block text-2xl font-bold tracking-tight text-balance text-navy">{current.question}</label>
      <details className="mt-3 text-sm text-muted"><summary className="hover:text-navy">O que é que esta pergunta avalia?</summary><p className="mt-1.5">{current.hint}</p></details>
      <textarea
        key={step}
        id={fieldId}
        rows={9}
        maxLength={ANSWER_MAX}
        disabled={finishing}
        value={answers[step]}
        onChange={(e) => setAnswers((a) => a.map((x, i) => (i === step ? e.target.value : x)))}
        placeholder="Responde como responderias em voz alta."
        className={`${inputClass} mt-5`}
      />
      <div className="mt-1.5 flex justify-between text-sm text-muted">
        <span role="status">{status === "saving" ? "A guardar…" : status === "dirty" ? "Por guardar" : status === "error" ? "Não guardado" : "Guardado"}</span>
        <span className="tabular-nums">{answers[step]!.length}/{ANSWER_MAX}</span>
      </div>
      {error || message ? <div className="mt-4"><Alert tone="bad">{error ?? message}</Alert></div> : null}
      {last && blank > 0 && blank < questions.length ? <div className="mt-4"><Alert tone="warn">{blank === 1 ? "Falta responder a 1 pergunta, que contará como 0." : `Falta responder a ${blank} perguntas, que contarão como 0.`}</Alert></div> : null}
      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Button variant="outline" disabled={step === 0 || finishing} onClick={() => setStep(step - 1)}>Anterior</Button>
        {last ? (
          <Button onClick={finish} disabled={finishing || blank === questions.length}>{finishing ? "A avaliar, pode demorar um minuto…" : "Terminar e receber avaliação"}</Button>
        ) : (
          <Button variant="navy" disabled={finishing} onClick={() => { void flush(); setStep(step + 1); }}>Seguinte</Button>
        )}
      </div>
    </Panel>
  );
}
