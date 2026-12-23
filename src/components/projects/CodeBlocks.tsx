import { Fragment } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import type { usePanel } from './usePanel';

// The "Show me the code" panel every project widget shares: the original
// HTML/CSS/JS iteration of the demo, one highlighted block per file. Each
// project passes its own files (from its codeFiles.ts) in display order.
export interface CodeFile {
  name: string;
  language: 'html' | 'css' | 'javascript';
  code: string;
}

interface Props {
  files: CodeFile[];
  // The widget's "Show me the code" panel state (usePanel): it is inert while
  // closed, and both toggles report it.
  panel: ReturnType<typeof usePanel>;
}

export default function CodeBlocks({ files, panel }: Props) {
  const { open } = panel;
  return (
    <section className={open ? 'code is-open' : 'code is-closed'} {...panel.panelProps}>
      <p>
        The code displayed below is from my original iteration in HTML, CSS and JS.
      </p>
      {files.map((file) => (
        <Fragment key={file.name}>
          <div className="code-header">{file.name}</div>
          {/* Focusable so keyboard users can scroll a wide block sideways;
              named after its file. (Extra props reach the <pre>.) The closed
              panel is inert, so these leave the tab order with it. */}
          <SyntaxHighlighter
            language={file.language}
            style={atomDark}
            tabIndex={0}
            role="region"
            aria-label={`${file.name} source`}
          >
            {file.code}
          </SyntaxHighlighter>
        </Fragment>
      ))}
      <br />
      <span className="btn-widget-code">
        <button className="btn-toggle-code-bottom" {...panel.buttonProps}>
          {open ? 'Hide the code' : 'Show me the code'}
        </button>
      </span>
      <br />
      <a href="/projects" className="backBtn btnLink">
        Back to Projects
      </a>
      <section style={{ height: '60px' }} />
    </section>
  );
}
