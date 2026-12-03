export type Kind = 'single' | 'repeated';
export interface Goal { id: string; title: string; difficulty: number; kind: Kind; done: boolean; open: boolean; children: Goal[] }
export interface State { goals: Goal[]; active: string | null }
