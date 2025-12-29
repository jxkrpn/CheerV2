import { View, Text } from "react-native";
import { useStyles, pixelStyles } from "@/hooks/styles";
import { X1ColorNaming, X20ColorNumbering } from "@/constants/colorNaming";
import React, { useMemo } from "react";

type T_rowData = {
  [key: `r${number}`]: string;
};

type T_x1 = {
  row: number;
  column: number;
  data: T_rowData | null;
};

type T_x20Pixel = {
  color: string;
  name: string;
  styles: any;
  textStyles: any;
};

function SliceHex(hexString: string, column: number) {
  const start = column * 6;
  const end = start + 6;

  if (start < 0 || end > hexString.length) return "#000000";

  const bgr = hexString.slice(start, end);
  if (bgr.length !== 6) return "#000000";

  return `#${bgr.slice(4, 6)}${bgr.slice(2, 4)}${bgr.slice(0, 2)}`.toUpperCase();
}

function Contrast(hex: string) {
  const color = hex.replace("#", "");
  if (color.length !== 6) {
    return "#FFFFFF";
  }
  const { r, g, b } = {
    r: parseInt(color.substring(0, 2), 16),
    g: parseInt(color.substring(2, 4), 16),
    b: parseInt(color.substring(4, 6), 16),
  };
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return brightness > 0.6 ? "#000000" : "#FFFFFF";
}

function X1Comp({ row, column, data }: T_x1) {
  const { pixelColor, name } = useMemo(() => {
    if (!data) return { pixelColor: "#000000", name: "" };
    const rowData = data[`r${row}`];
    const color = SliceHex(rowData, column);
    return { pixelColor: color, name: X1ColorNaming(color) };
  }, [data, row, column]);

  if (!data) return null;

  const S_display = useStyles(pixelStyles);
  return (
    <View style={{ alignItems: "center" }}>
      <View style={[S_display.x1_pixel, { backgroundColor: pixelColor }]} />
      {name === "Not found" ? null : <Text style={S_display.x1_name}>{name}</Text>}
    </View>
  );
}

export const X1Display = React.memo(
  X1Comp,
  (prev, next) =>
    prev.row === next.row && prev.column === next.column && prev.data === next.data
);

//--------------------------x20

const X20Pixel = React.memo(({ color, name, styles, textStyles }: T_x20Pixel) => {
  return (
    <View style={[styles, { backgroundColor: color }]}>
      <Text style={textStyles}>{name}</Text>
    </View>
  );
});

const X20Row = React.memo(({ rowArr }: { rowArr: string[] }) => {
  const cells = useMemo(
    () =>
      rowArr.map((color) => ({
        color,
        name: X20ColorNumbering(color),
        textColor: Contrast(color),
      })),
    [rowArr]
  );

  const S_pixel = useStyles(pixelStyles);

  return (
    <View style={S_pixel.x20_row}>
      {cells.map((c, idx) => (
        <X20Pixel
          key={idx}
          color={c.color}
          name={c.name}
          styles={S_pixel.x20_pixel}
          textStyles={[S_pixel.x20_text, { color: c.textColor }]}
        />
      ))}
    </View>
  );
});

const X20Grid = React.memo(({ gridArr }: { gridArr: string[][] }) => {
  const reversed = useMemo(() => {
    const temp = [...gridArr];
    temp.reverse();
    return temp;
  }, [gridArr]);

  return (
    <>
      {reversed.map((rowArr, idx) => (
        <X20Row key={idx} rowArr={rowArr} />
      ))}
    </>
  );
});

function X20Comp({
  row,
  column,
  data,
}: {
  row: number;
  column: number;
  data: T_rowData | null;
}) {
  const gridArr = useMemo(() => {
    if (!data) return null;
    const grid: string[][] = [];

    for (let i = 0; i < 4; i++) {
      const rowData = data[`r${row * 4 + i}`];
      const arr: string[] = [];
      for (let j = 0; j < 5; j++) {
        arr.push(SliceHex(rowData, column * 5 + j));
      }
      grid.push(arr);
    }

    return grid;
  }, [data, row, column]);

  if (!gridArr) return null;
  return (
    <View style={{ alignItems: "center" }}>
      <X20Grid gridArr={gridArr} />
    </View>
  );
}

export const X20Display = React.memo(
  X20Comp,
  (prev, next) =>
    prev.row === next.row && prev.column === next.column && prev.data === next.data
);
