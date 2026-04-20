import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

export function generateId(): string {
  return uuidv4();
}

export function generateUuid(): string {
  return uuidv4();
}

export function isValidUuid(id: string): boolean {
  return uuidValidate(id);
}

export function obfuscateUuid(uuid: string, salt: string): string {
  const combined = uuid + salt;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, '0') + uuid.substring(0, 8);
}
