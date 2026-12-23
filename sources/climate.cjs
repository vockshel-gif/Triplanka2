// Builds climate.json from the official WMO Climatological Standard Normals, 1991–2020.
// Source: NOAA NCEI accession 0253808, version 6.6, Region 2, Sri Lanka. Run from the project root.
const fs = require("node:fs"),
  path = require("node:path");
const folder = path.join(__dirname, "wmo-1991-2020");
// Katugastota is the Kandy station and Pottuvil is beside Arugam Bay.
const names = { 43473: "Nuwara Eliya", 43444: "Katugastota, Kandy" };
const stations = fs
  .readdirSync(folder)
  .filter((f) => f.endsWith(".csv"))
  .map((file) => {
    const rows = fs
      .readFileSync(path.join(folder, file), "utf8")
      .split(/\r?\n/)
      .map((line) => line.split(",").map((x) => x.trim()));
    const id = Number(file.match(/_(\d+)/)[1]);
    const read = (code, name) => {
      const row = rows.find(
        (r) => r[0] === String(id) && r[1] === code && r[2] === name,
      );
      const values = row?.slice(4, 16).map(Number);
      if (values?.length !== 12 || values.some((n) => !Number.isFinite(n) || n < 0))
        throw Error(file + " parameter " + code);
      return values;
    };
    const low = read("4", "Mean"),
      high = read("3", "Mean"),
      rain = read("1", "Sum");
    return {
      id,
      name: names[id] ?? file.split("_")[0],
      file,
      months: low.map((n, i) => [n, high[i], rain[i]]),
    };
  });
fs.writeFileSync("climate.json", JSON.stringify(stations, null, 2));
