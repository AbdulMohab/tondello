export type StageState = { kind: number; size: number; close: number; hop: number };
export function mount(host: HTMLElement, state: StageState): () => void;
