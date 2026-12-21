"use client";
import type { ReactNode } from "react";
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors,
  type DragEndEvent, type Announcements,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy, rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Props<T> = {
  items: T[];
  /** Stable, unique id per item. */
  getId: (item: T) => string;
  /** Label read out by screen readers while dragging. */
  getLabel?: (item: T) => string;
  onReorder: (next: T[]) => void;
  /** `handle` is the drag grip: put it anywhere in the row. */
  render: (item: T, handle: ReactNode, index: number) => ReactNode;
  layout?: "list" | "grid";
  disabled?: boolean;
  className?: string;
  as?: "ul" | "div";
};

/**
 * Drag-to-reorder list (dnd-kit). Mouse/touch drag the ⠿ grip; keyboard: Tab to the grip,
 * Space to pick up, arrows to move, Space to drop, Esc to cancel. Moves are announced.
 */
export default function SortableList<T>({ items, getId, getLabel, onReorder, render, layout = "list", disabled, className, as = "ul" }: Props<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), // let clicks through
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = items.map(getId);
  const label = (id: string | number) => {
    const it = items[ids.indexOf(String(id))];
    return it && getLabel ? getLabel(it) : "item";
  };
  const pos = (id: string | number) => ids.indexOf(String(id)) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${label(active.id)}, position ${pos(active.id)} of ${ids.length}.`,
    onDragOver: ({ active, over }) => (over ? `${label(active.id)} moved to position ${pos(over.id)} of ${ids.length}.` : undefined),
    onDragEnd: ({ active, over }) => (over ? `${label(active.id)} dropped at position ${pos(over.id)} of ${ids.length}.` : `${label(active.id)} dropped.`),
    onDragCancel: ({ active }) => `Move cancelled. ${label(active.id)} returned to position ${pos(active.id)}.`,
  };

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(items, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }

  const Wrap = as;
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} accessibility={{ announcements }}>
      <SortableContext items={ids} strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy} disabled={disabled}>
        <Wrap className={className}>
          {items.map((it, i) => (
            <Row key={ids[i]} id={ids[i]} label={getLabel?.(it) ?? `item ${i + 1}`} disabled={disabled} as={as === "ul" ? "li" : "div"}>
              {(handle) => render(it, handle, i)}
            </Row>
          ))}
        </Wrap>
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, label, disabled, as, children }: { id: string; label: string; disabled?: boolean; as: "li" | "div"; children: (handle: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const Tag = as;
  const handle = disabled ? null : (
    <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Reorder ${label}`}
      className="cursor-grab touch-none select-none rounded px-1.5 py-1 text-lg leading-none text-muted hover:text-paper focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing">
      ⠿
    </button>
  );
  return (
    <Tag ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? "relative z-10 opacity-80 shadow-[0_12px_32px_rgba(0,0,0,.45)]" : undefined}>
      {children(handle)}
    </Tag>
  );
}
