import { AcademyLanguage, InteractiveQuestion, LocalizedText } from '../types/academy';
import { pickText } from '../data/academy/i18n';

export type QuestionResponseValue =
  | number // single-choice / scientific-problem / simulation-based
  | number[] // multi-select
  | boolean // true-false
  | string // fill-blank / image-match / calculation / open-ended
  | Record<string, string>; // term-match (leftId -> rightId)

export interface QuestionEvaluationResult {
  questionId: string;
  isCorrect: boolean;
  scoreFraction: number; // 0 to 1
  whyWrong?: string;
  correctSolutionText: string;
  explanationText: string;
}

function normalizeStr(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function evaluateInteractiveQuestion(
  question: InteractiveQuestion,
  answer: QuestionResponseValue | undefined,
  lang: AcademyLanguage = 'sk'
): QuestionEvaluationResult {
  const explanationText = pickText(question.explanation, lang);

  if (answer === undefined || answer === null) {
    return {
      questionId: question.id,
      isCorrect: false,
      scoreFraction: 0,
      whyWrong: lang === 'en' ? 'No answer provided.' : 'Nebola zadaná žiadna odpoveď.',
      correctSolutionText: explanationText,
      explanationText,
    };
  }

  switch (question.type) {
    case 'single-choice':
    case 'scientific-problem':
    case 'simulation-based': {
      const chosen = typeof answer === 'number' ? answer : -1;
      const isCorrect = chosen === question.correctIndex;
      const correctOpt = pickText(question.options[question.correctIndex], lang);
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: isCorrect ? 1 : 0,
        whyWrong: isCorrect
          ? undefined
          : pickText(question.wrongHint, lang) ||
            `Zvolená možnosť nezodpovedá fyzikálnemu princípu. Správne riešenie je: „${correctOpt}“.`,
        correctSolutionText: correctOpt,
        explanationText,
      };
    }

    case 'multi-select': {
      const chosenSet = new Set(Array.isArray(answer) ? answer : []);
      const targetSet = new Set(question.correctIndices);
      const allExact =
        chosenSet.size === targetSet.size &&
        Array.from(targetSet).every((idx) => chosenSet.has(idx));
      const correctLabels = question.correctIndices
        .map((i) => pickText(question.options[i], lang))
        .join(', ');
      let hits = 0;
      targetSet.forEach((idx) => {
        if (chosenSet.has(idx)) hits++;
      });
      const wrongPicks = Array.from(chosenSet).filter((idx) => !targetSet.has(idx)).length;
      const partial = Math.max(0, (hits - wrongPicks) / Math.max(1, targetSet.size));

      return {
        questionId: question.id,
        isCorrect: allExact,
        scoreFraction: allExact ? 1 : Number(partial.toFixed(2)),
        whyWrong: allExact
          ? undefined
          : `Pri viacerých odpovediach treba označiť presne všetky správne položky (${correctLabels}) a vyhnúť sa nesprávnym.`,
        correctSolutionText: correctLabels,
        explanationText,
      };
    }

    case 'true-false': {
      const chosen = typeof answer === 'boolean' ? answer : null;
      const isCorrect = chosen === question.correctAnswer;
      const expectedLabel = question.correctAnswer
        ? lang === 'en'
          ? 'True'
          : 'Pravda'
        : lang === 'en'
        ? 'False'
        : 'Nepravda';
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: isCorrect ? 1 : 0,
        whyWrong: isCorrect
          ? undefined
          : `Tvrdenie je v skutočnosti ${expectedLabel.toLowerCase()}.`,
        correctSolutionText: expectedLabel,
        explanationText,
      };
    }

    case 'fill-blank': {
      const raw = typeof answer === 'string' ? answer : '';
      const normInput = question.caseSensitive ? raw.trim() : normalizeStr(raw);
      const isCorrect = question.acceptedAnswers.some((acc) => {
        const normAcc = question.caseSensitive ? acc.trim() : normalizeStr(acc);
        return normAcc === normInput;
      });
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: isCorrect ? 1 : 0,
        whyWrong: isCorrect
          ? undefined
          : `Zadaný výraz „${raw}“ sa nezhoduje s očakávaným pojmom (${question.acceptedAnswers[0]}).`,
        correctSolutionText: question.acceptedAnswers[0],
        explanationText,
      };
    }

    case 'term-match': {
      const mapping = typeof answer === 'object' && !Array.isArray(answer) ? answer : {};
      let correctPairs = 0;
      const totalPairs = question.pairs.length;
      for (const pair of question.pairs) {
        if (mapping[pair.id] === pair.id) {
          correctPairs += 1;
        }
      }
      const isCorrect = correctPairs === totalPairs && totalPairs > 0;
      const solutionLines = question.pairs
        .map((p) => `${pickText(p.left, lang)} → ${pickText(p.right, lang)}`)
        .join(' | ');
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: totalPairs > 0 ? Number((correctPairs / totalPairs).toFixed(2)) : 0,
        whyWrong: isCorrect
          ? undefined
          : `Správne priradených dvojíc: ${correctPairs}/${totalPairs}. Skontrolujte vzťah medzi pojmom a jeho fyzikálnou definíciou.`,
        correctSolutionText: solutionLines,
        explanationText,
      };
    }

    case 'image-match': {
      const chosenId = typeof answer === 'string' ? answer : '';
      const isCorrect = chosenId === question.correctItemId;
      const targetItem = question.items.find((i) => i.id === question.correctItemId);
      const targetLabel = targetItem ? pickText(targetItem.label, lang) : question.correctItemId;
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: isCorrect ? 1 : 0,
        whyWrong: isCorrect
          ? undefined
          : `Vybraná schéma zobrazuje iný astronomický jav. Správna je: ${targetLabel}.`,
        correctSolutionText: targetLabel,
        explanationText,
      };
    }

    case 'calculation': {
      const numVal = typeof answer === 'string' ? Number(answer.replace(',', '.').trim()) : Number(answer);
      if (!Number.isFinite(numVal)) {
        return {
          questionId: question.id,
          isCorrect: false,
          scoreFraction: 0,
          whyWrong: 'Zadajte prosím platnú číselnú hodnotu (desatinná bodka alebo čiarka).',
          correctSolutionText: `${question.expectedValue} ${question.unit} (${question.stepsSk})`,
          explanationText,
        };
      }
      const tol = Math.abs(question.expectedValue * (question.tolerancePercent / 100));
      const diff = Math.abs(numVal - question.expectedValue);
      const isCorrect = diff <= Math.max(tol, 0.01);
      return {
        questionId: question.id,
        isCorrect,
        scoreFraction: isCorrect ? 1 : 0,
        whyWrong: isCorrect
          ? undefined
          : `Váš výsledok ${numVal} ${question.unit} sa líši od očakávanej hodnoty ${question.expectedValue} ${question.unit}. Postup: ${question.stepsSk}`,
        correctSolutionText: `${question.expectedValue} ${question.unit} · ${question.stepsSk}`,
        explanationText,
      };
    }

    case 'open-ended': {
      const text = typeof answer === 'string' ? answer : '';
      const norm = normalizeStr(text);
      const wordCount = norm.split(/\s+/).filter(Boolean).length;
      const matched = question.rubricKeywords.filter((kw) => norm.includes(normalizeStr(kw)));
      const expectedConcepts = Math.min(3, Math.max(1, question.rubricKeywords.length));
      const passed = wordCount >= 5 && (matched.length >= 1 || question.rubricKeywords.length === 0);
      const scoreFraction =
        wordCount < 3
          ? 0
          : Math.min(1, 0.4 + (Math.min(matched.length, expectedConcepts) / expectedConcepts) * 0.6);

      return {
        questionId: question.id,
        isCorrect: passed,
        scoreFraction: Number(scoreFraction.toFixed(2)),
        whyWrong: passed
          ? undefined
          : `Odpoveď je príliš stručná alebo neobsahuje kľúčové pojmy témy (${question.rubricKeywords.slice(0, 3).join(', ')}).`,
        correctSolutionText: pickText(question.sampleAnswer, lang),
        explanationText,
      };
    }
  }
}

