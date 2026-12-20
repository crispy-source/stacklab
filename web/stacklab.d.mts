export interface NativeEngine {
  call(request: string): string
  delete(): void
}
export default function createModule(): Promise<{ Engine: new () => NativeEngine }>
