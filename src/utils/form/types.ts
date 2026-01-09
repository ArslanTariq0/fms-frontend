// form/types.ts
import type { AxiosInstance, AxiosResponse } from 'axios'

export interface ErrorRecord {
  [field: string]: string[]
}

export interface FormOptions {
  resetOnSuccess?: boolean
  onSuccess?: (data: any) => void
  onFail?: (error: any) => void
  http?: AxiosInstance
}

export interface FormData {
  [key: string]: any
}

export type RequestType = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'head'
