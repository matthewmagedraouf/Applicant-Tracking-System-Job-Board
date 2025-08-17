/**
 * Utility functions for form data handling
 */

/**
 * Cleans form data by converting empty strings to undefined for optional fields
 * and trimming string values
 */
export function cleanFormData<T extends Record<string, unknown>>(
  data: T,
  requiredFields: string[] = []
): T {
  const cleaned = { ...data }
  
  for (const [key, value] of Object.entries(cleaned)) {
    if (typeof value === 'string') {
      const trimmed = value.trim()
      
      // If field is not required and is empty, set to undefined
      if (!requiredFields.includes(key) && trimmed === '') {
        cleaned[key] = undefined as T[keyof T]
      } else {
        cleaned[key] = trimmed as T[keyof T]
      }
    }
  }
  
  return cleaned
}

/**
 * Validates required fields and returns error object
 */
export function validateRequiredFields<T extends Record<string, unknown>>(
  data: T,
  requiredFields: { field: keyof T; message: string }[]
): Record<string, string> {
  const errors: Record<string, string> = {}
  
  for (const { field, message } of requiredFields) {
    const value = data[field]
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      errors[field as string] = message
    }
  }
  
  return errors
}

/**
 * Converts array fields that might be strings back to arrays
 */
export function normalizeArrayFields<T extends Record<string, unknown>>(
  data: T,
  arrayFields: string[]
): T {
  const normalized = { ...data }
  
  for (const field of arrayFields) {
    const value = normalized[field]
    if (typeof value === 'string') {
      try {
        normalized[field] = JSON.parse(value) as T[keyof T]
      } catch {
        normalized[field] = [] as T[keyof T]
      }
    } else if (!Array.isArray(value)) {
      normalized[field] = [] as T[keyof T]
    }
  }
  
  return normalized
}