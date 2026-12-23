// Run from project root after downloading the inputs listed in AUDIT.md.
const fs = require("node:fs"),
  { PNG } = require("pngjs");
const districtData = JSON.parse(fs.readFileSync("sources/lka.geojson"));
const projection = {
  west: 78.18,
  north: 10.12,
  scale: 128,
  ratio: Math.cos((7.85 * Math.PI) / 180),
};
const { west, north, scale, ratio } = projection;
const districts = districtData.features.map(
  ({ geometry: g, properties: p }) => {
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    return {
      name: p.shapeName.replace(" District", ""),
      path: polys
        .flat()
        .map(
          (ring) =>
            "M" +
            ring
              .map(([lon, lat]) =>
                [
                  Math.round((lon - west) * scale * ratio * 10) / 10,
                  Math.round((north - lat) * scale * 10) / 10,
                ].join(","),
              )
              .join(" ") +
            "Z",
        )
        .join(""),
    };
  },
);
const tiles = {};
for (let x of [92, 93])
  for (let y of [60, 61])
    tiles[x + "-" + y] = PNG.sync.read(
      fs.readFileSync("sources/" + x + "-" + y + ".png"),
    );
const terrain = new PNG({ width: 600, height: 580 });
for (let y = 0; y < 580; y++)
  for (let x = 0; x < 600; x++) {
    const lon = west + x / (scale * ratio),
      lat = north - y / scale;
    const u = Math.floor(((lon + 180) / 360) * 32768),
      v = Math.floor(
        (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 16384,
      );
    const tile = tiles[(u >> 8) + "-" + (v >> 8)];
    if (!tile) continue;
    const k = ((v % 256) * 256 + (u % 256)) * 4,
      alt = tile.data[k] * 256 + tile.data[k + 1] - 32768;
    terrain.data.set(
      [
        27,
        83,
        55,
        alt > 1500
          ? 170
          : alt > 900
            ? 120
            : alt > 450
              ? 75
              : alt > 200
                ? 33
                : 0,
      ],
      4 * (600 * y + x),
    );
  }
fs.writeFileSync(
  "geography.json",
  JSON.stringify({
    projection,
    districts,
    terrain:
      "data:image/png;base64," + PNG.sync.write(terrain).toString("base64"),
  }),
);
// climate.json comes from sources/climate.cjs.
