import React from 'react';
import { AcademyLanguage, InteractiveQuestion } from '../../types/academy';
import { pickText } from '../../data/academy/i18n';
import {
  getQuestionTypeLabel,
  QuestionEvaluationResult,
  QuestionResponseValue,
} from '../../utils/academyQuizEngine';
import { AcademyDiagramRenderer } from './AcademyDiagramRenderer';

interface InteractiveQuestionCardProps {
  question: InteractiveQuestion;
  index: number;
  lang: AcademyLanguage;
  value: QuestionResponseValue | undefined;
  evaluation?: QuestionEvaluationResult;
  onChange: (val: QuestionResponseValue) => void;
  disabled?: boolean;
}

export function InteractiveQuestionCard({
  question,
  index,
  lang,
  value,
  evaluation,
  onChange,
  disabled = false,
}: InteractiveQuestionCardProps) {
  const typeLabel = pickText(getQuestionTypeLabel(question.type, lang), lang);

  return (
    <div className="bg-surface-container-low p-5 sm:p-6 rounded-2xl border border-outline-variant/25 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-primary font-semibold">
          Otázka {index + 1} · {typeLabel}
        </span>
        {evaluation && (
          <span
            className={`font-semibold ${
              evaluation.isCorrect ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {evaluation.isCorrect
              ? 'Správne (100 %)'
              : evaluation.scoreFraction > 0
              ? `Čiastočne správne (${Math.round(evaluation.scoreFraction * 100)} %)`
              : 'Nesprávne (0 %)'}
          </span>
        )}
      </div>

      <h3 className="font-title-md text-base text-on-surface font-semibold leading-snug">
        {pickText(question.prompt, lang)}
      </h3>

      {question.type === 'simulation-based' && question.simulationContext && (
        <p className="text-xs font-mono text-electric bg-electric/10 border border-electric/25 rounded-lg px-3 py-2">
          {pickText(question.simulationContext, lang)}
        </p>
      )}

      {/* 1, 9, 10: Single-choice / Scientific problem / Simulation-based */}
      {(question.type === 'single-choice' ||
        question.type === 'scientific-problem' ||
        question.type === 'simulation-based') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((opt, optIdx) => {
            const selected = value === optIdx;
            let cls = 'bg-surface-container border-outline-variant/25 text-on-surface hover:bg-surface-container-high';
            if (evaluation) {
              if (optIdx === question.correctIndex) {
                cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold';
              } else if (selected && !evaluation.isCorrect) {
                cls = 'bg-rose-500/20 border-rose-500 text-rose-300';
              }
            } else if (selected) {
              cls = 'bg-primary/20 border-primary text-primary font-medium';
            }
            return (
              <button
                key={optIdx}
                type="button"
                disabled={disabled}
                onClick={() => onChange(optIdx)}
                className={`p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${cls}`}
              >
                {pickText(opt, lang)}
              </button>
            );
          })}
        </div>
      )}

      {/* 2: Multi-select */}
      {question.type === 'multi-select' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((opt, optIdx) => {
            const arr = Array.isArray(value) ? value : [];
            const checked = arr.includes(optIdx);
            const isTarget = question.correctIndices.includes(optIdx);
            let cls = 'bg-surface-container border-outline-variant/25 text-on-surface hover:bg-surface-container-high';
            if (evaluation) {
              if (isTarget) cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300';
              else if (checked) cls = 'bg-rose-500/20 border-rose-500 text-rose-300';
            } else if (checked) {
              cls = 'bg-primary/20 border-primary text-primary';
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={disabled}
                onClick={() => {
                  const next = checked ? arr.filter((i) => i !== optIdx) : [...arr, optIdx];
                  onChange(next);
                }}
                className={`p-3.5 rounded-xl border text-left text-sm flex items-center gap-2.5 cursor-pointer ${cls}`}
              >
                <span className="material-symbols-outlined text-base">
                  {checked ? 'check_box' : 'check_box_outline_blank'}
                </span>
                <span>{pickText(opt, lang)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 3: True / False */}
      {question.type === 'true-false' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-on-surface bg-surface-container p-4 rounded-xl border border-outline-variant/20">
            „{pickText(question.statement, lang)}“
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((boolVal) => {
              const selected = value === boolVal;
              let cls = 'bg-surface-container border-outline-variant/25 text-on-surface hover:bg-surface-container-high';
              if (evaluation) {
                if (boolVal === question.correctAnswer) {
                  cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold';
                } else if (selected) {
                  cls = 'bg-rose-500/20 border-rose-500 text-rose-300';
                }
              } else if (selected) {
                cls = 'bg-primary/20 border-primary text-primary font-semibold';
              }
              return (
                <button
                  key={String(boolVal)}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(boolVal)}
                  className={`p-3 rounded-xl border text-sm font-medium cursor-pointer ${cls}`}
                >
                  {boolVal ? 'Pravda' : 'Nepravda'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4: Fill in the blank */}
      {question.type === 'fill-blank' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {pickText(question.templateText, lang)}
          </p>
          <input
            type="text"
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Zadajte chýbajúci odborný pojem…"
            className="w-full sm:w-80 bg-surface-container border border-outline-variant/35 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
      )}

      {/* 5: Term matching */}
      {question.type === 'term-match' && (
        <div className="flex flex-col gap-3">
          {question.pairs.map((pair) => {
            const mapping = typeof value === 'object' && !Array.isArray(value) ? value : {};
            const selectedRightId = mapping[pair.id] || '';
            return (
              <div
                key={pair.id}
                className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-surface-container p-3 rounded-xl border border-outline-variant/20"
              >
                <span className="text-sm font-semibold text-primary">
                  {pickText(pair.left, lang)}
                </span>
                <select
                  disabled={disabled}
                  value={selectedRightId}
                  onChange={(e) =>
                    onChange({
                      ...mapping,
                      [pair.id]: e.target.value,
                    })
                  }
                  className="bg-surface-container-lowest border border-outline-variant/35 rounded-lg px-3 py-2 text-xs sm:text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="">-- Vyberte zodpovedajúcu definíciu --</option>
                  {question.pairs.map((optPair) => (
                    <option key={optPair.id} value={optPair.id}>
                      {pickText(optPair.right, lang)}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {/* 6: Image / Diagram Matching */}
      {question.type === 'image-match' && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-on-surface-variant">
            Cieľ: {pickText(question.targetDescription, lang)}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.items.map((item) => {
              const selected = value === item.id;
              let cls = 'border-outline-variant/25 hover:border-primary/50';
              if (evaluation) {
                if (item.id === question.correctItemId) cls = 'border-emerald-500 ring-1 ring-emerald-500/40';
                else if (selected) cls = 'border-rose-500';
              } else if (selected) {
                cls = 'border-primary ring-1 ring-primary/40';
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(item.id)}
                  className={`text-left bg-surface-container rounded-xl p-3 border transition-all cursor-pointer flex flex-col gap-2 ${cls}`}
                >
                  <AcademyDiagramRenderer type={item.visualKind} compact />
                  <span className="text-xs font-semibold text-on-surface">
                    {pickText(item.label, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 7: Calculation */}
      {question.type === 'calculation' && (
        <div className="flex flex-col gap-3">
          <div className="text-xs font-mono text-electric bg-surface-container p-3 rounded-xl border border-electric/20">
            Vzorec / nápoveda: {question.formulaHint}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              disabled={disabled}
              value={typeof value === 'string' || typeof value === 'number' ? String(value) : ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={`Zadajte číselný výsledok (${question.unit})`}
              className="w-56 bg-surface-container border border-outline-variant/35 rounded-xl px-4 py-2.5 text-sm font-mono tabular-nums text-on-surface focus:border-primary focus:outline-none"
            />
            <span className="text-sm font-mono text-primary">{question.unit}</span>
          </div>
        </div>
      )}

      {/* 8: Open-ended */}
      {question.type === 'open-ended' && (
        <div className="flex flex-col gap-2">
          <textarea
            rows={3}
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Napíšte stručné vedecké vysvetlenie (aspoň 5 slov a kľúčové pojmy)…"
            className="w-full bg-surface-container border border-outline-variant/35 rounded-xl p-3 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
      )}

      {/* Detailed Evaluation Feedback */}
      {evaluation && (
        <div
          className={`p-4 rounded-xl border text-xs flex flex-col gap-1.5 ${
            evaluation.isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
          }`}
        >
          {evaluation.whyWrong && (
            <p className="font-semibold text-rose-300">
              Prečo je odpoveď nesprávna: {evaluation.whyWrong}
            </p>
          )}
          <p className="text-on-surface">
            <strong className="text-primary">Správne riešenie:</strong> {evaluation.correctSolutionText}
          </p>
          <p className="text-on-surface-variant leading-relaxed">{evaluation.explanationText}</p>
        </div>
      )}
    </div>
  );
}
