import type { FocalPositionMap, Widget } from './types';

export function shouldShowWidgetLabel(widget: Pick<Widget, 'config'>): boolean {
  return widget.config?.showLabel !== false;
}

export function prunePositions(urls: string[], positions?: FocalPositionMap): FocalPositionMap {
  if (!positions) return {};
  const urlSet = new Set(urls);
  const pruned: FocalPositionMap = {};
  for (const [key, value] of Object.entries(positions)) {
    if (urlSet.has(key)) {
      pruned[key] = value;
    }
  }
  return pruned;
}
