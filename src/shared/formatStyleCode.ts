export const formatStyleCode = (categoryNumber: number, code: string) =>
  /^[MC]\d+[A-Z]$/.test(code) ? code : `${categoryNumber}${code}`
