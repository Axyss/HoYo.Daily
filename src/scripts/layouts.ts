// Where everything goes inside the grid, which is rotated 45 degrees.
type Cell = [row: number, column: number];

interface Layout {
  core: string; // Grid area of the big diamond
  scale: number; // Size of the big diamond's contents
  offset: number; // Pixels to move the grid down, so that it looks centered
  pieces: Cell[]; // First the left side, top to bottom, and then the right one
}

const around: Pick<Layout, "core" | "scale" | "offset"> = {
  core: "2 / 2 / 4 / 4",
  scale: 0.68,
  offset: 0,
};

// prettier-ignore
const layouts: Record<number, Layout> = {
  6: { core: "1 / 1 / 4 / 4", scale: 1, offset: 14, pieces: [[4, 1], [4, 2], [4, 3], [1, 4], [2, 4], [3, 4]] },
  7: { core: "1 / 1 / 4 / 4", scale: 1, offset: 0, pieces: [[4, 1], [4, 2], [4, 3], [1, 4], [2, 4], [3, 4], [4, 4]] },
  8: { ...around, pieces: [[2, 1], [3, 1], [4, 2], [4, 3], [1, 2], [1, 3], [2, 4], [3, 4]] },
  9: { ...around, pieces: [[2, 1], [3, 1], [4, 2], [4, 3], [1, 2], [1, 3], [2, 4], [3, 4], [4, 4]] },
  10: { ...around, pieces: [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4]] },
};

export function getLayout(pieces: number): Layout {
  return layouts[pieces];
}
