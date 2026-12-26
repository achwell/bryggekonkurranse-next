import "server-only"

import sharp from "sharp"

import { databasePool, isSessionAccountAuthorized } from "@/server/authDatabase"

const maxFileBytes = 2 * 1024 * 1024
const maxPixels = 16_000_000

export type PictureUploadResult = "ok" | "unauthorized" | "invalid" | "too-large" | "unsupported"

export const normalizePicture = async (file: File): Promise<{ status: PictureUploadResult; content?: Buffer }> => {
  if (file.size === 0) return { status: "invalid" }
  if (file.size > maxFileBytes) return { status: "too-large" }
  try {
    const input = Buffer.from(await file.arrayBuffer())
    const image = sharp(input, { limitInputPixels: maxPixels, failOn: "error" })
    const metadata = await image.metadata()
    if (metadata.format !== "png" && metadata.format !== "jpeg") return { status: "unsupported" }
    if (!metadata.width || !metadata.height || metadata.width * metadata.height > maxPixels) return { status: "invalid" }
    const content = await image
      .resize({ width: 512, height: 512, fit: "inside", withoutEnlargement: true })
      .png()
      .toBuffer()
    return { status: "ok", content }
  } catch {
    return { status: "invalid" }
  }
}

export const uploadProfilePicture = async (userId: string, content: Buffer): Promise<boolean> => {
  if (!await isSessionAccountAuthorized(userId)) return false
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const users = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE id = ? AND locked = FALSE FOR UPDATE",
      [userId],
    )
    if (users.length === 0) {
      await connection.rollback()
      return false
    }
    await connection.query(
      `INSERT INTO profile_pictures (user_id, revision, content) VALUES (?, UUID(), ?)
       ON DUPLICATE KEY UPDATE revision = UUID(), content = VALUES(content)`,
      [userId, content],
    )
    await connection.query("UPDATE app_users SET profile_picture_source = 'CUSTOM' WHERE id = ?", [userId])
    await connection.commit()
    return true
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const chooseProfilePicture = async (userId: string, source: "CUSTOM" | "NONE"): Promise<"ok" | "unauthorized" | "missing"> => {
  if (!await isSessionAccountAuthorized(userId)) return "unauthorized"
  const connection = await databasePool().getConnection()
  try {
    await connection.beginTransaction()
    const users = await connection.query<Array<{ id: string }>>(
      "SELECT id FROM app_users WHERE id = ? AND locked = FALSE FOR UPDATE",
      [userId],
    )
    if (users.length === 0) {
      await connection.rollback()
      return "unauthorized"
    }
    if (source === "CUSTOM") {
      const pictures = await connection.query<Array<{ user_id: string }>>(
        "SELECT user_id FROM profile_pictures WHERE user_id = ?",
        [userId],
      )
      if (pictures.length === 0) {
        await connection.rollback()
        return "missing"
      }
    }
    await connection.query("UPDATE app_users SET profile_picture_source = ? WHERE id = ?", [source, userId])
    await connection.commit()
    return "ok"
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const getSelectedProfilePicture = async (userId: string): Promise<Buffer | undefined | "unauthorized"> => {
  if (!await isSessionAccountAuthorized(userId)) return "unauthorized"
  const rows = await databasePool().query<Array<{ content: Buffer }>>(
    `SELECT pp.content FROM profile_pictures pp JOIN app_users u ON u.id = pp.user_id
     WHERE pp.user_id = ? AND u.profile_picture_source = 'CUSTOM' AND u.locked = FALSE LIMIT 1`,
    [userId],
  )
  return rows[0]?.content
}
