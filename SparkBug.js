class SparkBug {
  constructor() {}
  checkSyntax(code) {
    try {
      new Function(code);
      return { isValid: true, error: null };
    } 
    catch (err) {
      return { isValid: false, error: err.message };
    }
  }

  autoCorrect(code) {
    let corrected = code;
    corrected = corrected.replace(/function\s+(\w+)\s*([^({;]*)/g, (match, name, params) => {
      if (!params.includes('(')) return `function ${name}()`;
      return match;
    });
    corrected = corrected.replace(/\b(\w+)\s*=>/g, '($1) =>');
    const pairs = [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '[', close: ']' },
    ];
    corrected = corrected
      .split('\n')
      .map((line) => {
        let newLine = line;
        pairs.forEach(({ open, close }) => {
          const openCount = (newLine.match(new RegExp(`\\${open}`, 'g')) || []).length;
          const closeCount = (newLine.match(new RegExp(`\\${close}`, 'g')) || []).length;
          if (openCount > closeCount) {
            const missingCount = openCount - closeCount;
            newLine += close.repeat(missingCount);
          }
        });
        return newLine;
      })
      .join('\n');
    corrected = corrected
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (
          trimmed.length > 0 &&
          !/[;{}]$/.test(trimmed) &&
          !/^(function|if|else|for|while|return|class|switch|try|catch|finally)\b/.test(trimmed)
        ) {
          return line + ';';
        }
        return line;
      })
      .join('\n');
    corrected = corrected
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(trimmed)) {
          return line.replace(trimmed, `${trimmed}()`);
        }
        return line;
      })
      .join('\n');
    return corrected;
  }
  highlightFixes(original, corrected) {
    const origLines = original.split('\n');
    const corrLines = corrected.split('\n');
    const fixes = [];
    corrLines.forEach((line, idx) => {
      if (line !== origLines[idx]) {
        fixes.push({
          line: idx + 1,
          original: origLines[idx] ?? '',
          fixed: line,
        });
      }
    });
    return fixes;
  }

  analyzeCode(code) {
    let currentCode = code;
    const syntaxErrors = [];
    const allFixes = [];
    let attempts = 0;
    const maxAttempts = 10;
    while (attempts < maxAttempts) {
      attempts++;
      const { isValid, error } = this.checkSyntax(currentCode);
      if (isValid) break;
      syntaxErrors.push(error);
      const correctedCode = this.autoCorrect(currentCode);
      if (correctedCode === currentCode || correctedCode.trim().length === 0) {
        break;
      }
      const fixes = this.highlightFixes(currentCode, correctedCode);
      allFixes.push(...fixes);
      currentCode = correctedCode;
    }
    if (attempts >= maxAttempts) {
      syntaxErrors.push('Maximum correction attempts reached. Possible infinite loop.');
    }
    return {
      syntaxErrors,
      correctedCode: currentCode,
      fixes: allFixes,
      message:
        syntaxErrors.length === 0
          ? 'No syntax errors found.'
          : allFixes.length === 0
          ? `${syntaxErrors.length} syntax errors found but could not be auto-corrected.`
          : `${syntaxErrors.length} syntax errors found and auto-corrected; some may remain.`,
    };
  }
}
module.exports = SparkBug;
