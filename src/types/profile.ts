import type { z } from "zod"

import type { profileSchema } from "@/features/profile/profileSchema"

export type ProfileInput = z.infer<typeof profileSchema>
