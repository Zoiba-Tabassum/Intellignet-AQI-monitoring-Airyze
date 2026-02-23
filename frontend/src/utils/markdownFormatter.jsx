


export function markdownToHtml(text) {
  if (!text || typeof text !== 'string') return '';
  
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/^(\d+)\.\s+(.+)$/gm, '<li class="ml-4 list-decimal">$2</li>')
    .replace(/^[-*]\s+(.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n\n/g, '</p><p class="mb-2">')
    .replace(/\n/g, '<br/>');
  if (!html.startsWith('<')) {
    html = `<p class="mb-2">${html}</p>`;
  }
  
  return html;
}


export function MarkdownContent({ content, className = '' }) {
  if (!content) return null;
  
  const html = markdownToHtml(content);
  
  return (
    <div 
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}


export function formatAIResponse(text) {
  if (!text || typeof text !== 'string') return [text];
  
  const elements = [];
  const lines = text.split('\n');
  
  lines.forEach((line, lineIndex) => {
    if (!line.trim()) {
      elements.push(<br key={`br-${lineIndex}`} />);
      return;
    }
    const parts = [];
    let remaining = line;
    let partIndex = 0;
    remaining = remaining.replace(/\*\*(.+?)\*\*/g, (match, content) => {
      return `{{BOLD:${content}}}`;
    });
    remaining = remaining.replace(/\*([^*]+)\*/g, (match, content) => {
      return `{{ITALIC:${content}}}`;
    });
    remaining = remaining.replace(/`([^`]+)`/g, (match, content) => {
      return `{{CODE:${content}}}`;
    });
    const tokens = remaining.split(/(\{\{(?:BOLD|ITALIC|CODE):[^}]+\}\})/);
    
    tokens.forEach((token, tokenIndex) => {
      if (token.startsWith('{{BOLD:')) {
        const content = token.slice(7, -2);
        parts.push(<strong key={`${lineIndex}-${tokenIndex}`}>{content}</strong>);
      } else if (token.startsWith('{{ITALIC:')) {
        const content = token.slice(9, -2);
        parts.push(<em key={`${lineIndex}-${tokenIndex}`}>{content}</em>);
      } else if (token.startsWith('{{CODE:')) {
        const content = token.slice(7, -2);
        parts.push(
          <code 
            key={`${lineIndex}-${tokenIndex}`}
            className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono"
          >
            {content}
          </code>
        );
      } else if (token) {
        parts.push(token);
      }
    });
    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    const numberedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    
    if (bulletMatch) {
      elements.push(
        <li key={`li-${lineIndex}`} className="ml-4 list-disc">
          {parts}
        </li>
      );
    } else if (numberedMatch) {
      elements.push(
        <li key={`li-${lineIndex}`} className="ml-4 list-decimal">
          {parts}
        </li>
      );
    } else {
      elements.push(
        <p key={`p-${lineIndex}`} className="mb-1">
          {parts}
        </p>
      );
    }
  });
  
  return elements;
}

export default { markdownToHtml, MarkdownContent, formatAIResponse };
