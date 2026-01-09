// form/Errors.ts
import type { ErrorRecord } from './types'

class Errors {
  private errors: ErrorRecord = {}

  /**
   * Create a new Errors instance.
   */
  constructor(errors: ErrorRecord = {}) {
    this.record(errors)
  }

  /**
   * Get all the errors.
   */
  all(): ErrorRecord {
    return this.errors
  }

  /**
   * Determine if any errors exists for the given field or object.
   */
  has(field: string): boolean {
    let hasError = Object.prototype.hasOwnProperty.call(this.errors, field)

    if (!hasError) {
      const errors = Object.keys(this.errors).filter(
        (e) => e.startsWith(`${field}.`) || e.startsWith(`${field}[`)
      )

      hasError = errors.length > 0
    }

    return hasError
  }

  first(field: string): string | undefined {
    const fieldErrors = this.get(field)
    return fieldErrors.length > 0 ? fieldErrors[0] : undefined
  }

  get(field: string): string[] {
    return this.errors[field] || []
  }

  /**
   * Determine if we have any errors.
   */
  any(): boolean {
    return Object.keys(this.errors).length > 0
  }

  /**
   * Record the new errors.
   */
  record(errors: ErrorRecord = {}): void {
    this.errors = errors
  }

  /**
   * Clear a specific field, object or all error fields.
   */
  clear(field?: string): void {
    if (!field) {
      this.errors = {}
      return
    }

    const errors = { ...this.errors }

    Object.keys(errors)
      .filter(
        (e) =>
          e === field || e.startsWith(`${field}.`) || e.startsWith(`${field}[`)
      )
      .forEach((e) => {
        delete errors[e]
      })

    this.errors = errors
  }
}

export default Errors
