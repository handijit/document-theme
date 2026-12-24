// Reads a printed PDF: how much of its outermost vertical lines stands on each page.
import { inflateSync } from "node:zlib";

type Matrix = readonly [number, number, number, number, number, number];
type State = {
  matrix: Matrix;
  isBlack: boolean;
  isStrokeBlack: boolean;
  lineWidth: number;
};

/** The outer lines of a page in millimetres, as they are printed (what the page cuts off is not). */
type PrintedLines = { left: number; right: number };

const MM_PER_POINT = 25.4 / 72;
/** Two edges nearer than this (in points) are one. */
const SAME = 0.05;
const STREAM = /stream\r?\n/g;

const times = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4],
  a[4] * b[1] + a[5] * b[3] + b[5],
];

const isBlack = (color: readonly number[]): boolean =>
  color.every((part) => part < 0.05);

/** The x of every edge drawn in black, and where the page cuts, from one page's drawing. */
const edgesOf = (
  content: string
): { edges: number[]; cut: readonly [number, number] } | null => {
  let state: State = {
    matrix: [1, 0, 0, 1, 0, 0],
    isBlack: true,
    isStrokeBlack: true,
    lineWidth: 1,
  };
  const kept: State[] = [];
  let operands: number[] = [];
  let path: number[] = [];
  let cut: [number, number] | null = null;
  let isClip = false;
  const edges: number[] = [];
  const point = (x: number, y: number): void => {
    path.push(x * state.matrix[0] + y * state.matrix[2] + state.matrix[4]);
  };
  const paint: Record<string, () => void> = {
    q: () => kept.push(state),
    Q: () => {
      state = kept.pop() as State;
    },
    cm: () => {
      state = {
        ...state,
        matrix: times(operands as unknown as Matrix, state.matrix),
      };
    },
    rg: () => {
      state = { ...state, isBlack: isBlack(operands) };
    },
    RG: () => {
      state = { ...state, isStrokeBlack: isBlack(operands) };
    },
    w: () => {
      state = { ...state, lineWidth: operands[0] as number };
    },
    re: () => {
      const [x, y, width, height] = operands as [
        number,
        number,
        number,
        number,
      ];
      point(x, y);
      point(x + width, y + height);
    },
    m: () => point(operands[0] as number, operands[1] as number),
    l: () => point(operands[0] as number, operands[1] as number),
    W: () => {
      isClip = true;
    },
    n: () => {
      // The page's own cut is the first one.
      if (isClip) cut ??= [Math.min(...path), Math.max(...path)];
      isClip = false;
      path = [];
    },
    S: () => {
      const half = (state.lineWidth * Math.abs(state.matrix[0])) / 2;
      if (state.isStrokeBlack)
        edges.push(...path.flatMap((x) => [x - half, x + half]));
      path = [];
    },
    f: () => {
      if (state.isBlack) edges.push(...path);
      path = [];
    },
  };
  for (const token of content.split(/\s+/)) {
    const number = Number(token);
    if (token !== "" && Number.isFinite(number)) operands.push(number);
    else {
      paint[token.replace("*", "")]?.();
      operands = [];
    }
  }
  return cut === null || edges.length === 0 ? null : { edges, cut };
};

/** Every page's outer lines; the pages in their order, one with no line or box left out. */
const printedLines = (pdf: Buffer): PrintedLines[] => {
  const text = pdf.toString("latin1");
  return [...text.matchAll(STREAM)].flatMap(({ index, 0: { length } }) => {
    const end = text.indexOf("endstream", index);
    let content: string;
    try {
      content = inflateSync(pdf.subarray(index + length, end)).toString(
        "latin1"
      );
    } catch {
      return [];
    }
    // A page's drawing begins with the scale; a font or a picture does not.
    if (!/^\S+ 0 0 -\S+ 0 \S+ cm\s/.test(content)) return [];
    const page = edgesOf(content);
    if (page === null) return [];
    const [from, to] = page.cut;
    const edges = page.edges
      .toSorted((a, b) => a - b)
      .filter((x, at, all) => at === 0 || x - (all[at - 1] as number) > SAME);
    const seen = (x: number): number => Math.min(Math.max(x, from), to);
    const width = (a: number, b: number): number =>
      Math.round((seen(b) - seen(a)) * MM_PER_POINT * 1000) / 1000;
    return [
      {
        left: width(edges[0] as number, edges[1] as number),
        right: width(edges.at(-2) as number, edges.at(-1) as number),
      },
    ];
  });
};

export type { PrintedLines };
export { printedLines };
