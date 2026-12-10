import { createHash } from "crypto";

export interface TransformItem {
  title: string;
  value: string;
}

const FAILED = "<FAILED>";

function mode(c: string): string {
  if (c === " ") {
    return "space";
  }
  if (c === "") {
    return "";
  }
  if (c >= "A" && c <= "Z") {
    return "LETTER";
  }
  if (c >= "a" && c <= "z") {
    return "letter";
  }
  if (c >= "0" && c <= "9") {
    return "number";
  }
  return "unknown";
}

function splitWords(str: string): string[] {
  const chars = str.split("").map((char) => (char === "_" || char === "-" ? " " : char));

  const separated: string[] = [];
  let previous = mode("");
  for (const char of chars) {
    const current = mode(char);
    if (previous === current) {
      previous = current;
      separated.push(char);
      continue;
    }
    if (previous === "LETTER" && current === "letter") {
      previous = current;
      separated.push(char);
      continue;
    }
    if (previous === "space" && current === "space") {
      continue;
    }
    previous = current;
    separated.push(" ", char);
  }

  const words: string[] = [];
  let start = 0;
  for (let index = 0; index < separated.length; index++) {
    if (separated[index] === " ") {
      words.push(separated.slice(start, index).join("").trim());
      start = index;
    }
    if (index === separated.length - 1) {
      words.push(
        separated
          .slice(start, index + 1)
          .join("")
          .trim(),
      );
    }
  }
  return words.filter((word) => word !== "");
}

function capitalize(word: string): string {
  return word
    .toLowerCase()
    .split("")
    .map((char, index) => (index === 0 ? char.toUpperCase() : char))
    .join("");
}

function base64Decode(str: string): string {
  const cleaned = str.replace(/\s+/g, "");
  const body = cleaned.replace(/=+$/, "");
  if (!body || body.length % 4 === 1 || !/^[A-Za-z0-9+/]+$/.test(body) || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    return FAILED;
  }
  try {
    return Buffer.from(cleaned, "base64").toString("utf8");
  } catch {
    return FAILED;
  }
}

function urlDecode(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return FAILED;
  }
}

export function transformString(str: string): TransformItem[] {
  const words = splitWords(str);
  const camel = words.map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word))).join("");
  const pascal = words.map((word) => capitalize(word)).join("");
  const upperSnake = words.map((word) => word.toUpperCase()).join("_");
  const lowerSnake = words.map((word) => word.toLowerCase()).join("_");
  const kebab = words.map((word) => word.toLowerCase()).join("-");

  return [
    { title: "小写驼峰", value: camel },
    { title: "大写驼峰", value: pascal },
    { title: "大写下划线", value: upperSnake },
    { title: "小写下划线", value: lowerSnake },
    { title: "小写中横线", value: kebab },
    { title: "URL 编码", value: encodeURIComponent(str) },
    { title: "URL 解码", value: urlDecode(str) },
    { title: "Base64 编码", value: Buffer.from(str, "utf8").toString("base64") },
    { title: "Base64 解码", value: base64Decode(str) },
    { title: "MD5 编码", value: createHash("md5").update(str).digest("hex") },
    { title: "SHA1 编码", value: createHash("sha1").update(str).digest("hex") },
  ];
}
