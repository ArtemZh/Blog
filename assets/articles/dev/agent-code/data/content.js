/* Структура розділів без полотна. Тексти — у copy.js. */

/* 01 — що кажуть виміри; що саме кожен із них міряє; зустрічні свідчення */
window.SPEED = ['gitclear', 'metr', 'dora', 'so'];
window.KINDS = ['gitclear', 'metr', 'dora', 'so', 'borg'];
window.COUNTER = ['borg', 'metr2', 'swe'];

/* 02 — типові помилки. kind: research — виміряно дослідженням, vendor — визнає сам виробник,
   observ — спостереження практика. */
window.ERRORS = [
  { id: 'over', kind: 'vendor' },
  { id: 'scope', kind: 'observ' },
  { id: 'assume', kind: 'observ' },
  { id: 'dup', kind: 'research' },
  { id: 'fit', kind: 'research' },
  { id: 'pkg', kind: 'research' },
  { id: 'vuln', kind: 'research' },
  { id: 'env', kind: 'research' },
  { id: 'claim', kind: 'vendor' },
  { id: 'noise', kind: 'vendor' },
];

/* 03 — шість принципів і матриця «помилка → принцип → контроль» */
window.PRINCIPLES = ['hide', 'deep', 'dir', 'core', 'parse', 'contract'];
window.MATRIX = ['scope', 'over', 'assume', 'dup', 'fit', 'pkg', 'env', 'vuln', 'claim'];

/* 04 — три правила про абстракцію; таблиця «симптом → патерн → коли не треба» */
window.ABSTR = ['rule3', 'metz', 'yagni'];
window.PATTERNS = ['strategy', 'factory', 'adapter', 'observer', 'repo', 'state', 'facade'];

/* 05 — тести */
window.TESTS = ['oracle', 'behavior', 'guard', 'evidence'];

/* 07 — чотири механізми для правил; що писати в файл для агента; наш журнал */
window.MECH = ['know', 'proc', 'must', 'hard'];
window.CTX = ['check', 'trap', 'decide', 'twice'];
window.LESSONS = ['ignored', 'script', 'folders', 'readme'];

/* 08 — ревью */
window.REVIEW = ['order', 'size', 'fresh', 'form'];

/* 09 — чекліст: дві частини, номери наскрізні */
window.CHECK = [
  { id: 'code', from: 1, to: 12 },
  { id: 'proc', from: 13, to: 24 },
];

