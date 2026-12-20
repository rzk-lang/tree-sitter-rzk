// Based on rzk/grammar/Syntax.cf in rzk-lang/rzk. See README for credits.
const separated = (rule, separator = ',') => seq(rule, repeat(seq(separator, rule)));

module.exports = grammar({
  name: 'rzk',
  word: $ => $.identifier,
  // Many Rzk operators are also valid identifier tokens. Reserve them in
  // every context, including binders, just as the Rzk lexer does.
  reserved: {
    global: _ => [
      'rzk-1', 'uses', 'eliminate', 'compute', 'with', 'as', 'let', 'mod', 'into', 'in', 'match',
      'U', 'CUBE', 'TOPE', 'Unit', 'unit', 'recBOT', 'refl', 'recOR', 'idJ',
      '1', '*₁', '*_1', '2', '0₂', '1₂', '0_2', '1_2', '𝕀', 'II', '0ᵢ', '1ᵢ', '0_I', '1_I',
      '⊤', '⊥', 'TOP', 'BOT', 'Σ', '∑', 'Sigma', 'π₁', 'π₂', 'first', 'second', 'sup', 'inf',
      '=', ':', ':=', '→', '⇒', '↦', '∨', '∧', '≡', '===', '≤', '×', '*', '⊔', '⊓',
      ':♭', ':♯', ':ᵒᵖ', ':_id', ':_b', ':_op', '♭', '♯', 'ᵒᵖ', '_id', '_b', '_op', '/', '$extract$',
      'invᵒᵖ', 'inv_op', 'uninvᵒᵖ', 'uninv_op', 'flipᵒᵖ', 'flip_op', 'unflipᵒᵖ', 'unflip_op',
    ],
  },
  extras: $ => [/[ \t\r\n]/, $.line_comment, $.block_comment],

  rules: {
    // Every command starts with #. Accept fragments without a language
    // declaration so that separate Markdown fences can be parsed independently.
    source_file: $ => repeat(seq($._command, optional(';'))),
    _command: $ => choice(
      $.language, $.option, $.section, $.end_section, $.assumption,
      $.definition, $.postulate, $.data, $.check, $.compute,
    ),
    language: _ => seq('#lang', 'rzk-1'),
    option: $ => choice(seq('#set-option', $.string, '=', $.string), seq('#unset-option', $.string)),
    section: $ => seq('#section', optional(field('name', $.identifier))),
    end_section: $ => seq('#end', optional(field('name', $.identifier))),
    assumption: $ => seq(
      choice('#assume', '#variable', '#variables'),
      repeat1(field('name', $.identifier)), ':', field('type', $._term),
    ),
    definition: $ => seq(
      choice('#define', '#def'), $._header, ':', field('type', $._term),
      ':=', field('body', $._term),
    ),
    postulate: $ => seq('#postulate', $._header, ':', field('type', $._term)),
    _header: $ => seq(field('name', $.identifier), optional($.uses), repeat($._parameter)),
    uses: $ => seq('uses', '(', repeat1($.identifier), ')'),
    check: $ => seq('#check', $._term, ':', field('type', $._term)),
    compute: $ => seq(choice('#compute', '#compute-nf', '#compute-whnf'), $._term),

    data: $ => seq(
      '#data', $._header, optional(seq(':', field('type', $._term))),
      optional(seq(':=', separated($.constructor, '|'), repeat($.ascription))),
    ),
    constructor: $ => seq(
      field('name', $.identifier), repeat($._parameter), optional(seq(':', field('type', $._term))),
    ),
    ascription: $ => seq(choice('eliminate', 'compute'), 'with', field('name', $.identifier), ':', $._term),

    _pattern: $ => choice($.identifier, 'unit', $.tuple_pattern),
    tuple_pattern: $ => seq('(', $._pattern, ',', separated($._pattern), ')'),
    _parameter: $ => choice($._pattern, $.parameter),
    parameter: $ => seq('(', repeat1($._pattern), $._annotation, ')'),
    _annotation: $ => seq(
      choice(':', $.modal_colon), field('type', $._term), optional(seq('|', field('shape', $._term))),
    ),
    modal_colon: _ => choice(':♭', ':♯', ':ᵒᵖ', ':_id', ':_b', ':_#', ':_op'),
    modality: _ => choice('♭', '♯', 'ᵒᵖ', '_id', '_b', '_#', '_op'),

    // Precedence follows Term, Term1, ..., Term8 in the BNFC grammar.
    _term: $ => choice($._term1, $.type_ascription),
    type_ascription: $ => seq($._term2, 'as', $._term1),
    _term1: $ => choice($._term2, $.function_type, $.sigma_type, $.identity_type, $.lambda, $.let),
    function_type: $ => seq(choice($._term6, $.domain), $._arrow, $._term1),
    domain: $ => seq('(', $._term, $._annotation, ')'),
    _arrow: _ => choice('→', '->'),
    sigma_type: $ => seq(choice('Σ', '∑', 'Sigma'), '(', separated($.sigma_parameter), ')', ',', $._term1),
    sigma_parameter: $ => seq($._pattern, choice(':', $.modal_colon), $._term),
    identity_type: $ => seq($._term2, choice('=', seq('=_{', $._term, '}')), $._term2),
    lambda: $ => seq('\\', repeat1($._parameter), $._arrow, $._term1),
    let: $ => seq(
      'let', optional($.modality), optional(seq('mod', $.modality)),
      $._pattern, optional(seq(':', $._term)), ':=', $._term,
      optional(seq('into', $._term)), 'in', $._term,
    ),

    _term2: $ => choice($._term3, $.disjunction),
    disjunction: $ => seq($._term3, choice('∨', '\\/'), $._term2),
    _term3: $ => choice($._term4, $.conjunction),
    conjunction: $ => seq($._term4, choice('∧', '/\\'), $._term3),
    _term4: $ => choice($._term5, $.comparison),
    comparison: $ => seq($._term5, choice('≡', '===', '≤', '<='), $._term5),
    _term5: $ => choice($._term6, $.cube_operation),
    cube_operation: $ => seq($._term5, choice('×', '*', '⊔', '⊓'), $._term6),
    _term6: $ => choice(
      $._term7, $.application, $.restricted_type, $.projection, $.prefix_operation, $.extract,
    ),
    application: $ => seq($._term6, $._term7),
    restricted_type: $ => seq($._term6, '[', separated($.restriction), ']'),
    restriction: $ => seq($._term, choice('↦', '|->'), $._term),
    projection: $ => seq(choice('π₁', 'π₂', 'first', 'second'), $._term7),
    prefix_operation: $ => choice(
      seq(choice('sup', 'inf'), $._term7, $._term7),
      seq(choice('invᵒᵖ', 'inv_op', 'uninvᵒᵖ', 'uninv_op',
        'flipᵒᵖ', 'flip_op', 'unflipᵒᵖ', 'unflip_op'), $._term7),
    ),
    extract: $ => seq('$extract$', $.modality, optional(seq('/', $.modality)), $._term7),
    _term7: $ => choice($._atom, $.modal_term, $.match),
    modal_term: $ => seq(optional('mod'), $.modality, $._term7),
    match: $ => seq(
      'match', optional($.modality), $._atom, optional(seq('into', $._atom)),
      '(', separated($.branch, '|'), ')',
    ),
    branch: $ => seq(field('name', $.identifier), repeat($._pattern), choice('⇒', '=>'), $._term),

    _atom: $ => choice(
      $.identifier, $.hole, $.universe, $.constant, $.tuple, $.parenthesized,
      $.reflexivity, $.rec_or, $.id_j,
    ),
    universe: _ => choice('U', 'CUBE', 'TOPE'),
    constant: _ => choice(
      '1', '*₁', '*_1', '2', '0₂', '1₂', '0_2', '1_2', '𝕀', 'II', '0ᵢ', '1ᵢ', '0_I', '1_I',
      '⊤', '⊥', 'TOP', 'BOT', 'Unit', 'unit', 'recBOT',
    ),
    tuple: $ => seq('(', $._term, ',', separated($._term), ')'),
    parenthesized: $ => seq('(', $._term, ')'),
    reflexivity: $ => choice('refl', seq('refl_{', $._term, optional(seq(':', $._term)), '}')),
    rec_or: $ => seq('recOR', '(', separated($.restriction), ')'),
    id_j: $ => seq('idJ', '(', $._term, ...Array(5).fill(seq(',', $._term)), ')'),

    identifier: _ => /[^-?!.\\;,#"\]\[)(}{><| \t\n\r][^\\;,#"\]\[)(}{><| \t\n\r]*/,
    hole: _ => /\?[^\\;,#"\]\[)(}{><| \t\n\r]*/,
    string: _ => /"([^"\\\n]|\\.)*"/,
    line_comment: _ => /--[^\n]*/,
    block_comment: _ => /\{-([^-]|-+[^}-])*-+\}/,
  },
});
