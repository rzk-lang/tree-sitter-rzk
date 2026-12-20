(line_comment) @comment
(block_comment) @comment
(string) @string
(hole) @variable.special

[
  "#lang" "#set-option" "#unset-option" "#section" "#end"
  "#define" "#def" "#postulate" "#data" "#assume" "#variable" "#variables"
  "#check" "#compute" "#compute-whnf" "#compute-nf"
  "uses" "let" "in" "as" "match" "into" "mod" "eliminate" "compute" "with"
] @keyword

(language "rzk-1" @constant.builtin)
(universe) @type.builtin
(constant) @constant.builtin
(constant "Unit" @type.builtin)
(modality) @operator
(modal_colon) @operator

(definition name: (identifier) @function)
(postulate name: (identifier) @function)
(data name: (identifier) @type)
(constructor name: (identifier) @constructor)
(branch name: (identifier) @constructor)
(ascription name: (identifier) @function)
(assumption name: (identifier) @variable.parameter)
(parameter (identifier) @variable.parameter ":")
(parameter (identifier) @variable.parameter (modal_colon))
(sigma_parameter . (identifier) @variable.parameter)
(domain . (identifier) @variable.parameter)
(section name: (identifier) @label)
(end_section name: (identifier) @label)

[
  "refl" "refl_{" "idJ" "recOR" "π₁" "π₂" "first" "second" "sup" "inf"
  "invᵒᵖ" "inv_op" "uninvᵒᵖ" "uninv_op" "flipᵒᵖ" "flip_op" "unflipᵒᵖ"
  "unflip_op" "$extract$"
] @function.builtin

[
  ":" ":=" "→" "->" "⇒" "=>" "↦" "|->" "\\" "|" "/" "=" "=_{"
  "≡" "===" "≤" "<=" "∨" "\\/" "∧" "/\\" "×" "*" "⊔" "⊓" "Σ" "∑" "Sigma"
] @operator

["(" ")" "[" "]" "}"] @punctuation.bracket
["," ";"] @punctuation.delimiter
