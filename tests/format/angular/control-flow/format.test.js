runFormatTest(
  {
    importMeta: import.meta,
    snippets: [
      {
        name: "comma-separated aliases in `@for`",
        code: "@for (item of fn( 1 ); track by( item ); let i=$index, f=$first) {}",
        output:
          "@for (item of fn(1); track by(item); let i = $index, f = $first) {}\n",
      },
      {
        name: "comma-separated aliases followed by a single alias",
        code: "@for (x of xs; track x; let i=$index, f=$first; let c=$count) {}",
        output:
          "@for (x of xs; track x; let i = $index, f = $first; let c = $count) {}\n",
      },
      {
        name: "legacy first parameter followed by comma-separated aliases",
        code: "@for (let item of ['a=b,c=d']; let i=$index, f=$first; trackBy: trackByFn) {}",
        output:
          '@for (\n  let item of ["a=b,c=d"];\n  let i = $index, f = $first;\n  trackBy: trackByFn\n) {}\n',
      },
      {
        name: "malformed comma-separated aliases",
        code: "@for (item of items; track item.id; let i=>foo, f=$first) {}",
        output:
          "@for (item of items; track item.id; let i=>foo, f=$first) {}\n",
      },
      {
        name: "repeated `let` before comma-separated aliases",
        code: "@for (x of xs; let a=$index, let b=$first; let c=$count, d=$last) {}",
        output:
          "@for (x of xs; let a=$index, let b=$first; let c=$count, d=$last) {}\n",
      },
    ],
  },
  ["angular"],
);
