
import { LucideIcon } from 'lucide-react';

export type ViewType =
  | 'landing'
  | 'visualizers'
  | 'learning-paths'
  | 'about'
  | 'documentation'
  | 'patterns'
  | 'binary-tree'
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'graph'
  | 'hash-table'
  | 'heap'
  | 'trie'
  | 'sorting'
  | 'avl-tree'
  | 'red-black-tree'
  | 'b-tree'
  | 'splay-tree'
  | 'fenwick-tree'
  | 'union-find'
  | 'lru-cache'
  | 'sliding-window'
  | 'matrix'
  | 'segment-tree'
  | 'dp'
  | 'pathfinding'
  | 'convex-hull'
  | 'binary-search';

export interface DataStructure {
  id: ViewType;
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface NavItem {
  label: string;
  view: ViewType;
}
