import "server-only";

export function parseCSV(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");

  const rows: string[][] = [];

  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  function finishField() {
    row.push(field);
    field = "";
    closedQuote = false;
  }

  function finishRow() {
    finishField();

    if (row.some(value => value.trim() !== "")) {
      rows.push(row);
    }

    row = [];
  }

  for (let i = 0; i < text.length; i++) {
    const character = text[i];

    if (quoted) {
      if (character === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else {
        field += character;
      }

      continue;
    }

    if (character === ",") {
      finishField();
      continue;
    }

    if (character === "\n" || character === "\r") {
      if (
        character === "\r" &&
        text[i + 1] === "\n"
      ) {
        i++;
      }

      finishRow();
      continue;
    }

    if (closedQuote) {
      throw new Error("Unexpected text after quoted field.");
    }

    if (character === '"') {
      if (field.length !== 0) {
        throw new Error("Invalid CSV quotation.");
      }

      quoted = true;
      continue;
    }

    field += character;
  }

  if (quoted) {
    throw new Error("Unclosed quoted CSV field.");
  }

  if (
    field.length > 0 ||
    row.length > 0 ||
    closedQuote
  ) {
    finishRow();
  }

  return rows;
}
