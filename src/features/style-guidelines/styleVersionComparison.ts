import type { BeerStyleData, StyleCategoryData } from "@/api/generated/types.gen"

import { withoutWhitespace } from "./styleTextDiff"

type StyleChangeKind = "styleImportChanged" | "styleImportAdded" | "styleImportRemoved"

export const styleList = (category?: StyleCategoryData) =>
  category?.styles.filter((style): style is BeerStyleData => !!style) ?? []

const comparableJson = (value: unknown) =>
  JSON.stringify(value, (_key, item: unknown) => (typeof item === "string" ? withoutWhitespace(item) : item))

export const compareStyleVersions = (
  previous: StyleCategoryData[],
  incoming: StyleCategoryData[],
  positionalCodes: boolean,
) => {
  // Brewers Association headings have no source codes. A new heading can shift every generated code below it.
  const categoryKey = (category: StyleCategoryData) =>
    positionalCodes ? withoutWhitespace(category.name) : String(category.number)
  const styleNameKey = (style: BeerStyleData) => withoutWhitespace(style.name)
  const styleKey = (style: BeerStyleData) =>
    JSON.stringify([positionalCodes ? undefined : style.code, styleNameKey(style)])
  const comparableStyle = (style?: BeerStyleData) => style && (positionalCodes ? { ...style, code: undefined } : style)
  const before = new Map(previous.map((category) => [categoryKey(category), category]))
  const after = new Map(incoming.map((category) => [categoryKey(category), category]))
  return [...new Set([...after.keys(), ...before.keys()])]
    .flatMap((key) => {
      const oldCategory = before.get(key)
      const newCategory = after.get(key)
      const category = newCategory ?? oldCategory
      if (!category) return []
      const oldStyles = styleList(oldCategory)
      const newStyles = styleList(newCategory)
      const unmatchedNew = new Set(newStyles)
      const pairs: { oldStyle?: BeerStyleData; newStyle?: BeerStyleData }[] = oldStyles.map((oldStyle) => {
        const exact = newStyles.find(
          (newStyle) => unmatchedNew.has(newStyle) && styleKey(newStyle) === styleKey(oldStyle),
        )
        const sameName =
          exact ??
          newStyles.find((newStyle) => unmatchedNew.has(newStyle) && styleNameKey(newStyle) === styleNameKey(oldStyle))
        if (sameName) unmatchedNew.delete(sameName)
        return { oldStyle, newStyle: sameName }
      })
      for (const newStyle of unmatchedNew) pairs.push({ oldStyle: undefined, newStyle })
      const styles = pairs.flatMap(({ oldStyle, newStyle }) => {
        const styleId = JSON.stringify([oldStyle && styleKey(oldStyle), newStyle && styleKey(newStyle)])
        const style = newStyle ?? oldStyle
        if (!style || comparableJson(comparableStyle(oldStyle)) === comparableJson(comparableStyle(newStyle))) return []
        const change: StyleChangeKind = newStyle
          ? oldStyle
            ? "styleImportChanged"
            : "styleImportAdded"
          : "styleImportRemoved"
        return [{ styleId, style, oldStyle, newStyle, change }]
      })
      const renamed =
        oldCategory && newCategory && withoutWhitespace(oldCategory.name) !== withoutWhitespace(newCategory.name)
      if (oldCategory && newCategory && !renamed && !styles.length) return []
      const change: StyleChangeKind = newCategory
        ? oldCategory
          ? "styleImportChanged"
          : "styleImportAdded"
        : "styleImportRemoved"
      return [{ key, category, oldCategory, newCategory, styles, change }]
    })
    .sort((a, b) => a.category.number - b.category.number)
}
