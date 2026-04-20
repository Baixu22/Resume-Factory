const SALT_LENGTH = 16;
const HASH_LENGTH = 32;
const ITERATIONS = 100000;

async function deriveKey(
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const key = await deriveKey(password, salt);
  const keyBits = await crypto.subtle.exportKey("raw", key);

  const combined = new Uint8Array(SALT_LENGTH + HASH_LENGTH);
  combined.set(salt, 0);
  combined.set(new Uint8Array(keyBits), SALT_LENGTH);

  return arrayBufferToBase64(combined.buffer);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    const combined = base64ToArrayBuffer(hash);
    const salt = combined.slice(0, SALT_LENGTH);
    const storedKey = combined.slice(SALT_LENGTH);

    const key = await deriveKey(password, new Uint8Array(salt));
    const keyBits = await crypto.subtle.exportKey("raw", key);

    if (storedKey.length !== keyBits.byteLength) {
      return false;
    }

    const storedKeyArray = new Uint8Array(storedKey);
    const newKeyArray = new Uint8Array(keyBits);

    for (let i = 0; i < storedKeyArray.length; i++) {
      if (storedKeyArray[i] !== newKeyArray[i]) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export function validatePassword(password: string): {
  valid: boolean;
  message?: string;
} {
  if (!password) {
    return { valid: false, message: "Password is required" };
  }
  if (password.length < 6) {
    return { valid: false, message: "Password must be at least 6 characters" };
  }
  if (password.length > 128) {
    return {
      valid: false,
      message: "Password must be less than 128 characters",
    };
  }
  return { valid: true };
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!password || password.length === 0) {
    errors.push("Password is required");
  } else {
    if (password.length < 6) {
      errors.push("Password must be at least 6 characters");
    }
    if (password.length > 128) {
      errors.push("Password must be less than 128 characters");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }
    if (!/[0-9]/.test(password)) {
      errors.push("Password must contain at least one number");
    }
  }
  return { valid: errors.length === 0, errors };
}
