import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url));
const layers = ["app", "pages", "widgets", "features", "entities", "shared"];
const slicedLayers = new Set(["pages", "widgets", "features", "entities"]);
const legacyRoots = new Set([
  "components",
  "screens",
  "contexts",
  "assets",
  "styles",
]);

function location(filename) {
  const relative = path.relative(sourceRoot, filename);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return relative.split(path.sep);
}

const boundaries = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      legacy: "Use an FSD layer instead of the legacy '{{name}}' folder.",
      dependency:
        "{{from}} cannot import {{to}}. Import lower layers or files inside the same slice.",
      publicApi:
        "Import '{{name}}' through its public index.ts, not its internal files.",
    },
  },
  create(context) {
    const source = location(context.filename);
    if (!source) return {};

    function check(node, value) {
      if (typeof value !== "string") return;
      const specifier = value.split("?")[0];
      const target = specifier.startsWith("@/")
        ? location(path.resolve(sourceRoot, specifier.slice(2)))
        : specifier.startsWith(".")
          ? location(path.resolve(path.dirname(context.filename), specifier))
          : null;
      if (!target) return;
      if (legacyRoots.has(target[0])) {
        context.report({
          node,
          messageId: "legacy",
          data: { name: target[0] },
        });
        return;
      }

      const sourceLayer = layers.indexOf(source[0]);
      const targetLayer = layers.indexOf(target[0]);
      const sameSlice = source[0] === target[0] && source[1] === target[1];
      if (sourceLayer !== -1 && targetLayer !== -1) {
        if (
          targetLayer < sourceLayer ||
          (sourceLayer === targetLayer &&
            slicedLayers.has(source[0]) &&
            !sameSlice)
        ) {
          context.report({
            node,
            messageId: "dependency",
            data: {
              from: source.slice(0, 2).join("/"),
              to: target.slice(0, 2).join("/"),
            },
          });
          return;
        }
      }

      if (slicedLayers.has(target[0]) && !sameSlice && target.length > 2) {
        if (target.length !== 3 || !/^index(?:\.ts)?$/.test(target[2])) {
          context.report({
            node,
            messageId: "publicApi",
            data: { name: target.slice(0, 2).join("/") },
          });
        }
      }
      if (
        target[0] === "shared" &&
        ["ui", "config", "lib", "api"].includes(target[1])
      ) {
        const sameModule =
          source.slice(0, 3).join("/") === target.slice(0, 3).join("/");
        if (
          !sameModule &&
          target.length > 3 &&
          (target.length !== 4 || !/^index(?:\.ts)?$/.test(target[3]))
        ) {
          context.report({
            node,
            messageId: "publicApi",
            data: { name: target.slice(0, 3).join("/") },
          });
        }
      }
    }

    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === "Literal") check(node, node.source.value);
      },
    };
  },
};

export default { rules: { boundaries } };
