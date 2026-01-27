const acorn = require("acorn");
const ts = require("typescript");

class SparkBug{
  constructor(){}
  detectLanguage(code){
    if (
      /\b(interface|type|enum|implements|readonly|as\s+\w+|:\s*\w+)/.test(code)
    ) {
      return "ts";
    }
    return "js";
  }
  parseJS(code){
    try {
      acorn.parse(code,{
        ecmaVersion: "latest",
        sourceType: "module",
        locations: true
      });
      return [];
    } catch (err){
      return [
        {
          message: err.message,
          line: err.loc?.line ?? null,
          column: err.loc?.column ?? null
        }
      ];
    }
  }
  parseTS(code){
    const sourceFile = ts.createSourceFile(
      "file.ts",
      code,
      ts.ScriptTarget.Latest,
      true
    );
    return sourceFile.parseDiagnostics.map(d => {
      const pos = sourceFile.getLineAndCharacterOfPosition(d.start);
      return {
        message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
        line: pos.line + 1,
        column: pos.character + 1
      };
    });
  }
  autoFixSemicolons(code){
    return code
      .split("\n")
      .map(line => {
        const t = line.trim();
        if (
          t &&
          !t.endsWith(";") &&
          !t.endsWith("{") &&
          !t.endsWith("}") &&
          !t.endsWith(",") &&
          !/^(if|for|while|switch|function|class|interface|type|enum)\b/.test(t)
        ) {
          return line + ";";
        }
        return line;
      })
      .join("\n");
  }

  autoFixTrailingCommas(code){
    return code.replace(/,\s*([\]}])/g, "$1");
  }

  autoCorrect(code) {
    let corrected = code;
    corrected = this.autoFixSemicolons(corrected);
    corrected = this.autoFixTrailingCommas(corrected);
    return corrected;
  }
  highlightFixes(original, corrected) {
    const origLines = original.split("\n");
    const corrLines = corrected.split("\n");
    const fixes = [];
    corrLines.forEach((line, i) => {
      if (line !== origLines[i]) {
        fixes.push({
          line: i + 1,
          original: origLines[i] ?? "",
          fixed: line
        });
      }
    });

    return fixes;
  }
  analyzeCode(code) {
    const language = this.detectLanguage(code);
    let errors =
      language === "ts"
        ? this.parseTS(code)
        : this.parseJS(code);

    let correctedCode = code;
    let fixes = [];

    if (errors.length > 0) {
      const fixed = this.autoCorrect(code);
      fixes = this.highlightFixes(code, fixed);
      correctedCode = fixed;
      errors =
        language === "ts"
          ? this.parseTS(correctedCode)
          : this.parseJS(correctedCode);
    }
    return{
      language,
      errorCount: errors.length,
      errors,
      fixes,
      correctedCode,
      message:
        errors.length === 0
          ? "No syntax errors found."
          : "Syntax errors detected! Fixes have been applied."
    };
  }
}
module.exports = SparkBug;