/* Пари коду «без правил / як треба». Код — дані, підписи — у copy.js (pair.<id>.*). */
window.PAIRS = {
  over: {
    bad: `interface DiscountStrategy { apply(total: number): number }

class LoyalDiscount implements DiscountStrategy {
  constructor(private rate: number) {}
  apply(total: number) { return total * (1 - this.rate) }
}
class NoDiscount implements DiscountStrategy {
  apply(total: number) { return total }
}
class DiscountFactory {
  static for(c: Customer, cfg: DiscountConfig): DiscountStrategy {
    return c.isLoyal ? new LoyalDiscount(cfg.loyalRate) : new NoDiscount()
  }
}
// + discount.config.json, DiscountConfig, три файли тестів`,
    good: `const LOYAL_DISCOUNT = 0.10

function totalFor(customer, total) {
  return customer.isLoyal ? total * (1 - LOYAL_DISCOUNT) : total
}`,
  },
  scope: {
    bad: `- // рахуємо знижку
- function calcDisc(u, t) {
-   if (u.orders > 10) return t * 0.9
-   return t
- }
+ /** Обчислює суму зі знижкою. */
+ function calculateDiscount(user: User, total: number): number {
+   if (!user) throw new Error('user is required')
+   if (user.orders >= 10) return total * 0.9
+   return total
+ }`,
    good: `  // рахуємо знижку
  function calcDisc(u, t) {
-   if (u.orders > 10) return t * 0.9
+   if (u.orders >= 10) return t * 0.9
    return t
  }`,
  },
  boundary: {
    bad: `function createOrder(raw) {
  if (!raw || !raw.email) return null
  saveOrder(raw)
}
function saveOrder(o) {
  if (!o || !o.email) return            // ще раз
  sendReceipt(o)
}
function sendReceipt(o) {
  if (!o?.email?.includes('@')) return  // і ще раз, мовчки
  mail.send(o.email, receipt(o))
}`,
    good: `// межа системи: сирі дані стають перевіреним типом або помилкою
function parseOrder(raw): Order {
  if (!isEmail(raw?.email)) throw new BadRequest('email')
  return { email: raw.email, items: parseItems(raw.items) }
}

// усередині — лише Order, без повторних перевірок
function saveOrder(o: Order) { sendReceipt(o) }
function sendReceipt(o: Order) { mail.send(o.email, receipt(o)) }`,
  },
  core: {
    bad: `async function closeMonth(id) {
  const rows = await db.query('select * from ops where month = ?', id)
  let sum = 0
  for (const r of rows) {
    if (r.type === 'refund') sum -= r.amount
    else sum += r.amount
  }
  if (sum < 0) await mail.send(CFO, 'місяць у мінусі')
  await db.update('months', id, { total: sum })
}
// щоб перевірити арифметику, тестові потрібні база й пошта`,
    good: `// ядро: чиста функція, тест без бази
function monthTotal(rows) {
  return rows.reduce((s, r) =>
    r.type === 'refund' ? s - r.amount : s + r.amount, 0)
}

// оболонка: лише читання, запис і пошта
async function closeMonth(id) {
  const total = monthTotal(await loadRows(id))
  if (total < 0) await notifyCfo(id, total)
  await saveTotal(id, total)
}`,
  },
  abstr: {
    bad: `function exportReport(data, {
  asPdf = false, forClient = false,
  withMargin = true, legacyDates = false,
} = {}) {
  if (forClient && !asPdf) { /* ... */ }
  if (legacyDates && withMargin) { /* ... */ }
  // чотири прапорці — шістнадцять гілок; живих три
}`,
    good: `function exportClientPdf(data)   { /* без маржі */ }
function exportInternalCsv(data) { /* з маржею */ }

// спільним лишається тільки те, що справді однакове
function formatMoney(x) { /* ... */ }`,
  },
  test: {
    bad: `function isLeap(y) {
  if (y === 1900) return false   // щоб пройшов test_1900
  if (y === 2000) return true    // щоб пройшов test_2000
  return y % 4 === 0
}

test('isLeap викликає mod', () => {
  isLeap(2024)
  expect(mod).toHaveBeenCalledWith(2024, 4)   // перевіряє будову, не відповідь
})`,
    good: `function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
}

// очікування взято з правила календаря, а не з коду
test.each([[2024, true], [2023, false], [1900, false], [2000, true]])(
  'рік %i', (y, want) => expect(isLeap(y)).toBe(want))`,
  },
};

/* Джерела. Номер виноски = місце в цьому списку. type: classic — класика інженерії,
   research — незалежне дослідження, survey — опитування, vendor — настанова чи дані виробника,
   guide — настанова компанії для власних інженерів, observ — спостереження практика.
   note — застереження (текст у copy.js: src.note.<note>). */
