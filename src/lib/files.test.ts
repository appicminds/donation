import { describe, expect, it } from "vitest";
import { localFileSrc } from "./files";

describe("localFileSrc", () => {
  it("keeps only the path of the site's own upload addresses", () => {
    expect(localFileSrc("https://comfortkwawmemorialfund.org/api/media/file/a-1600x1067.webp")).toBe(
      "/api/media/file/a-1600x1067.webp",
    );
    expect(localFileSrc("http://localhost:3000/api/documents/file/r.pdf?x=1")).toBe("/api/documents/file/r.pdf?x=1");
  });
  it("leaves relative and other addresses alone", () => {
    expect(localFileSrc("/images/portrait.jpg")).toBe("/images/portrait.jpg");
    expect(localFileSrc("https://cdn.example.com/x.jpg")).toBe("https://cdn.example.com/x.jpg");
    expect(localFileSrc("not a url")).toBe("not a url");
  });
});
