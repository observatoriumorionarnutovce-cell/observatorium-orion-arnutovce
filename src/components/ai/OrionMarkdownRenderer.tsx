import React from 'react';
import { MainPageId, NavigateFn, NavigateOptions } from '../../types/navigation';
import { OrionSourceLink } from '../../utils/aiAssistant';
import { EncyclopediaMatchItem, SuggestedNavLink } from '../../utils/orionAiKnowledge';

interface OrionMarkdownRendererProps {
  text: string;
  sources?: OrionSourceLink[];
  encyclopediaMatches?: EncyclopediaMatchItem[];
  navLinks?: SuggestedNavLink[];
  onNavigate?: NavigateFn;
  onSelectEncyclopediaItem?: (item: EncyclopediaMatchItem) => void;
  compact?: boolean;
}

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function prettifyLatexMath(expr: string): string {
  let out = expr.trim();
  // Fractions \frac{a}{b} -> (a) / (b) cleanly for single-pass typography
  for (let i = 0; i < 3; i++) {
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
  }
  out = out
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^{}]+)\}/g, '$1')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\approx/g, '≈')
    .replace(/\\sim/g, '∼')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\propto/g, '∝')
    .replace(/\\ll/g, '≪')
    .replace(/\\gg/g, '≫')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\odot/g, '☉')
    .replace(/\\oplus/g, '⊕')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\theta/g, 'θ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\pi/g, 'π')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\Sigma/g, 'Σ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\star/g, '★')
    .replace(/\\arctan/g, 'arctan')
    .replace(/\\log_\{10\}/g, 'log₁₀')
    .replace(/\\log/g, 'log')
    .replace(/\\qquad/g, '   ')
    .replace(/\\quad/g, '  ')
    .replace(/\\,|\\!/g, ' ')
    .replace(/\\&/g, '&');

  return out;
}

function renderFormattedMathNodes(expr: string, keyPrefix: string): React.ReactNode {
  const clean = prettifyLatexMath(expr);
  // Render simple superscripts ^{...} or ^2 and subscripts _{...} or _s safely with React elements
  const tokens = clean.split(/(\^\{[^{}]+\}|\^[A-Za-z0-9-]+|_\{[^{}]+\}|_[A-Za-z0-9☉⊕★]+)/g);
  return (
    <span className="font-mono text-electric/95 bg-surface-container/60 px-1 py-0.5 rounded">
      {tokens.map((tok, idx) => {
        if (tok.startsWith('^')) {
          const val = tok.startsWith('^{') ? tok.slice(2, -1) : tok.slice(1);
          return (
            <sup key={`${keyPrefix}-sup-${idx}`} className="text-[0.72em]">
              {val}
            </sup>
          );
        }
        if (tok.startsWith('_')) {
          const val = tok.startsWith('_{') ? tok.slice(2, -1) : tok.slice(1);
          return (
            <sub key={`${keyPrefix}-sub-${idx}`} className="text-[0.72em]">
              {val}
            </sub>
          );
        }
        return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{tok}</React.Fragment>;
      })}
    </span>
  );
}

