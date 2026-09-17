import { useState } from "react";

function highlightYaml(code: string) {
  return code.split("\n").map((line, i) => {
    if (line.trim().startsWith("#")) {
      return (
        <span key={i} className="cm">
          {line}
          {"\n"}
        </span>
      );
    }
    const keyMatch = line.match(/^(\s*)([\w]+):(.*)$/);
    if (keyMatch) {
      const rest = keyMatch[3];
      const str = rest.match(/^(\s*)(".*"|true|false|\d+)(.*)$/);
      return (
        <span key={i}>
          {keyMatch[1]}
          <span className="kw">{keyMatch[2]}:</span>
          {str ? (
            <>
              {str[1]}
              <span className="str">{str[2]}</span>
              {str[3]}
            </>
          ) : (
            rest
          )}
          {"\n"}
        </span>
      );
    }
    return (
      <span key={i}>
        {line}
        {"\n"}
      </span>
    );
  });
}

export function CodeBlock({ filename, code }: { filename: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="code-card">
      <div className="code-head">
        <span>{filename}</span>
        <button type="button" className="copy" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{highlightYaml(code)}</code>
      </pre>
    </div>
  );
}
