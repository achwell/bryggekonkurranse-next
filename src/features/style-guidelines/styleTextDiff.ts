export const withoutWhitespace = (value: string) => value.replace(/\s+/gu, "")

const tokenize = (value: string) => value.match(/[\p{L}\p{M}]+|\d+(?:[.,]\d+)*|[^\s]|\s+/gu) ?? []

// Recover a longest common subsequence without keeping a word-by-word matrix in memory.
const markCommonWords = (
  words: string[],
  other: string[],
  unchanged: Set<number>,
  start: number,
  end: number,
  otherStart: number,
  otherEnd: number,
) => {
  if (start === end || otherStart === otherEnd) {
    return
  }
  if (end - start === 1) {
    const match = other.indexOf(words[start], otherStart)
    if (match !== -1 && match < otherEnd) {
      unchanged.add(start)
    }
    return
  }
  const middle = Math.floor((start + end) / 2)
  const width = otherEnd - otherStart
  const lengths = (first: number, stop: number, direction: 1 | -1) => {
    const scores = new Uint16Array(width + 1)
    for (let row = first; row !== stop; row += direction) {
      let diagonal = 0
      for (let col = 1; col <= width; col++) {
        const previous = scores[col]
        const otherIndex = direction === 1 ? otherStart + col - 1 : otherEnd - col
        scores[col] = words[row] === other[otherIndex] ? diagonal + 1 : Math.max(scores[col - 1], previous)
        diagonal = previous
      }
    }
    return scores
  }
  const left = lengths(start, middle, 1)
  const right = lengths(end - 1, middle - 1, -1)
  let split = 0
  for (let col = 1; col <= width; col++) {
    if (left[col] + right[width - col] > left[split] + right[width - split]) {
      split = col
    }
  }
  markCommonWords(words, other, unchanged, start, middle, otherStart, otherStart + split)
  markCommonWords(words, other, unchanged, middle, end, otherStart + split, otherEnd)
}

export const changedText = (value: string, other: string) => {
  if (withoutWhitespace(value) === withoutWhitespace(other)) {
    return [{ text: value, changed: false }]
  }

  const tokens = tokenize(value)
  const words = tokens.filter((token) => !/^\s+$/u.test(token))
  const otherWords = tokenize(other).filter((token) => !/^\s+$/u.test(token))
  const unchanged = new Set<number>()
  let prefix = 0
  let end = words.length
  let otherEnd = otherWords.length
  while (prefix < end && prefix < otherEnd && words[prefix] === otherWords[prefix]) {
    unchanged.add(prefix++)
  }
  while (end > prefix && otherEnd > prefix && words[end - 1] === otherWords[otherEnd - 1]) {
    unchanged.add(--end)
    otherEnd--
  }

  markCommonWords(words, otherWords, unchanged, prefix, end, prefix, otherEnd)

  let word = 0
  return tokens.map((text) => ({ text, changed: !/^\s+$/u.test(text) && !unchanged.has(word++) }))
}
