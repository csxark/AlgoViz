export type RBColor = 'RED' | 'BLACK';

export interface RBNode {
  id: string;
  value: number;
  color: RBColor;
  left: RBNode | null;
  right: RBNode | null;
  x: number;
  y: number;
}

export interface VisualRBNode extends RBNode {
  state: 'default' | 'checking' | 'violating' | 'rotating' | 'found';
}

export interface VisualRBEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type RBOperation = 'idle' | 'inserting' | 'searching' | 'fixing';

export interface RBStats {
  blackHeight: number;
  rotations: number;
  recolors: number;
}