window.SOURCES = [
  { id: 'gitclear', type: 'vendor', by: 'GitClear', title: 'AI Copilot Code Quality: 2025 Look Back at 12 Months of Data', url: 'https://www.gitclear.com/ai_assistant_code_quality_2025_research', note: 'page' },
  { id: 'metr', type: 'research', by: 'Becker J. та ін., METR, 2025', title: 'Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity', url: 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/' },
  { id: 'metr2', type: 'research', by: 'Becker J. та ін., METR, 2026', title: 'We are Changing our Developer Productivity Experiment Design', url: 'https://metr.org/blog/2026-02-24-uplift-update/' },
  { id: 'dora24', type: 'survey', by: 'Google Cloud, 2024', title: 'Highlights from the 10th DORA report', url: 'https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report' },
  { id: 'dora25', type: 'survey', by: 'DORA, 2025', title: 'State of AI-assisted Software Development 2025', url: 'https://dora.dev/research/2025/dora-report/', note: 'page' },
  { id: 'so25', type: 'survey', by: 'Stack Overflow, 2025', title: 'Developer Survey 2025: AI', url: 'https://survey.stackoverflow.co/2025/ai' },
  { id: 'borg', type: 'research', by: 'Borg M. та ін., 2026', title: 'Echoes of AI: Investigating the Downstream Effects of AI Assistants on Software Maintainability (arXiv:2507.00788v3)', url: 'https://arxiv.org/abs/2507.00788', note: 'abstract' },
  { id: 'swebench', type: 'research', by: 'Jimenez C. та ін., ICLR 2024', title: 'SWE-bench: Can Language Models Resolve Real-World GitHub Issues?', url: 'https://arxiv.org/abs/2310.06770', note: 'abstract' },
  { id: 'karpathy', type: 'observ', by: 'Karpathy A., 2026', title: 'Допис у X про типові помилки моделей у коді', url: 'https://x.com/karpathy/status/2015883857489522876', note: 'viarepo' },
  { id: 'akrepo', type: 'observ', by: 'multica-ai', title: 'andrej-karpathy-skills: один CLAUDE.md із чотирма правилами', url: 'https://github.com/multica-ai/andrej-karpathy-skills' },
  { id: 'anthprompt', type: 'vendor', by: 'Anthropic', title: 'Prompting best practices', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices' },
  { id: 'ccbest', type: 'vendor', by: 'Anthropic', title: 'Best practices for Claude Code', url: 'https://code.claude.com/docs/en/best-practices' },
  { id: 'ccmem', type: 'vendor', by: 'Anthropic', title: 'How Claude remembers your project', url: 'https://code.claude.com/docs/en/memory' },
  { id: 'harness', type: 'vendor', by: 'Lopopolo R., OpenAI, 2026', title: 'Harness engineering: leveraging Codex in an agent-first world', url: 'https://openai.com/index/harness-engineering/', note: 'ru' },
  { id: 'gloaguen', type: 'research', by: 'Gloaguen T. та ін., 2026', title: 'Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents? (arXiv:2602.11988v3)', url: 'https://arxiv.org/abs/2602.11988', note: 'abstract' },
  { id: 'lulla', type: 'research', by: 'Lulla J. L. та ін., 2026', title: 'On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents (arXiv:2601.20404v2)', url: 'https://arxiv.org/abs/2601.20404', note: 'abstract' },
  { id: 'spracklen', type: 'research', by: 'Spracklen J. та ін., USENIX Security 2025', title: 'We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs', url: 'https://arxiv.org/abs/2406.10279', note: 'abstract' },
  { id: 'pearce', type: 'research', by: 'Pearce H. та ін., IEEE S&P 2022', title: 'Asleep at the Keyboard? Assessing the Security of GitHub Copilot\'s Code Contributions', url: 'https://arxiv.org/abs/2108.09293', note: 'abstract' },
  { id: 'perry', type: 'research', by: 'Perry N. та ін., ACM CCS 2023', title: 'Do Users Write More Insecure Code with AI Assistants?', url: 'https://arxiv.org/abs/2211.03622', note: 'abstract' },
  { id: 'fu', type: 'research', by: 'Fu Y. та ін., ACM TOSEM 2025', title: 'Security Weaknesses of Copilot-Generated Code in GitHub Projects: An Empirical Study', url: 'https://arxiv.org/abs/2310.02059', note: 'abstract' },
  { id: 'vangala', type: 'research', by: 'Vangala B. P. та ін., 2026', title: 'AI-Generated Code Is Not Reproducible (Yet): An Empirical Study of Dependency Gaps in LLM-Based Coding Agents (arXiv:2512.22387v3)', url: 'https://arxiv.org/abs/2512.22387', note: 'abstract' },
  { id: 'impossible', type: 'research', by: 'Zhong Z., Raghunathan A., Carlini N., 2025', title: 'ImpossibleBench: Measuring LLMs\' Propensity of Exploiting Test Cases (arXiv:2510.20270)', url: 'https://arxiv.org/abs/2510.20270', note: 'abstract' },
  { id: 'evilgenie', type: 'research', by: 'Gabor J., Lynch J., Rosenfeld J., 2025', title: 'EvilGenie: A Reward Hacking Benchmark (arXiv:2511.21654)', url: 'https://arxiv.org/abs/2511.21654', note: 'abstract' },
  { id: 'coderabbit', type: 'vendor', by: 'CodeRabbit, 2025', title: 'Our new report: AI code creates 1.7x more problems', url: 'https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report', note: 'sells' },
  { id: 'parnas', type: 'classic', by: 'Parnas D. L., 1972', title: 'On the Criteria To Be Used in Decomposing Systems into Modules. Communications of the ACM 15(12)', url: 'https://dl.acm.org/doi/10.1145/361598.361623', note: 'retold' },
  { id: 'ousterhout', type: 'classic', by: 'Ousterhout J., 2018; 2-ге вид. 2021', title: 'A Philosophy of Software Design', url: 'https://web.stanford.edu/~ouster/cgi-bin/aposd.php', note: 'retold' },
  { id: 'beck', type: 'classic', by: 'Fowler M., 2015', title: 'Beck Design Rules', url: 'https://martinfowler.com/bliki/BeckDesignRules.html' },
  { id: 'yagni', type: 'classic', by: 'Fowler M., 2015', title: 'Yagni', url: 'https://martinfowler.com/bliki/Yagni.html' },
  { id: 'metz', type: 'classic', by: 'Metz S., 2016', title: 'The Wrong Abstraction', url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction' },
  { id: 'rule3', type: 'classic', by: 'Wikipedia', title: 'Rule of three (computer programming)', url: 'https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming)', note: 'illus' },
  { id: 'hyrum', type: 'classic', by: 'Wright H.', title: 'Hyrum\'s Law', url: 'https://www.hyrumslaw.com/' },
  { id: 'king', type: 'classic', by: 'King A., 2019', title: 'Parse, don\'t validate', url: 'https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/' },
  { id: 'bernhardt', type: 'classic', by: 'Bernhardt G., Destroy All Software', title: 'Functional Core, Imperative Shell', url: 'https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell', note: 'titleonly' },
  { id: 'googlereview', type: 'guide', by: 'Google', title: 'Engineering Practices: What to look for in a code review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' },
  { id: 'smallcl', type: 'guide', by: 'Google', title: 'Engineering Practices: Small CLs', url: 'https://google.github.io/eng-practices/review/developer/small-cls.html' },
  { id: 'testbehavior', type: 'guide', by: 'Trenk A., Google Testing Blog, 2013', title: 'Testing on the Toilet: Test Behavior, Not Implementation', url: 'https://testing.googleblog.com/2013/08/testing-on-toilet-test-behavior-not.html' },
  { id: 'bacchelli', type: 'research', by: 'Bacchelli A., Bird C., ICSE 2013', title: 'Expectations, Outcomes, and Challenges of Modern Code Review', url: 'https://2013.icse-conferences.org/content/expectations-outcomes-and-challenges-modern-code-review.html', note: 'abstract' },
  { id: 'sadowski', type: 'research', by: 'Sadowski C. та ін., ICSE-SEIP 2018', title: 'Modern Code Review: A Case Study at Google', url: 'https://research.google/pubs/modern-code-review-a-case-study-at-google/', note: 'abstract' },
];
