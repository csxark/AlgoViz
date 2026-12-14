export interface BTreeNode {
  id: string;
  keys: number[];
  children: BTreeNode[];
  leaf: boolean;
}

export interface VisualBTreeNode {
  id: string;
  keys: number[];
  x: number;
  y: number;
  width: number;
  state: 'default' | 'checking' | 'splitting' | 'found';
}

export interface VisualBTreeEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type BTreeOperation = 'idle' | 'inserting' | 'searching';
