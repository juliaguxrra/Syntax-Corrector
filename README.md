**SparkBug🐞**
----
🐞Features:
- Auto-detects JS/TS using Acorn (JS) + TypeScript Compiler API parsers
- Reports precise line/col errors  
- Applies regex-based fixes (`autoFixSemicolons`, `autoFixTrailingCommas`)
- Re-parses to verify fixes worked
- Returns clean code + line-by-line fix diffs
  
**🐞Make sure to install:**
```bash
npm install acorn typescript
npm start  # or node index.js
```
Built by Julia Guerra
