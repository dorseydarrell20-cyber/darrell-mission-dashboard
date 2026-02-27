import RSIcon from '../shared/RSIcon'

function renderMarkdown(text) {
  return text
    .split('\n')
    .map((line, i) => {
      // Headers
      if (line.startsWith('### ')) return <h4 key={i} className="font-bold text-xs mt-2 mb-1">{line.slice(4)}</h4>
      if (line.startsWith('## ')) return <h3 key={i} className="font-bold text-sm mt-2 mb-1">{line.slice(3)}</h3>
      if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-2 mb-1">{line.slice(2)}</h2>

      // Bullet points
      if (line.match(/^[-*] /)) {
        const content = line.slice(2)
        return <li key={i} className="ml-3 text-xs list-disc">{inlineFormat(content)}</li>
      }

      // Empty line
      if (!line.trim()) return <div key={i} className="h-1" />

      // Regular paragraph
      return <p key={i} className="text-xs">{inlineFormat(line)}</p>
    })
}

function inlineFormat(text) {
  const parts = []
  let remaining = text
  let key = 0
  while (remaining) {
    // Bold
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/)
    // Italic
    const italicMatch = remaining.match(/\*(.+?)\*/)

    const match = boldMatch && (!italicMatch || boldMatch.index <= italicMatch.index) ? boldMatch : italicMatch
    if (!match) {
      parts.push(remaining)
      break
    }

    if (match.index > 0) parts.push(remaining.slice(0, match.index))
    if (match === boldMatch) {
      parts.push(<strong key={key++}>{match[1]}</strong>)
    } else {
      parts.push(<em key={key++}>{match[1]}</em>)
    }
    remaining = remaining.slice(match.index + match[0].length)
  }
  return parts
}

export default function ChatMessage({ message, onSave }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] px-3 py-2 ${
        isUser
          ? 'rs-panel-stone rs-stone-bg rounded-[2px]'
          : 'rs-npc-dialogue'
      }`}>
        <div className="text-rs-parchment leading-relaxed">
          {renderMarkdown(message.content)}
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[9px] text-rs-text-dim">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && onSave && (
            <button
              onClick={() => onSave(message)}
              className="rs-btn text-[9px] py-0.5 px-1.5 opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <RSIcon name="bookmark" size={10} />
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
