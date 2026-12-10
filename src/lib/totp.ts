import { createHmac } from "crypto";
import { readFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const SALTED_PREFIX = "Salted__";

export type OtpAlgorithm = "SHA1" | "SHA256" | "SHA512";

export interface OtpAccount {
  name: string;
  secret: string;
  algorithm: OtpAlgorithm;
  digits: number;
  period: number;
}

export function resolveConfigPath(preference?: string): string {
  const fromPreference = preference?.trim();
  if (fromPreference) {
    return expandHome(fromPreference);
  }
  if (process.env.GAUTH_CONFIG) {
    return process.env.GAUTH_CONFIG;
  }
  return join(homedir(), ".config", "gauth.csv");
}

export function loadAccounts(path: string): OtpAccount[] {
  let data: Buffer;
  try {
    data = readFileSync(path);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      throw new Error(`找不到配置文件 ${path}`);
    }
    throw new Error(`无法读取配置文件 ${path}`);
  }

  if (data.subarray(0, SALTED_PREFIX.length).toString("utf8") === SALTED_PREFIX) {
    throw new Error("加密的 gauth.csv 暂不支持");
  }

  return parseConfig(data.toString("utf8"));
}

export function parseConfig(text: string): OtpAccount[] {
  const accounts: OtpAccount[] = [];
  const lines = text.split("\n");
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();
    if (!line) {
      continue;
    }
    accounts.push(line.startsWith("otpauth://") ? parseOtpauth(line, index + 1) : parseNamedSecret(line, index + 1));
  }
  return accounts;
}

export function currentCode(account: OtpAccount, nowMs: number): string {
  const period = account.period > 0 ? account.period : 30;
  const counter = Math.floor(nowMs / 1000 / period);
  return codeAtCounter(account.secret, counter, account.algorithm, account.digits);
}

export function secondsRemaining(period: number, nowMs: number): number {
  const window = period > 0 ? period : 30;
  return window - (Math.floor(nowMs / 1000) % window);
}

export function codeAtCounter(secret: string, counter: number, algorithm: OtpAlgorithm = "SHA1", digits = 6): string {
  const width = digits > 0 ? digits : 6;
  const counterBytes = Buffer.alloc(8);
  counterBytes.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac(hashName(algorithm), decodeBase32(secret)).update(counterBytes).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) | (digest[offset + 1] << 16) | (digest[offset + 2] << 8) | digest[offset + 3];
  return String(binary).padStart(width, "0").slice(-width);
}

function parseNamedSecret(line: string, lineNumber: number): OtpAccount {
  const separator = line.indexOf(":");
  if (separator < 0) {
    throw new Error(`第 ${lineNumber} 行格式应为 name:secret`);
  }
  const name = line.slice(0, separator).trim();
  const secret = line.slice(separator + 1).trim();
  if (!name || !secret) {
    throw new Error(`第 ${lineNumber} 行格式应为 name:secret`);
  }
  return { name, secret, algorithm: "SHA1", digits: 6, period: 30 };
}

function parseOtpauth(line: string, lineNumber: number): OtpAccount {
  let url: URL;
  try {
    url = new URL(line);
  } catch {
    throw new Error(`第 ${lineNumber} 行不是有效的 otpauth URL`);
  }
  if (url.protocol !== "otpauth:" || url.hostname.toLowerCase() !== "totp") {
    throw new Error(`第 ${lineNumber} 行只支持 totp`);
  }

  const label = decodeURIComponent(url.pathname.replace(/^\//, ""));
  const separator = label.indexOf(":");
  const name = (separator >= 0 ? label.slice(separator + 1) : label).trim();
  if (!name || (separator >= 0 && !label.slice(0, separator).trim())) {
    throw new Error(`第 ${lineNumber} 行账号名为空`);
  }

  const secret = url.searchParams.get("secret")?.trim();
  if (!secret) {
    throw new Error(`第 ${lineNumber} 行缺少 secret`);
  }

  for (const key of url.searchParams.keys()) {
    if (!["secret", "issuer", "algorithm", "digits", "period", "counter"].includes(key)) {
      throw new Error(`第 ${lineNumber} 行包含未知参数 ${key}`);
    }
  }

  const algorithm = (url.searchParams.get("algorithm") ?? "SHA1").toUpperCase();
  if (algorithm !== "SHA1" && algorithm !== "SHA256" && algorithm !== "SHA512") {
    throw new Error(`第 ${lineNumber} 行不支持的算法 ${algorithm}`);
  }

  return {
    name,
    secret,
    algorithm,
    digits: optionalPositiveInt(url.searchParams.get("digits"), 6, lineNumber, "digits"),
    period: optionalPositiveInt(url.searchParams.get("period"), 30, lineNumber, "period"),
  };
}

function optionalPositiveInt(value: string | null, fallback: number, lineNumber: number, field: string): number {
  if (value === null || value === "") {
    return fallback;
  }
  if (!/^\d+$/.test(value)) {
    throw new Error(`第 ${lineNumber} 行的 ${field} 不是整数`);
  }
  const parsed = Number(value);
  return parsed > 0 ? parsed : fallback;
}

function hashName(algorithm: OtpAlgorithm): "sha1" | "sha256" | "sha512" {
  if (algorithm === "SHA256") {
    return "sha256";
  }
  if (algorithm === "SHA512") {
    return "sha512";
  }
  return "sha1";
}

function decodeBase32(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/\s+/g, "").replace(/=+$/, "");
  if (!clean) {
    throw new Error("密钥为空");
  }

  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = BASE32.indexOf(char);
    if (index < 0) {
      throw new Error("密钥不是有效的 Base32");
    }
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 0xff);
    }
  }
  return Buffer.from(bytes);
}

function expandHome(path: string): string {
  if (path === "~") {
    return homedir();
  }
  if (path.startsWith("~/")) {
    return join(homedir(), path.slice(2));
  }
  return path;
}
