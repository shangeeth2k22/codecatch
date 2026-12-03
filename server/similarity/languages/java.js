import { removeComments, emptyLines, tokenizeC } from "./cStyle.js";

export function clean(code){
    const noComments = removeComments(code);
    return emptyLines(noComments , ["import", "package"]);
}

const KEYWORDS = new Set([
  "int", "long", "short", "byte", "char", "boolean", "float", "double", "void", "var",
  "if", "else", "for", "while", "do", "switch", "case", "default",
  "break", "continue", "return", "yield",
  "class", "interface", "enum", "record", "extends", "implements",
  "public", "private", "protected", "static", "final", "abstract",
  "new", "this", "super", "instanceof",
  "try", "catch", "finally", "throw", "throws",
  "true", "false", "null",
]);

const OPERATORS = [
  ">>>=",
  ">>>", "<<=", ">>=",
  "<<", ">>", "++", "--", "==", "!=", "<=", ">=", "&&", "||",
  "->", "::", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
];

export function tokenize(code){
    return tokenizeC(code , KEYWORDS , OPERATORS);
}