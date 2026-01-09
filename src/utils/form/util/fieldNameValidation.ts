// form/util/fieldNameValidation.ts
export const reservedFieldNames: readonly string[] = [
  '__http',
  '__options',
  '__validateRequestType',
  'clear',
  'data',
  'delete',
  'errors',
  'getError',
  'getErrors',
  'hasError',
  'initial',
  'onFail',
  'only',
  'onSuccess',
  'patch',
  'populate',
  'post',
  'processing',
  'successful',
  'put',
  'reset',
  'submit',
  'withData',
  'withErrors',
  'withOptions',
] as const

export function guardAgainstReservedFieldName(fieldName: string): void {
  if (reservedFieldNames.includes(fieldName)) {
    throw new Error(
      `Field name ${fieldName} isn't allowed to be used in a Form or Errors instance.`
    )
  }
}