function renderInlineContent(line: string, keyPrefix: string): React.ReactNode[] {
  // Split out inline math ($...$), links ([label](url)), bare https URLs, bold (**...**), inline code (`...`)
  const pattern = /(\$[^$\n]+?\$|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)>,]+|\*\*[^*\n]+?\*\*|`[^`\n]+?`)/g;
  const parts = line.split(pattern);

  return parts.map((part, idx) => {
    const k = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return (
        <React.Fragment key={k}>
          {renderFormattedMathNodes(part.slice(1, -1), k)}
        </React.Fragment>
      );
    }

    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const splitIdx = part.indexOf('](');
      const label = part.slice(1, splitIdx);
      const href = part.slice(splitIdx + 2, -1);
      if (isSafeHttpUrl(href)) {
        return (
          <a
            key={k}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-electric underline underline-offset-2 hover:text-primary break-words"
          >
            {label}
          </a>
        );
      }
    }

    if (part.startsWith('https://') || part.startsWith('http://')) {
      if (isSafeHttpUrl(part)) {
        return (
          <a
            key={k}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-electric underline underline-offset-2 hover:text-primary break-all"
          >
            {part}
          </a>
        );
      }
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={k} className="font-semibold text-starlight-white">
          {renderInlineContent(part.slice(2, -2), `${k}-b`)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={k}
          className="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={k}>{part}</React.Fragment>;
  });
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
}

function isTableSeparator(line: string): boolean {
  return /^\|(?:\s*:?-+:?\s*\|)+$/.test(line.trim());
}

export function OrionMarkdownRenderer({
  text,
  sources,
  encyclopediaMatches,
  navLinks,
  onNavigate,
  onSelectEncyclopediaItem,
  compact = false,
}: OrionMarkdownRendererProps) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split(/\r?\n/);

  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Block math $$...$$ (single line or multiline)
    if (trimmed.startsWith('$$')) {
      let mathLines: string[] = [];
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        mathLines = [trimmed.slice(2, -2)];
        i++;
      } else {
        mathLines.push(trimmed.slice(2));
        i++;
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (cur.endsWith('$$')) {
            mathLines.push(cur.slice(0, -2));
            i++;
            break;
          }
          mathLines.push(lines[i]);
          i++;
        }
      }
      blocks.push(
        <div
          key={`math-${blockIdx++}`}
          className="my-2 px-3 py-2 rounded-xl bg-surface-container/80 border border-electric/25 overflow-x-auto text-center"
        >
          {renderFormattedMathNodes(mathLines.join(' '), `bm-${blockIdx}`)}
        </div>
      );
      continue;
    }

    // 2. Fenced code block ```
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={`code-${blockIdx++}`}
          className="my-2 p-3 rounded-xl bg-[#040712] border border-outline-variant/25 overflow-x-auto text-xs font-mono text-on-surface"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // 3. Markdown Table
    if (isTableRow(trimmed)) {
      const tableRows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        const rowStr = lines[i].trim();
        if (!isTableSeparator(rowStr)) {
          const cells = rowStr
            .slice(1, -1)
            .split('|')
            .map((c) => c.trim());
          tableRows.push(cells);
        }
        i++;
      }

      if (tableRows.length > 0) {
        const header = tableRows[0];
        const body = tableRows.slice(1);
        blocks.push(
          <div
            key={`tbl-${blockIdx++}`}
            className="my-2 overflow-x-auto rounded-xl border border-outline-variant/25"
          >
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="bg-surface-container text-primary font-mono">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-2.5 py-2 border-b border-outline-variant/25 whitespace-nowrap">
                      {renderInlineContent(cell, `th-${blockIdx}-${ci}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, ri) => (
                  <tr
                    key={ri}
                    className="odd:bg-surface-container-low/50 even:bg-surface-container-lowest/40 border-b border-outline-variant/15 last:border-b-0"
                  >
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-2.5 py-2 text-on-surface align-top">
                        {renderInlineContent(cell, `td-${blockIdx}-${ri}-${ci}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // 4. Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      blocks.push(
        <div
          key={`h-${blockIdx++}`}
          className={
            level === 1
              ? 'font-headline-sm text-base sm:text-lg text-primary font-semibold mt-1'
              : level === 2
              ? 'font-title-md text-sm sm:text-base text-primary font-semibold mt-1'
              : 'font-title-sm text-xs sm:text-sm text-primary font-semibold mt-1'
          }
        >
          {renderInlineContent(content, `hd-${blockIdx}`)}
        </div>
      );
      i++;
      continue;
    }

    // 5. Bullet list (- or • or *)
    if (/^([-•*])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-•*])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-•*])\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${blockIdx++}`} className="flex flex-col gap-1 pl-4 list-disc marker:text-primary">
          {items.map((item, li) => (
            <li key={li} className="leading-relaxed">
              {renderInlineContent(item, `li-${blockIdx}-${li}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 6. Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${blockIdx++}`} className="flex flex-col gap-1 pl-5 list-decimal marker:text-primary marker:font-mono">
          {items.map((item, li) => (
            <li key={li} className="leading-relaxed">
              {renderInlineContent(item, `oli-${blockIdx}-${li}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 7. Paragraph
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !isTableRow(lines[i].trim()) &&
      !/^([-•*]|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${blockIdx++}`} className="leading-relaxed">
        {renderInlineContent(paraLines.join(' '), `p-${blockIdx}`)}
      </p>
    );
  }

  const hasEncCards = !compact && encyclopediaMatches && encyclopediaMatches.length > 0;
  const hasNavButtons = onNavigate && navLinks && navLinks.length > 0;
  const safeSources = (sources || []).filter((s) => isSafeHttpUrl(s.url));

  const triggerNav = (page: MainPageId, options?: NavigateOptions) => {
    onNavigate?.(page, options);
  };

  return (
    <div className="flex flex-col gap-2.5 text-on-surface break-words">
      {blocks}

      {hasEncCards && (
        <div className="mt-1 pt-2.5 border-t border-outline-variant/20 flex flex-col gap-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant">
            Objekty v Encyklopédii Orion:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {encyclopediaMatches!.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (onSelectEncyclopediaItem) {
                    onSelectEncyclopediaItem(item);
                  } else {
                    triggerNav('encyklopedia', { encyclopediaArticleId: item.id });
                  }
                }}
                className="text-left px-2.5 py-1.5 rounded-lg bg-surface-container border border-primary/30 hover:border-primary text-[11px] text-on-surface transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-primary">menu_book</span>
                <span className="font-medium">{item.nameSk}</span>
                <span className="text-on-surface-variant font-mono">({item.scientificDesignation})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {hasNavButtons && (
        <div className="mt-1 pt-2 border-t border-outline-variant/20 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mr-1">
            Sekcie webu:
          </span>
          {navLinks!.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => triggerNav(link.page, link.options)}
              className="px-2.5 py-1 rounded-lg bg-primary/12 border border-primary/35 hover:bg-primary/25 text-[11px] font-medium text-primary transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{link.label}</span>
              <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </button>
          ))}
        </div>
      )}

      {safeSources.length > 0 && (
        <div className="mt-1 pt-2 border-t border-outline-variant/20 flex flex-col gap-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant">
            Overené vedecké zdroje:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {safeSources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-surface-container/80 border border-outline-variant/25 hover:border-electric/60 text-[11px] text-electric transition-colors"
              >
                <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                <span className="truncate max-w-[220px]">{src.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
