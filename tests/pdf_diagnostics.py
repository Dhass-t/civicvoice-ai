"""Inspect embedded fonts and report Tamil text-extraction fidelity separately from visual rendering."""

import json
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader


def inspect(directory):
    report = {}
    for name in ("english", "tamil"):
        reader = PdfReader(directory / f"{name}.pdf")
        fonts = {}
        for page in reader.pages:
            for entry in page["/Resources"]["/Font"].values():
                font = entry.get_object()
                descendant = (font.get("/DescendantFonts") or [font])[0].get_object()
                descriptor = descendant.get("/FontDescriptor")
                fonts[str(font["/BaseFont"])] = bool(descriptor and any(
                    key in descriptor.get_object() for key in ("/FontFile", "/FontFile2", "/FontFile3")
                ))
        report[name] = {
            "pages": len(reader.pages),
            "rasterizedPages": len(list(directory.glob(f"{name}-raster-*.jpg"))),
            "embeddedFonts": fonts,
        }
        if name == "tamil":
            extracted = unicodedata.normalize("NFC", "\n".join(page.extract_text() for page in reader.pages))
            report[name]["normalizedSampleMatches"] = {
                "subject": "தெருவிளக்குகள்" in extracted,
                "sampleLocation": "மாதிரி தெரு" in extracted,
                "asciiReference": "REF/7-43" in extracted,
            }
    return report


if __name__ == "__main__":
    directory = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("test-results/petition-chrome")
    output = json.dumps(inspect(directory), indent=2) + "\n"
    if len(sys.argv) > 2:
        Path(sys.argv[2]).write_text(output, encoding="utf-8")
    print(output, end="")
