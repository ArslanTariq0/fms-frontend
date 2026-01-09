// form/util/objects.ts
export function isArray(object: any): object is any[] {
  return Object.prototype.toString.call(object) === '[object Array]'
}

export function isFile(object: any): object is File | FileList {
  return object instanceof File || object instanceof FileList
}

export function merge<T extends Record<string, any>>(a: T, b: Partial<T>): void {
  for (const key in b) {
    if (Object.prototype.hasOwnProperty.call(b, key)) {
      a[key] = cloneDeep(b[key]) as T[Extract<keyof T, string>]
    }
  }
}

export function cloneDeep<T>(object: T): T {
  if (object === null) {
    return null as T
  }

  if (isFile(object)) {
    return object
  }

  if (Array.isArray(object)) {
    const clone: any[] = []
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        clone[key as any] = cloneDeep(object[key])
      }
    }
    return clone as T
  }

  if (typeof object === 'object') {
    const clone: Record<string, any> = {}
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        clone[key] = cloneDeep((object as any)[key])
      }
    }
    return clone as T
  }

  return object
}
