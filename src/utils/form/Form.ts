// form/Form.ts
import type { AxiosInstance, AxiosResponse } from 'axios'
import Errors from './Errors'
import type { FormOptions, FormData, RequestType } from './types'
import {
  guardAgainstReservedFieldName,
  isArray,
  isFile,
  merge,
  objectToFormData,
} from './util'

class Form {
  public processing = false
  public successful = false
  public errors!: Errors
  private initial: FormData = {}
  private __options: Required<Omit<FormOptions, 'onSuccess' | 'onFail' | 'http'>> = {
    resetOnSuccess: true,
  }
  private __http!: AxiosInstance
  private onSuccess?: (data: any) => void
  private onFail?: (error: any) => void

  [key: string]: any

  /**
   * Create a new Form instance.
   */
  constructor(data: FormData | string[] = {}, options: FormOptions = {}) {
    this.processing = false
    this.successful = false

    this.withData(data).withErrors({})

    // Handle async options setup
    if (Object.keys(options).length > 0) {
      this.withOptions(options).catch((error) => {
        console.error('Failed to initialize form options:', error)
      })
    } else {
      // Set default http client if no options provided
      this._setDefaultHttpClient()
    }
  }

  withData(data: FormData | string[]): this {
    let formData = data
    if (isArray(data)) {
      formData = (data as string[]).reduce<FormData>((carry, element) => {
        carry[element] = ''
        return carry
      }, {})
    }

    this.setInitialValues(formData as FormData)

    this.errors = new Errors()
    this.processing = false
    this.successful = false

    for (const field in formData as FormData) {
      guardAgainstReservedFieldName(field)
      this[field] = (formData as FormData)[field]
    }

    return this
  }

  withErrors(errors: Record<string, string[]>): this {
    this.errors = new Errors(errors)
    return this
  }

  async withOptions(options: FormOptions): Promise<this> {
    this.__options = {
      resetOnSuccess: true,
    }

    if (Object.prototype.hasOwnProperty.call(options, 'resetOnSuccess')) {
      this.__options.resetOnSuccess = options.resetOnSuccess!
    }

    if (Object.prototype.hasOwnProperty.call(options, 'onSuccess')) {
      this.onSuccess = options.onSuccess
    }

    if (Object.prototype.hasOwnProperty.call(options, 'onFail')) {
      this.onFail = options.onFail
    }

    const windowAxios =
      typeof window === 'undefined' ? false : (window as any).axios

    this.__http = options.http || windowAxios

    if (!this.__http) {
      await this._loadAxiosAsDefault()
    }

    return this
  }

  /**
   * Set default HTTP client (try to get axios from window or load it)
   */
  private _setDefaultHttpClient(): void {
    const windowAxios =
      typeof window === 'undefined' ? false : (window as any).axios

    if (windowAxios) {
      this.__http = windowAxios
    } else {
      // Load axios asynchronously as a fallback
      this._loadAxiosAsDefault().catch((error) => {
        console.warn('Axios not available. HTTP client must be provided via options.', error)
      })
    }
  }

  /**
   * Load axios as the default HTTP client
   */
  private async _loadAxiosAsDefault(): Promise<void> {
    try {
      const axiosModule = await import('axios')
      this.__http = axiosModule.default
    } catch {
      throw new Error(
        'No http library provided. Either pass an http option, or install axios.'
      )
    }
  }

  /**
   * Fetch all relevant data for the form.
   */
  data(): FormData {
    const data: FormData = {}

    for (const property in this.initial) {
      if (this[property] === null || this[property] === '') {
        continue
      }

      data[property] = this[property]
    }

    return data
  }

  /**
   * Fetch specific data for the form.
   */
  only(fields: string[]): FormData {
    return fields.reduce<FormData>((filtered, field) => {
      filtered[field] = this[field]
      return filtered
    }, {})
  }

  /**
   * Reset the form fields.
   */
  reset(): void {
    merge(this as Record<string, any>, this.initial)
    this.errors.clear()
  }

  setInitialValues(values: FormData): void {
    this.initial = {}
    merge(this.initial, values)
  }

  populate(data: FormData): this {
    Object.keys(data).forEach((field) => {
      guardAgainstReservedFieldName(field)

      if (Object.prototype.hasOwnProperty.call(this, field)) {
        merge(this as Record<string, any>, { [field]: data[field] })
      }
    })

    return this
  }

  /**
   * Clear the form fields.
   */
  clear(): void {
    for (const field in this.initial) {
      this[field] = ''
    }

    this.errors.clear()
  }

