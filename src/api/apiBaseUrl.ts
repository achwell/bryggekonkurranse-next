type BrowserLocation = Pick<Location, "hostname" | "origin" | "protocol">

export const getApiBaseUrl = ({ hostname, origin, protocol }: BrowserLocation) => {
  if (hostname === "test.bryggerkonkurranse.no") return `${protocol}//${hostname}:9090`
  if (hostname === "bryggerkonkurranse.no") return `${protocol}//${hostname}:8080`
  return origin
}
