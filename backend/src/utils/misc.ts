import { randomBytes, createHash } from 'node:crypto'

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
export const randomToken = () => randomBytes(32).toString('base64url')
export const randomHex = (len: number) => randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len)
export const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** 'a-b c' -> 'a-b-c' */
export const slugify = (text: string): string =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** 'PRODUCTION' -> 'Production' (matches the labels the frontend uses) */
export const label = (value: string): string => value.charAt(0) + value.slice(1).toLowerCase()
