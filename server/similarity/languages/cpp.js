import { removeComments, emptyLines, tokenizeC } from "./cStyle.js";

export function clean(code){
    const noComments = removeComments(code);
    return emptyLines(noComments, ["#include", "using namespace"]);
}

const KEYWORDS = new Set([
  "int", "long", "short", "char", "bool", "float", "double", "void",
  "signed", "unsigned", "auto", "const", "static", "constexpr",
  "if", "else", "for", "while", "do", "switch", "case", "default",
  "break", "continue", "return", "goto",
  "class", "struct", "enum", "union", "public", "private", "protected",
  "virtual", "override", "friend", "this", "new", "delete", "operator",
  "template", "typename", "namespace", "using", "typedef", "sizeof",
  "true", "false", "nullptr", "try", "catch", "throw", "inline",
]);

const OPERATORS = [
  "<<=", ">>=",
  "<<", ">>", "++", "--", "==", "!=", "<=", ">=", "&&", "||",
  "->", "::", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
];

export function tokenize(code){
    return tokenizeC(code , KEYWORDS , OPERATORS);
}