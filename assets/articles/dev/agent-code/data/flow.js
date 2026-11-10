/* Схема «Шлях однієї зміни».
   Смуга — етап зміни, згори донизу: контекст → план → код → перевірка → ревью → злиття.
   Три колонки на всіх смугах: що робить агент · яка помилка тут народжується · що її ловить.
   Дроти двох видів: «народжує» (крок → помилка) і «ловить» (помилка → контроль). Дріт «ловить»,
   що йде вниз через смуги, — це помилка, яку помічають пізніше, ніж вона сталася: що довший дріт,
   то дорожча помилка. Жодна смуга не згортається — стан у схеми один. */
window.FLOW = {
  width: 1320,
  cols: 3,
  key: ['k-plan', 'k-human'],
  bands: [
    { id: 'ctx', groups: [
      { id: 'step', nodes: ['s-ctx'] },
      { id: 'err', nodes: ['e-assume'] },
      { id: 'ctl', nodes: ['k-ctx'] },
    ] },
    { id: 'plan', groups: [
      { id: 'step2', label: false, nodes: ['s-plan'] },
      { id: 'err2', label: false, nodes: ['e-over'] },
      { id: 'ctl2', label: false, nodes: ['k-plan'] },
    ] },
    { id: 'code', groups: [
      { id: 'step3', label: false, nodes: ['s-code'] },
      { id: 'err3', label: false, nodes: ['e-scope', 'e-dup', 'e-pkg'] },
      { id: 'ctl3', label: false, nodes: ['k-small'] },
    ] },
    { id: 'test', groups: [
      { id: 'step4', label: false, nodes: ['s-test'] },
      { id: 'err4', label: false, nodes: ['e-fit', 'e-claim'] },
      { id: 'ctl4', label: false, nodes: ['k-oracle', 'k-proof'] },
    ] },
    { id: 'review', groups: [
      { id: 'step5', label: false, nodes: ['s-review'] },
      { id: 'err5', label: false, nodes: ['e-noise'] },
      { id: 'ctl5', label: false, nodes: ['k-diff', 'k-fresh'] },
    ] },
    { id: 'merge', groups: [
      { id: 'step6', label: false, nodes: ['s-merge'] },
      { id: 'err6', label: false, nodes: ['e-env'] },
      { id: 'ctl6', label: false, nodes: ['k-ci', 'k-human'] },
    ] },
  ],
  edges: [
    // крок народжує помилку
    { id: 'b-assume', from: 's-ctx', to: 'e-assume', api: 'born' },
    { id: 'b-over', from: 's-plan', to: 'e-over', api: 'born' },
    { id: 'b-scope', from: 's-code', to: 'e-scope', api: 'born' },
    { id: 'b-dup', from: 's-code', to: 'e-dup', api: 'born' },
    { id: 'b-pkg', from: 's-code', to: 'e-pkg', api: 'born' },
    { id: 'b-fit', from: 's-test', to: 'e-fit', api: 'born' },
    { id: 'b-claim', from: 's-test', to: 'e-claim', api: 'born' },
    { id: 'b-noise', from: 's-review', to: 'e-noise', api: 'born' },
    { id: 'b-env', from: 's-merge', to: 'e-env', api: 'born' },
    // контроль ловить помилку
    { id: 'c-assume-ctx', from: 'e-assume', to: 'k-ctx', api: 'caught' },
    { id: 'c-assume-plan', from: 'e-assume', to: 'k-plan', api: 'caught' },
    { id: 'c-over-plan', from: 'e-over', to: 'k-plan', api: 'caught' },
    { id: 'c-over-diff', from: 'e-over', to: 'k-diff', api: 'late' },
    { id: 'c-scope-small', from: 'e-scope', to: 'k-small', api: 'caught' },
    { id: 'c-scope-diff', from: 'e-scope', to: 'k-diff', api: 'late' },
    { id: 'c-dup-diff', from: 'e-dup', to: 'k-diff', api: 'late' },
    { id: 'c-pkg-ci', from: 'e-pkg', to: 'k-ci', api: 'late' },
    { id: 'c-pkg-human', from: 'e-pkg', to: 'k-human', api: 'late' },
    { id: 'c-fit-oracle', from: 'e-fit', to: 'k-oracle', api: 'caught' },
    { id: 'c-fit-fresh', from: 'e-fit', to: 'k-fresh', api: 'late' },
    { id: 'c-claim-proof', from: 'e-claim', to: 'k-proof', api: 'caught' },
    { id: 'c-noise-fresh', from: 'e-noise', to: 'k-fresh', api: 'caught' },
    { id: 'c-env-ci', from: 'e-env', to: 'k-ci', api: 'caught' },
  ],
};

/* Сценарії: одна помилка — від народження до місця, де її ловлять. human — крок, де рішення за людиною. */
window.FLOW_FLOWS = [
  { id: 'over', steps: [
    { nodes: ['s-plan', 'e-over'], edges: ['b-over'] },
    { nodes: ['e-over', 'k-plan'], edges: ['c-over-plan'], human: ['k-plan'] },
    { nodes: ['e-over', 'k-diff'], edges: ['c-over-diff'] },
  ] },
  { id: 'scope', steps: [
    { nodes: ['s-code', 'e-scope'], edges: ['b-scope'] },
    { nodes: ['e-scope', 'k-small'], edges: ['c-scope-small'] },
    { nodes: ['e-scope', 'k-diff'], edges: ['c-scope-diff'] },
  ] },
  { id: 'fit', steps: [
    { nodes: ['s-test', 'e-fit'], edges: ['b-fit'] },
    { nodes: ['e-fit', 'k-oracle'], edges: ['c-fit-oracle'] },
    { nodes: ['e-fit', 'k-fresh'], edges: ['c-fit-fresh'] },
    { nodes: ['s-test', 'e-claim', 'k-proof'], edges: ['b-claim', 'c-claim-proof'] },
  ] },
  { id: 'pkg', steps: [
    { nodes: ['s-code', 'e-pkg'], edges: ['b-pkg'] },
    { nodes: ['e-pkg', 'k-ci'], edges: ['c-pkg-ci'] },
    { nodes: ['s-merge', 'e-env', 'k-ci'], edges: ['b-env', 'c-env-ci'] },
    { nodes: ['e-pkg', 'k-human'], edges: ['c-pkg-human'], human: ['k-human'] },
  ] },
  { id: 'assume', steps: [
    { nodes: ['s-ctx', 'e-assume'], edges: ['b-assume'] },
    { nodes: ['e-assume', 'k-ctx'], edges: ['c-assume-ctx'] },
    { nodes: ['e-assume', 'k-plan'], edges: ['c-assume-plan'], human: ['k-plan'] },
  ] },
];
