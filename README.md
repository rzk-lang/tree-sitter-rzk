# tree-sitter-rzk

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for
[Rzk](https://github.com/rzk-lang/rzk). It parses declarations and terms
in both Unicode and ASCII syntax.

The parser accepts a sequence of commands, so it can also parse an individual
Rzk code block in a Markdown document. It uses command keywords to find
declaration boundaries and accepts optional semicolons. Use Rzk to check
the language declaration, layout, and typing.

## Development

With Node.js and the Tree-sitter CLI (tested with 0.27.3), run

```sh
tree-sitter generate
tree-sitter test
tree-sitter parse test/highlight/commands.rzk
```

Commit the regenerated files in `src/` when changing `grammar.js`.
[zed-rzk](https://github.com/rzk-lang/zed-rzk) builds the parser from
`src/parser.c`. The highlighting queries are in `queries/highlights.scm`.

## Sources

The grammar and operator precedence follow Rzk's
[BNFC grammar](https://github.com/rzk-lang/rzk/blob/37f5b4b243397278502a4ec14a2b8b74a56b4628/rzk/grammar/Syntax.cf)
by Nikolai Kudasov, Alice Logos, Ekaterina Maximova, and Islam Talipov.
The examples in the tests were written for this grammar.
See [Rzk's licence](licenses/rzk.txt) for the source grammar. The generated
headers use the [Tree-sitter licence](licenses/tree-sitter.txt).
