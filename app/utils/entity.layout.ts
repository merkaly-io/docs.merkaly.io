import type { EntitiesCollectionItem } from '@nuxt/content';
import type { Point } from '~/utils/diagram.geometry';

export type EntityMapView = Pick<EntitiesCollectionItem, 'entities' | 'relations'>;

export type MapEntity = EntitiesCollectionItem['entities'][number];

export type MapRelation = EntitiesCollectionItem['relations'][number];

export const ENTITY_LAYOUT = { cellHeight: 136, cellWidth: 250, height: 58, padding: 18, width: 168 };

export const getEntityBox = (entity: MapEntity) => ({
  height: ENTITY_LAYOUT.height,
  width: ENTITY_LAYOUT.width,
  x: ENTITY_LAYOUT.padding + entity.col * ENTITY_LAYOUT.cellWidth + (ENTITY_LAYOUT.cellWidth - ENTITY_LAYOUT.width) / 2,
  y: ENTITY_LAYOUT.padding + entity.row * ENTITY_LAYOUT.cellHeight + (ENTITY_LAYOUT.cellHeight - ENTITY_LAYOUT.height) / 2,
});

export const getEntityMapSize = (entities: MapEntity[]) => ({
  height: ENTITY_LAYOUT.padding * 2 + (Math.max(0, ...entities.map(entity => entity.row)) + 1) * ENTITY_LAYOUT.cellHeight,
  width: ENTITY_LAYOUT.padding * 2 + (Math.max(0, ...entities.map(entity => entity.col)) + 1) * ENTITY_LAYOUT.cellWidth,
});

const getEntityCenter = (entity: MapEntity): Point => {
  const box = getEntityBox(entity);

  return [box.x + box.width / 2, box.y + box.height / 2];
};

const getUnit = (start: Point, end: Point): Point => {
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]) || 1;

  return [(end[0] - start[0]) / length, (end[1] - start[1]) / length];
};

export const getRelationShape = (from: MapEntity, to: MapEntity) => {
  const tail = clipToBox(ENTITY_LAYOUT, [getEntityCenter(from), getEntityCenter(to)]);
  const head = clipToBox(ENTITY_LAYOUT, [getEntityCenter(to), getEntityCenter(from)]);

  const [ux, uy] = getUnit(tail, head);
  const side: Point = [uy * 9, -ux * 9]; // marks sit beside the line, the verb tag stays on it

  return {
    fromMark: [tail[0] + ux * 12 + side[0], tail[1] + uy * 12 + side[1]] as Point, // cardinality on each end
    middle: [(tail[0] + head[0]) / 2, (tail[1] + head[1]) / 2] as Point,
    path: `M${tail[0]},${tail[1]} L${head[0]},${head[1]}`,
    toMark: [head[0] - ux * 12 + side[0], head[1] - uy * 12 + side[1]] as Point,
  };
};