export function evaluateInteractiveQuizBatch(
  questions: InteractiveQuestion[],
  answers: Record<string, QuestionResponseValue>,
  lang: AcademyLanguage = 'sk'
): {
  results: Record<string, QuestionEvaluationResult>;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
} {
  const results: Record<string, QuestionEvaluationResult> = {};
  let sumFraction = 0;
  let exactCorrect = 0;

  for (const q of questions) {
    const res = evaluateInteractiveQuestion(q, answers[q.id], lang);
    results[q.id] = res;
    sumFraction += res.scoreFraction;
    if (res.isCorrect) exactCorrect += 1;
  }

  const totalCount = questions.length;
  const scorePct = totalCount > 0 ? Math.round((sumFraction / totalCount) * 100) : 0;

  return {
    results,
    scorePct,
    correctCount: exactCorrect,
    totalCount,
    passed: scorePct >= 70,
  };
}

export function getQuestionTypeLabel(type: InteractiveQuestion['type'], lang: AcademyLanguage): LocalizedText {
  const map: Record<InteractiveQuestion['type'], LocalizedText> = {
    'single-choice': { sk: 'Výber jednej odpovede', en: 'Single Choice' },
    'multi-select': { sk: 'Výber viacerých odpovedí', en: 'Multiple Select' },
    'true-false': { sk: 'Pravda / Nepravda', en: 'True / False' },
    'fill-blank': { sk: 'Dopĺňanie pojmu', en: 'Fill in the Blank' },
    'term-match': { sk: 'Priraďovanie pojmov', en: 'Term Matching' },
    'image-match': { sk: 'Priraďovanie schém', en: 'Diagram Matching' },
    calculation: { sk: 'Astronomický výpočet', en: 'Calculation' },
    'open-ended': { sk: 'Otvorená odpoveď', en: 'Open Ended' },
    'scientific-problem': { sk: 'Vedecký problém', en: 'Scientific Problem' },
    'simulation-based': { sk: 'Úloha zo simulácie', en: 'Simulation Question' },
  };
  return map[type] || { sk: lang, en: lang };
}