  /**
   * Send a GET request to the given URL.
   */
  get(url: string): Promise<any> {
    return this.submit('get', url)
  }

  /**
   * Send a POST request to the given URL.
   */
  post(url: string): Promise<any> {
    return this.submit('post', url)
  }

  /**
   * Send a PUT request to the given URL.
   */
  put(url: string): Promise<any> {
    return this.submit('put', url)
  }

  /**
   * Send a PATCH request to the given URL.
   */
  patch(url: string): Promise<any> {
    return this.submit('patch', url)
  }

  /**
   * Send a DELETE request to the given URL.
   */
  delete(url: string): Promise<any> {
    return this.submit('delete', url)
  }

  /**
   * Submit the form.
   */
  submit(requestType: RequestType, url: string): Promise<any> {
    this.__validateRequestType(requestType)
    this.errors.clear()
    this.processing = true
    this.successful = false

    return new Promise((resolve, reject) => {
      const requestData = this.hasFiles()
        ? objectToFormData(this.data())
        : this.data()

      this.__http[requestType](url, requestData)
        .then((response: AxiosResponse) => {
          this.processing = false
          this.onFormSuccess(response.data)
          resolve(response.data)
        })
        .catch((error: any) => {
          console.log(error)
          this.processing = false

          if (error.response) {
            if (error.response.status === 401) {
              // Wrong credentials → show error on screen
              this.onFormFail({ non_field_errors: ['Invalid email or password.'] })
            } else {
              this.onFormFail(error.response.data)
            }
          }

          reject(error.response)
        })
    })
  }

  /**
   * Check if form has files
   */
  hasFiles(): boolean {
    for (const property in this.initial) {
      if (this.hasFilesDeep(this[property])) {
        return true
      }
    }

    return false
  }

  /**
   * Deep check for files in object
   */
  hasFilesDeep(object: any): boolean {
    if (object === null) {
      return false
    }

    if (typeof object === 'object') {
      for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
          if (isFile(object[key])) {
            return true
          }
        }
      }
    }

    if (Array.isArray(object)) {
      for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
          return this.hasFilesDeep(object[key])
        }
      }
    }

    return isFile(object)
  }

  /**
   * Handle a successful form submission.
   */
  private onFormSuccess(data: any): void {
    this.successful = true

    if (this.__options.resetOnSuccess) {
      this.reset()
    }

    if (this.onSuccess) {
      this.onSuccess(data)
    }
  }

  /**
   * Handle a failed form submission.
   */
  private onFormFail(error: any): void {
    this.successful = false
    this.errors.record(this.__flattenErrors(error))

    if (this.onFail) {
      this.onFail(error)
    }
  }

  /**
   * Flatten nested error object into dot notation
   */
  private __flattenErrors(errors: Record<string, any>, prefix = ''): Record<string, string[]> {
    return Object.keys(errors).reduce<Record<string, string[]>>((acc, key) => {
      const fullKey = prefix ? `${prefix}.${key}` : key
      const value = errors[key]

      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        // If it's a nested object, recursively flatten it
        Object.assign(acc, this.__flattenErrors(value, fullKey))
      } else {
        // Otherwise, add it to the accumulator
        acc[fullKey] = Array.isArray(value) ? value : [value]
      }

      return acc
    }, {})
  }

  /**
   * Get the error message(s) for the given field.
   */
  hasError(field: string): boolean {
    return this.errors.has(field)
  }

  /**
   * Get the first error message for the given field.
   */
  getError(field: string): string | undefined {
    return this.errors.first(field)
  }

  /**
   * Get the error messages for the given field.
   */
  getErrors(field: string): string[] {
    return this.errors.get(field)
  }

  private __validateRequestType(requestType: string): void {
    const requestTypes: RequestType[] = [
      'get',
      'delete',
      'head',
      'post',
      'put',
      'patch',
    ]

    if (!requestTypes.includes(requestType as RequestType)) {
      throw new Error(
        `\`${requestType}\` is not a valid request type, ` +
        `must be one of: \`${requestTypes.join('`, `')}\`.`
      )
    }
  }

  /**
   * If a field contains any form related validation errors this method
   * clears them.
   */
  clearFormErrorAtField(event: Event): void {
    const target = event.target as HTMLInputElement
    if (target?.name) {
      this.errors.clear(target.name)
    }
  }

  static create(data: FormData | string[] = {}, options: FormOptions = {}): Form {
    return new Form(data, options)
  }
}

export default Form
