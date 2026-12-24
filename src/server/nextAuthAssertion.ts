import "server-only"

import { createHmac, randomBytes } from "node:crypto"

const localBridgeSecret = "local-next-auth-bridge-secret-change-before-deployment"

const getBridgeSecret = () => {
  const secret = process.env.NEXT_AUTH_BRIDGE_SECRET
  if (secret && Buffer.byteLength(secret) >= 32) return secret
  if (process.env.NODE_ENV === "production") throw new Error("NEXT_AUTH_BRIDGE_SECRET must be configured with at least 32 bytes in production")
  return localBridgeSecret
}

export const signNextAuthAssertion = (userId: string) => {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      iat: Math.floor(Date.now() / 1000),
      nonce: randomBytes(18).toString("base64url"),
    }),
    "utf8",
  ).toString("base64url")
  const signature = createHmac("sha256", getBridgeSecret()).update(payload).digest("base64url")
  return `${payload}.${signature}`
}
