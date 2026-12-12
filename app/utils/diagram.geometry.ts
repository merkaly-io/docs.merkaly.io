export type Point = readonly [number, number];

export interface BoxSize { height: number; width: number }

export interface NodeBox { h: number; w: number; x: number; y: number }

export const getHexagonPoints = (box: NodeBox) => `${box.x + 14},${box.y} ${box.x + box.w - 14},${box.y} ${box.x + box.w},${box.y + box.h / 2} ${box.x + box.w - 14},${box.y + box.h} ${box.x + 14},${box.y + box.h} ${box.x},${box.y + box.h / 2}`; // exchange shape

export const clipToBox = (size: BoxSize, [center, toward]: readonly [Point, Point]): Point => { // where the line from the center leaves the box
  const dx = toward[0] - center[0];
  const dy = toward[1] - center[1];
  const scale = Math.min(size.width / 2 / (Math.abs(dx) || 1e-6), size.height / 2 / (Math.abs(dy) || 1e-6));

  return [center[0] + dx * Math.min(scale, 1), center[1] + dy * Math.min(scale, 1)];
};
