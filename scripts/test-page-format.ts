import assert from "node:assert/strict";
import { fillPlaceholders, parseBlocks } from "../src/lib/page-format";

// Heading directly followed by a list, then a paragraph
assert.deepEqual(
  parseBlocks("## Orders\n- One\n- Two\n\nSome text\nsecond line"),
  [
    { type: "heading", text: "Orders" },
    { type: "list", items: ["One", "Two"] },
    { type: "paragraph", text: "Some text\nsecond line" },
  ],
);

// Windows line endings and extra blank lines
assert.deepEqual(parseBlocks("A\r\n\r\n\r\n\r\nB"), [
  { type: "paragraph", text: "A" },
  { type: "paragraph", text: "B" },
]);

// A list directly after a paragraph starts a new block
assert.deepEqual(parseBlocks("Intro\n- x"), [
  { type: "paragraph", text: "Intro" },
  { type: "list", items: ["x"] },
]);

// HTML stays plain text (React escapes it when rendering)
assert.deepEqual(parseBlocks("<script>alert(1)</script>"), [
  { type: "paragraph", text: "<script>alert(1)</script>" },
]);

// "##" without a space is not a heading
assert.deepEqual(parseBlocks("##nope"), [
  { type: "paragraph", text: "##nope" },
]);

assert.deepEqual(parseBlocks(""), []);

// Placeholders
const vars = { name: "Spice Hub", phone: null };
assert.equal(fillPlaceholders("Hi {{name}}", vars), "Hi Spice Hub");
assert.equal(fillPlaceholders("Call {{phone}}.", vars), "Call .");
assert.equal(fillPlaceholders("{{unknown}} stays", vars), "{{unknown}} stays");

console.log("All page-format tests passed ✓");
