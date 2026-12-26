type BrowserLocation = Pick<Location, "origin">

export const getApiBaseUrl = ({ origin }: BrowserLocation) => {
  return origin
}
