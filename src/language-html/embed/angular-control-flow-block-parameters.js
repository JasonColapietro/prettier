import { formatAttributeValue, shouldHugJsExpression } from "./utilities.js";

function printAngularControlFlowBlockParameters(
  textToDoc,
  print,
  path,
  options,
) {
  const { node } = path;

  let content = options.originalText.slice(
    node.sourceSpan.start.offset,
    node.sourceSpan.end.offset,
  );
  const isEmpty = /^\s*$/.test(content);

  if (isEmpty) {
    return "";
  }

  let commaSeparatedAliasIndexes;
  if (path.parent.name === "for") {
    const transformed = transformCommaSeparatedForLoopAliases(node.children);

    if (transformed) {
      content = transformed.content;
      commaSeparatedAliasIndexes = transformed.aliasIndexes;
    }
  }

  return formatAttributeValue(
    content,
    textToDoc,
    {
      parser: "__ng_directive",
      __isInHtmlAttribute: false,
    },
    (ast, options) => {
      if (commaSeparatedAliasIndexes) {
        markCommaSeparatedForLoopAliases(ast, commaSeparatedAliasIndexes);
      }

      return shouldHugJsExpression(ast, options);
    },
  );
}

const allowedForLoopVariables = new Set([
  "$index",
  "$first",
  "$last",
  "$even",
  "$odd",
  "$count",
]);

function parseForLoopAliases(expression) {
  const letMatch = expression.match(/^let\s+(.*)$/s);
  const aliases = letMatch?.[1].split(",");

  if (!aliases) {
    return;
  }

  const assignments = aliases.map((alias) =>
    alias.split("=").map((part) => part.trim()),
  );
  if (
    assignments.some(
      ([name, value, ...rest]) =>
        !/^[\w$]+$/.test(name) ||
        !allowedForLoopVariables.has(value) ||
        rest.length > 0,
    )
  ) {
    return;
  }

  return assignments;
}

function transformCommaSeparatedForLoopAliases(parameters) {
  const parts = [];
  const aliasIndexes = [];
  let letIndex = 0;

  for (const [parameterIndex, { expression }] of parameters.entries()) {
    const assignments =
      parameterIndex === 0 ? undefined : parseForLoopAliases(expression);

    if (!assignments || assignments.length < 2) {
      if (/^let\s/.test(expression) && /,\s*let\s/.test(expression)) {
        return;
      }

      parts.push(expression);
      if (/^let\s/.test(expression)) {
        letIndex++;
      }
      continue;
    }

    for (const [assignmentIndex, [name, value]] of assignments.entries()) {
      parts.push(`let ${name} = ${value}`);
      if (assignmentIndex > 0) {
        aliasIndexes.push(letIndex);
      }
      letIndex++;
    }
  }

  if (aliasIndexes.length === 0) {
    return;
  }

  return { content: parts.join("; "), aliasIndexes };
}

function markCommaSeparatedForLoopAliases(ast, aliasIndexes) {
  const aliases = ast.node.body.filter(
    (node) => node.type === "NGMicrosyntaxLet",
  );

  for (const index of aliasIndexes) {
    aliases[index].__isCommaSeparatedForLoopAlias = true;
  }
}

export default printAngularControlFlowBlockParameters;
