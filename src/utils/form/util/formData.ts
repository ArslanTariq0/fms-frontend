// form/util/formData.ts
export function objectToFormData(
  object: any,
  formData: FormData = new FormData(),
  parent: string | null = null
): FormData | undefined {
  if (object === '') {
    return
  }

  if (object === null || object === 'undefined' || object.length === 0) {
    formData.append(parent!, object)
    return formData
  }

  for (const property in object) {
    if (Object.prototype.hasOwnProperty.call(object, property)) {
      appendToFormData(formData, getKey(parent, property), object[property])
    }
  }

  return formData
}

function getKey(parent: string | null, property: string): string {
  return parent ? `${parent}[${property}]` : property
}

function appendToFormData(formData: FormData, key: string, value: any): void {
  if (value instanceof Date) {
    formData.append(key, value.toISOString())
    return
  }

  if (value instanceof File) {
    formData.append(key, value, value.name)
    return
  }

  if (typeof value === 'boolean') {
    formData.append(key, value ? '1' : '0')
    return
  }

  if (value === null) {
    return
  }

  if (value === '') {
    return
  }

  if (typeof value !== 'object') {
    formData.append(key, value)
    return
  }

  objectToFormData(value, formData, key)
}
