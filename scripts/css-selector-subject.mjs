// Static class ownership follows the subject (rightmost compound), not its
// ancestors/siblings. This is selector analysis, not DOM matching/inheritance.
const escapePattern = /^\\(?:[\da-fA-F]{1,6}[\t\n\f\r ]?|[^\n\r\f])/

function escapeLength(source, index) {
  return source.slice(index).match(escapePattern)?.[0].length ?? 1
}

function splitTopLevel(source, separator) {
  const parts = []
  let start = 0, depth = 0, quote = ''
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (char === '\\') { index += escapeLength(source, index) - 1; continue }
    if (quote) { if (char === quote) quote = ''; continue }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') { depth += 1; continue }
    if (char === ')' || char === ']') { depth -= 1; continue }
    if (depth === 0 && separator.test(char)) {
      if (index > start) parts.push(source.slice(start, index))
      start = index + 1
    }
  }
  if (start < source.length) parts.push(source.slice(start))
  return parts
}

function groupEnd(source, start) {
  let depth = 0, quote = ''
  for (let index = start; index < source.length; index += 1) {
    const char = source[index]
    if (char === '\\') { index += escapeLength(source, index) - 1; continue }
    if (quote) { if (char === quote) quote = ''; continue }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') depth += 1
    if ((char === ')' || char === ']') && --depth === 0) return index
  }
  return source.length
}

function readIdentifier(source, start) {
  let value = '', end = start
  while (end < source.length) {
    if (source[end] === '\\') {
      const length = escapeLength(source, end)
      const escaped = source.slice(end + 1, end + length)
      const hex = escaped.match(/^[\da-fA-F]{1,6}/)?.[0]
      const codePoint = hex ? parseInt(hex, 16) : 0
      value += hex ? String.fromCodePoint(codePoint > 0 && codePoint <= 0x10ffff ? codePoint : 0xfffd) : escaped
      end += length
    } else if (/[\w\u0080-\uffff-]/.test(source[end])) value += source[end++]
    else break
  }
  return { value, end }
}

export function selectorSubjectClasses(selector) {
  const classes = new Set()
  for (const branch of splitTopLevel(selector, /,/)) {
    const subject = splitTopLevel(branch, /[\s>+~|]/).at(-1) ?? ''
    for (let index = 0; index < subject.length;) {
      const char = subject[index]
      if (char === '.') {
        const identifier = readIdentifier(subject, index + 1)
        if (identifier.value) classes.add(identifier.value)
        index = identifier.end
      } else if (char === ':') {
        // ::before/::after remain attached to their originating material node.
        const name = readIdentifier(subject, index + (subject[index + 1] === ':' ? 2 : 1))
        index = name.end
        if (subject[index] !== '(') continue
        const end = groupEnd(subject, index)
        const argument = subject.slice(index + 1, end)
        const pseudo = name.value.toLowerCase()
        // :not excludes a subject and :has constrains relatives: neither gives
        // the subject ownership of the classes inside its argument.
        if (['is', 'where', 'matches', '-webkit-any', '-moz-any'].includes(pseudo)) {
          for (const className of selectorSubjectClasses(argument)) classes.add(className)
        } else if (['nth-child', 'nth-last-child'].includes(pseudo)) {
          const ofSelector = argument.match(/^\s*[^()]*?\bof\s+([\s\S]+)$/i)?.[1]
          if (ofSelector) for (const className of selectorSubjectClasses(ofSelector)) classes.add(className)
        }
        index = end + 1
      } else if (char === '[') index = groupEnd(subject, index) + 1
      else if (char === '\\') index += escapeLength(subject, index)
      else index += 1
    }
  }
  return [...classes]
}
