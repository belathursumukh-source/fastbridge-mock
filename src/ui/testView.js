import { DOMAINS } from '../data/benchmarks.js';
import { esc, formatRichText, formatDuration, showToast, toggleTheme } from './components.js';

/**
 * Safe mathematical expression parser for the built-in test calculator (no eval).
 */
function safeEvaluateMath(expr) {
  const cleaned = String(expr || '')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('π', String(Math.PI))
    .replace(/\s+/g, '');

  if (!cleaned) return '';
  let pos = 0;

  function peek() {
    return cleaned[pos];
  }
  function consume() {
    return cleaned[pos++];
  }

  function parseExpression() {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm() {
    let val = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const rhs = parsePower();
      if (op === '/' && rhs === 0) throw new Error('Divide by zero');
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  }

  function parsePower() {
    let val = parseUnary();
    if (peek() === '^') {
      consume();
      val = val ** parsePower();
    }
    return val;
  }

  function parseUnary() {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    if (cleaned.slice(pos, pos + 5) === 'sqrt(') {
      pos += 5;
      const inner = parseExpression();
      if (consume() !== ')') throw new Error('Missing )');
      if (inner < 0) throw new Error('Negative sqrt');
      return Math.sqrt(inner);
    }
    if (peek() === '(') {
      consume();
      const inner = parseExpression();
      if (consume() !== ')') throw new Error('Missing )');
      return inner;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (pos === start) throw new Error('Unexpected character');
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number');
    return num;
  }

  const result = parseExpression();
  if (pos !== cleaned.length || !Number.isFinite(result)) {
    throw new Error('Syntax error');
  }
  return Math.round((result + Number.EPSILON) * 1e8) / 1e8;
}

export function renderTestView(root, { session, onComplete, onExit }) {
  let selectedIdx = null;
  let coachFeedback = null;
  let timerVisible = true;
  let scratchOpen = false;
  let calcOpen = false;
  let calcExpr = '';
  let scratchNotes = '';

  const timerId = setInterval(() => {
    const el = root.querySelector('#test-elapsed-clock');
    if (el && timerVisible) {
      el.textContent = formatDuration((Date.now() - session.startedAt) / 1000);
    }
  }, 1000);

  const cleanup = () => {
    clearInterval(timerId);
    window.removeEventListener('keydown', onKeyDown);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const letters = ['A', 'B', 'C', 'D'];

  const renderQuestion = () => {
    const q = session.currentQuestion;
    if (!q) {
      cleanup();
      onComplete(session.buildFinalReport());
      return;
    }

    const qNum = session.currentIndex + 1;
    const total = session.totalItems;
    const pct = Math.round(((qNum - 1) / total) * 100);
    const domainMeta = DOMAINS[q.subject]?.[q.domain];
    const hasLeftPane = Boolean(q.passage || q.visualHtml);
    const diffLabel = ['', 'Foundational', 'Core Grade-Level', 'Proficient+', 'Honors Stretch'][q.difficulty] || 'Adaptive';

    root.innerHTML = `
      <div class="test-shell">
        <header class="test-topbar">
          <div class="test-meta-left">
            <span class="pill ${q.subject === 'ela' ? 'pill-ela' : 'pill-math'}">
              Grade ${session.grade} · ${q.subject === 'ela' ? 'ELA (aReading)' : 'Math (aMath)'}
            </span>
            <span class="pill">
              ${session.mode === 'cat' ? 'Adaptive CAT' : session.mode === 'fixit' ? 'Fix-It Drill' : session.coachMode ? 'Coach Mode' : 'Sprint'}
            </span>
            <span class="diff-badge" title="Adaptive difficulty adapts automatically based on your answers">${diffLabel}</span>
          </div>

          <div class="test-progress-center">
            <div class="progress-text">Question <strong>${qNum}</strong> of <strong>${total}</strong></div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="test-tools-right">
            <button type="button" class="btn btn-ghost btn-sm" id="toggle-timer-btn" title="Show/Hide Elapsed Clock">
              ⏱ <span id="test-elapsed-clock">${timerVisible ? formatDuration((Date.now() - session.startedAt) / 1000) : 'Hidden'}</span>
            </button>
            <button type="button" class="btn btn-ghost btn-sm" id="read-aloud-btn" title="Listen to Question">🔊 Read</button>
            <button type="button" class="btn btn-ghost btn-sm ${scratchOpen ? 'btn-active-tool' : ''}" id="toggle-scratch-btn">✏ Scratchpad</button>
            ${q.subject === 'math' ? `
              <button type="button" class="btn btn-ghost btn-sm ${calcOpen ? 'btn-active-tool' : ''}" id="toggle-calc-btn" ${q.calculatorAllowed ? '' : 'disabled title="No Calculator on this item (practice mental/scratchpad math!)"'}>
                🖩 ${q.calculatorAllowed ? 'Calculator' : 'No Calc'}
              </button>
            ` : ''}
            <button type="button" class="btn btn-ghost btn-sm" id="theme-toggle-btn" title="Theme">◐</button>
            <button type="button" class="btn btn-ghost btn-sm text-danger" id="exit-test-btn">Exit</button>
          </div>
        </header>

        <div class="test-body-wrap">
          <div class="test-stage ${hasLeftPane ? 'split-pane' : 'single-pane'}">
            ${hasLeftPane ? `
              <aside class="card stimulus-pane">
                ${q.passage ? `
                  <div class="passage-header">
                    <span class="muted-xs">${esc(q.passage.genre)}</span>
                    <h3>${esc(q.passage.title)}</h3>
                  </div>
                  <div class="passage-body">
                    ${q.passage.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
                  </div>
                ` : ''}
                ${q.visualHtml ? `
                  <div class="visual-box">
                    <div class="muted-xs visual-label">Diagram / Reference Data</div>
                    ${q.visualHtml}
                  </div>
                ` : ''}
              </aside>
            ` : ''}

            <section class="card question-pane">
              <div class="q-domain-line">
                <span class="muted-xs">${esc(domainMeta ? domainMeta.name : q.domain)} · ${esc(q.skillName)}</span>
                ${q.subject === 'math' ? `<span class="calc-pill ${q.calculatorAllowed ? 'calc-yes' : 'calc-no'}">${q.calculatorAllowed ? 'Calculator Permitted' : 'No-Calculator Item'}</span>` : ''}
              </div>

              <div class="question-prompt">${formatRichText(q.prompt)}</div>

              <div class="choices-list" role="radiogroup" aria-label="Answer choices">
                ${q.choices.map((choiceText, idx) => {
                  let stateClass = '';
                  if (coachFeedback) {
                    if (idx === q.answerIndex) stateClass = 'choice-correct';
                    else if (idx === coachFeedback.selectedIndex) stateClass = 'choice-wrong';
                  } else if (selectedIdx === idx) {
                    stateClass = 'choice-selected';
                  }
                  return `
                    <button type="button" class="choice-btn ${stateClass}" data-choice-idx="${idx}" ${coachFeedback ? 'disabled' : ''}>
                      <span class="choice-letter">${letters[idx]}</span>
                      <span class="choice-text">${formatRichText(choiceText)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${coachFeedback ? `
                <div class="coach-feedback-box ${coachFeedback.isCorrect ? 'feedback-ok' : 'feedback-err'}">
                  <div class="feedback-title">
                    ${coachFeedback.isCorrect ? '✓ Correct! Nice work.' : `✕ Not quite — the correct answer is ${letters[q.answerIndex]}.`}
                  </div>
                  ${!coachFeedback.isCorrect && q.distractorReasons[coachFeedback.selectedIndex] ? `
                    <div class="trap-alert">
                      <strong>Why your choice missed:</strong> ${formatRichText(q.distractorReasons[coachFeedback.selectedIndex])}
                    </div>
                  ` : ''}
                  <div class="steps-box">
                    <strong>How to solve it:</strong>
                    <ol>${q.steps.map((s) => `<li>${formatRichText(s)}</li>`).join('')}</ol>
                  </div>
                  <div class="rule-box"><strong>Rule to Lock In:</strong> ${formatRichText(q.rule)}</div>
                </div>
              ` : ''}

              <div class="question-footer">
                <span class="muted-xs shortcut-hint">Tip: Press <strong>A–D</strong> (or <strong>1–4</strong>) to pick, <strong>Enter</strong> to submit.</span>
                ${coachFeedback ? `
                  <button type="button" class="btn btn-primary btn-lg" id="next-after-coach-btn">
                    ${session.isComplete ? 'View Final Diagnostic Report →' : 'Next Question →'}
                  </button>
                ` : `
                  <button type="button" class="btn btn-primary btn-lg" id="submit-answer-btn" ${selectedIdx === null ? 'disabled' : ''}>
                    ${qNum === total ? 'Submit & Finish Test' : 'Submit Answer →'}
                  </button>
                `}
              </div>
            </section>
          </div>

          <!-- Collapsible Scratchpad Drawer -->
          <aside class="tool-drawer ${scratchOpen ? '' : 'hidden'}" id="scratch-drawer">
            <div class="tool-drawer-head">
              <strong>✏ Scratchpad & Notes</strong>
              <div>
                <button type="button" class="btn btn-ghost btn-xs" id="scratch-clear-btn">Clear</button>
                <button type="button" class="btn btn-ghost btn-xs" id="scratch-close-btn">✕</button>
              </div>
            </div>
            <canvas id="scratch-canvas" width="320" height="240"></canvas>
            <textarea id="scratch-text" class="scratch-notes" placeholder="Type quick calculations or passage notes here...">${esc(scratchNotes)}</textarea>
          </aside>

          <!-- Collapsible Calculator Drawer -->
          <aside class="tool-drawer ${calcOpen && q.calculatorAllowed ? '' : 'hidden'}" id="calc-drawer">
            <div class="tool-drawer-head">
              <strong>🖩 Test Calculator</strong>
              <button type="button" class="btn btn-ghost btn-xs" id="calc-close-btn">✕</button>
            </div>
            <input type="text" id="calc-display" class="calc-display" value="${esc(calcExpr)}" placeholder="0" aria-label="Calculator display" />
            <div id="calc-result-preview" class="calc-preview"></div>
            <div class="calc-keypad">
              ${['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','(',')','^','sqrt(','π','+'].map((k) => `
                <button type="button" class="calc-key" data-calc-key="${esc(k)}">${esc(k)}</button>
              `).join('')}
              <button type="button" class="calc-key calc-clear" data-calc-action="clear">C</button>
              <button type="button" class="calc-key" data-calc-action="back">⌫</button>
              <button type="button" class="calc-key calc-eq" data-calc-action="eval">=</button>
            </div>
          </aside>
        </div>
      </div>
    `;

    wireQuestionEvents(q);
  };

  const wireQuestionEvents = (q) => {
    root.querySelector('#theme-toggle-btn')?.addEventListener('click', toggleTheme);

    root.querySelector('#toggle-timer-btn')?.addEventListener('click', () => {
      timerVisible = !timerVisible;
      const el = root.querySelector('#test-elapsed-clock');
      if (el) {
        el.textContent = timerVisible ? formatDuration((Date.now() - session.startedAt) / 1000) : 'Hidden';
      }
    });

    root.querySelector('#read-aloud-btn')?.addEventListener('click', () => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        showToast('Read-aloud is not supported in this browser.', 'info');
        return;
      }
      window.speechSynthesis.cancel();
      const textParts = [q.prompt];
      q.choices.forEach((c, idx) => textParts.push(`Option ${letters[idx]}: ${c}`));
      const utter = new SpeechSynthesisUtterance(textParts.join('. '));
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    });

    root.querySelector('#exit-test-btn')?.addEventListener('click', () => {
      if (session.responses.length === 0 || confirm('Exit this practice test? Progress for this unfinished attempt will not be scored.')) {
        cleanup();
        onExit();
      }
    });

    // Choices
    root.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (coachFeedback) return;
        selectedIdx = Number(btn.dataset.choiceIdx);
        root.querySelectorAll('.choice-btn').forEach((b) =>
          b.classList.toggle('choice-selected', Number(b.dataset.choiceIdx) === selectedIdx)
        );
        const subBtn = root.querySelector('#submit-answer-btn');
        if (subBtn) subBtn.disabled = false;
      });
    });

    const handleSubmit = () => {
      if (selectedIdx === null) return;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      const record = session.submitAnswer(selectedIdx);
      if (session.coachMode) {
        coachFeedback = record;
        renderQuestion();
      } else {
        selectedIdx = null;
        coachFeedback = null;
        if (session.isComplete) {
          cleanup();
          onComplete(session.buildFinalReport());
        } else {
          session.nextQuestion();
          renderQuestion();
        }
      }
    };

    root.querySelector('#submit-answer-btn')?.addEventListener('click', handleSubmit);

    root.querySelector('#next-after-coach-btn')?.addEventListener('click', () => {
      selectedIdx = null;
      coachFeedback = null;
      if (session.isComplete) {
        cleanup();
        onComplete(session.buildFinalReport());
      } else {
        session.nextQuestion();
        renderQuestion();
      }
    });

    // Scratchpad
    root.querySelector('#toggle-scratch-btn')?.addEventListener('click', () => {
      scratchOpen = !scratchOpen;
      root.querySelector('#scratch-drawer')?.classList.toggle('hidden', !scratchOpen);
      root.querySelector('#toggle-scratch-btn')?.classList.toggle('btn-active-tool', scratchOpen);
    });
    root.querySelector('#scratch-close-btn')?.addEventListener('click', () => {
      scratchOpen = false;
      root.querySelector('#scratch-drawer')?.classList.add('hidden');
      root.querySelector('#toggle-scratch-btn')?.classList.remove('btn-active-tool');
    });

    const canvas = root.querySelector('#scratch-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#2563eb';
      let drawing = false;
      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
          x: ((clientX - rect.left) / rect.width) * canvas.width,
          y: ((clientY - rect.top) / rect.height) * canvas.height
        };
      };
      const startDraw = (e) => {
        drawing = true;
        const p = getPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      };
      const moveDraw = (e) => {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };
      const endDraw = () => {
        drawing = false;
      };
      canvas.addEventListener('pointerdown', (e) => {
        canvas.setPointerCapture?.(e.pointerId);
        startDraw(e);
      });
      canvas.addEventListener('pointermove', moveDraw);
      canvas.addEventListener('pointerup', endDraw);
      canvas.addEventListener('pointercancel', endDraw);

      root.querySelector('#scratch-clear-btn')?.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        scratchNotes = '';
        const ta = root.querySelector('#scratch-text');
        if (ta) ta.value = '';
      });
    }
    root.querySelector('#scratch-text')?.addEventListener('input', (e) => {
      scratchNotes = e.target.value;
    });

    // Calculator
    root.querySelector('#toggle-calc-btn')?.addEventListener('click', () => {
      if (!q.calculatorAllowed) return;
      calcOpen = !calcOpen;
      root.querySelector('#calc-drawer')?.classList.toggle('hidden', !calcOpen);
      root.querySelector('#toggle-calc-btn')?.classList.toggle('btn-active-tool', calcOpen);
    });
    root.querySelector('#calc-close-btn')?.addEventListener('click', () => {
      calcOpen = false;
      root.querySelector('#calc-drawer')?.classList.add('hidden');
      root.querySelector('#toggle-calc-btn')?.classList.remove('btn-active-tool');
    });

    const calcInput = root.querySelector('#calc-display');
    const calcPreview = root.querySelector('#calc-result-preview');
    const updatePreview = () => {
      if (!calcInput || !calcPreview) return;
      calcExpr = calcInput.value;
      try {
        const res = safeEvaluateMath(calcExpr);
        calcPreview.textContent = res !== '' ? `= ${res}` : '';
      } catch {
        calcPreview.textContent = '';
      }
    };
    calcInput?.addEventListener('input', updatePreview);

    root.querySelectorAll('[data-calc-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!calcInput) return;
        calcInput.value += btn.dataset.calcKey;
        updatePreview();
      });
    });
    root.querySelectorAll('[data-calc-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!calcInput) return;
        const act = btn.dataset.calcAction;
        if (act === 'clear') calcInput.value = '';
        else if (act === 'back') calcInput.value = calcInput.value.slice(0, -1);
        else if (act === 'eval') {
          try {
            const val = safeEvaluateMath(calcInput.value);
            if (val !== '') calcInput.value = String(val);
          } catch {
            showToast('Check calculator expression syntax.', 'error');
          }
        }
        updatePreview();
      });
    });
  };

  // Keyboard shortcuts
  const onKeyDown = (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const key = e.key.toLowerCase();
    const map = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 };
    if (key in map && !coachFeedback) {
      const btn = root.querySelector(`.choice-btn[data-choice-idx="${map[key]}"]`);
      btn?.click();
    } else if (e.key === 'Enter') {
      if (coachFeedback) {
        root.querySelector('#next-after-coach-btn')?.click();
      } else if (selectedIdx !== null) {
        root.querySelector('#submit-answer-btn')?.click();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  renderQuestion();
}
