import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
// @we-the-rebel-alliance/ashby-plugin 0.0.10. Built by scripts/build.mjs; do not edit.
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias2 = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === ALIAS;
    var isDocument = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === DOC;
    var isMap = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === MAP;
    var isPair = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === PAIR;
    var isScalar = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === SCALAR;
    var isSeq = (node2) => !!node2 && typeof node2 === "object" && node2[NODE_TYPE] === SEQ;
    function isCollection(node2) {
      if (node2 && typeof node2 === "object")
        switch (node2[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node2) {
      if (node2 && typeof node2 === "object")
        switch (node2[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node2) => (isScalar(node2) || isCollection(node2)) && !!node2.anchor;
    exports.ALIAS = ALIAS;
    exports.DOC = DOC;
    exports.MAP = MAP;
    exports.NODE_TYPE = NODE_TYPE;
    exports.PAIR = PAIR;
    exports.SCALAR = SCALAR;
    exports.SEQ = SEQ;
    exports.hasAnchor = hasAnchor;
    exports.isAlias = isAlias2;
    exports.isCollection = isCollection;
    exports.isDocument = isDocument;
    exports.isMap = isMap;
    exports.isNode = isNode;
    exports.isPair = isPair;
    exports.isScalar = isScalar;
    exports.isSeq = isSeq;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node2, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node2)) {
        const cd = visit_(null, node2.contents, visitor_, Object.freeze([node2]));
        if (cd === REMOVE)
          node2.contents = null;
      } else
        visit_(null, node2, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node2, visitor, path) {
      const ctrl = callVisitor(key, node2, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visit_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node2)) {
          path = Object.freeze(path.concat(node2));
          for (let i = 0; i < node2.items.length; ++i) {
            const ci = visit_(i, node2.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node2.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node2)) {
          path = Object.freeze(path.concat(node2));
          const ck = visit_("key", node2.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node2.key = null;
          const cv = visit_("value", node2.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node2.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node2, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node2)) {
        const cd = await visitAsync_(null, node2.contents, visitor_, Object.freeze([node2]));
        if (cd === REMOVE)
          node2.contents = null;
      } else
        await visitAsync_(null, node2, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node2, visitor, path) {
      const ctrl = await callVisitor(key, node2, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visitAsync_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node2)) {
          path = Object.freeze(path.concat(node2));
          for (let i = 0; i < node2.items.length; ++i) {
            const ci = await visitAsync_(i, node2.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node2.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node2)) {
          path = Object.freeze(path.concat(node2));
          const ck = await visitAsync_("key", node2.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node2.key = null;
          const cv = await visitAsync_("value", node2.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node2.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node2, visitor, path) {
      if (typeof visitor === "function")
        return visitor(key, node2, path);
      if (identity.isMap(node2))
        return visitor.Map?.(key, node2, path);
      if (identity.isSeq(node2))
        return visitor.Seq?.(key, node2, path);
      if (identity.isPair(node2))
        return visitor.Pair?.(key, node2, path);
      if (identity.isScalar(node2))
        return visitor.Scalar?.(key, node2, path);
      if (identity.isAlias(node2))
        return visitor.Alias?.(key, node2, path);
      return void 0;
    }
    function replaceNode(key, path, node2) {
      const parent = path[path.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node2;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node2;
        else
          parent.value = node2;
      } else if (identity.isDocument(parent)) {
        parent.contents = node2;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports.visit = visit;
    exports.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version3] = parts;
            if (version3 === "1.1" || version3 === "1.2") {
              this.yaml.version = version3;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version3);
              onError(6, `Unsupported YAML version ${version3}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source2, onError) {
        if (source2 === "!")
          return "!";
        if (source2[0] !== "!") {
          onError(`Not a valid tag: ${source2}`);
          return null;
        }
        if (source2[1] === "<") {
          const verbatim = source2.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source2} is invalid.`);
            return null;
          }
          if (source2[source2.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source2.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source2} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error2) {
            onError(String(error2));
            return null;
          }
        }
        if (handle === "!")
          return source2;
        onError(`Could not resolve tag: ${source2}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node2) => {
            if (identity.isNode(node2) && node2.tag)
              tags[node2.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor2) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor2)) {
        const sa = JSON.stringify(anchor2);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root, {
        Value(_key, node2) {
          if (node2.anchor)
            anchors.add(node2.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source2) => {
          aliasObjects.push(source2);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor2 = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor2);
          return anchor2;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source2 of aliasObjects) {
            const ref = sourceObjects.get(source2);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error2 = new Error("Failed to resolve repeated object (this should not happen)");
              error2.source = source2;
              throw error2;
            }
          }
        },
        sourceObjects
      };
    }
    exports.anchorIsValid = anchorIsValid;
    exports.anchorNames = anchorNames;
    exports.createNodeAnchors = createNodeAnchors;
    exports.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source2) {
        super(identity.ALIAS);
        this.source = source2;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node2) => {
              if (identity.isAlias(node2) || identity.hasAnchor(node2))
                nodes.push(node2);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node2 of nodes) {
          if (node2 === this)
            break;
          if (node2.anchor === this.source)
            found = node2;
        }
        if (found && ctx) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const source2 = this.resolve(ctx.doc, ctx);
        if (!source2) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source2).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node2, anchors2) {
      if (identity.isAlias(node2)) {
        const source2 = node2.resolve(doc);
        const anchor2 = anchors2 && source2 && anchors2.get(source2);
        return anchor2 ? anchor2.count * anchor2.aliasCount : 0;
      } else if (identity.isCollection(node2)) {
        let count = 0;
        for (const item2 of node2.items) {
          const c = getAliasCount(doc, item2, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node2)) {
        const kc = getAliasCount(doc, node2.key, anchors2);
        const vc = getAliasCount(doc, node2.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports.Scalar = Scalar;
    exports.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map2 = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map2.items.push(value);
        return map2;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node3 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node3;
          return node3;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node2 = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node2.tag = tagName;
      else if (!tagObj.default)
        node2.tag = tagObj.tag;
      if (ref)
        ref.node = node2;
      return node2;
    }
    exports.createNode = createNode;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        const k = path[i];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          const [key, ...rest] = path;
          const node2 = this.get(key, true);
          if (identity.isCollection(node2))
            node2.addIn(rest, value);
          else if (node2 === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        const node2 = this.get(key, true);
        if (identity.isCollection(node2))
          return node2.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        const [key, ...rest] = path;
        const node2 = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node2) ? node2.value : node2;
        else
          return identity.isCollection(node2) ? node2.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node2) => {
          if (!identity.isPair(node2))
            return false;
          const n = node2.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        const node2 = this.get(key, true);
        return identity.isCollection(node2) ? node2.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        const [key, ...rest] = path;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node2 = this.get(key, true);
          if (identity.isCollection(node2))
            node2.setIn(rest, value);
          else if (node2 === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports.Collection = Collection;
    exports.collectionFromPath = collectionFromPath;
    exports.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
    exports.indentComment = indentComment;
    exports.lineComment = lineComment;
    exports.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text8, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text8;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text8.length <= endStep)
        return text8;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text8, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text8[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text8[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text8, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text8[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text8[i += 1];
                overflow = true;
              }
              const j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text8;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text8;
      if (onFold)
        onFold();
      let res = text8.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text8.length;
        if (fold === 0)
          res = `
${indent}${text8.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text8[fold]}\\`;
          res += `
${indent}${text8.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text8, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text8[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text8[++i];
        } else {
          do {
            ch = text8[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text8[start];
        }
      }
      return end;
    }
    exports.FOLD_BLOCK = FOLD_BLOCK;
    exports.FOLD_FLOW = FOLD_FLOW;
    exports.FOLD_QUOTED = FOLD_QUOTED;
    exports.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json2 = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json2;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str = "";
      let start = 0;
      for (let i = 0, ch = json2[i]; ch; ch = json2[++i]) {
        if (ch === " " && json2[i + 1] === "\\" && json2[i + 2] === "n") {
          str += json2.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json2[i + 1]) {
            case "u":
              {
                str += json2.slice(start, i);
                const code = json2.substr(i + 2, 4);
                switch (code) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str += "\\x" + code.substr(2);
                    else
                      str += json2.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json2[i + 2] === '"' || json2.length < minMultiLineLength) {
                i += 1;
              } else {
                str += json2.slice(start, i) + "\n\n";
                while (json2[i + 2] === "\\" && json2[i + 3] === "n" && json2[i + 4] !== '"') {
                  str += "\n";
                  i += 2;
                }
                str += indent;
                if (json2[i + 2] === " ")
                  str += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str = start ? str + json2.slice(start) : json2;
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal2 = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal2 ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal2) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item2, ctx, onComment, onChompKeep) {
      const { type, value } = item2;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item2, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item2, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item2, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item2, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item2.value === "string" ? item2 : Object.assign({}, item2, { value: String(item2.value) });
      let { type } = item2;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item2) {
      if (item2.tag) {
        const match = tags.filter((t) => t.tag === item2.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item2.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item2)) {
        obj = item2.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item2.format) ?? match.find((t) => !t.format);
      } else {
        obj = item2;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node2, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor2 = (identity.isScalar(node2) || identity.isCollection(node2)) && node2.anchor;
      if (anchor2 && anchors.anchorIsValid(anchor2)) {
        anchors$1.add(anchor2);
        props.push(`&${anchor2}`);
      }
      const tag = node2.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item2, ctx, onComment, onChompKeep) {
      if (identity.isPair(item2))
        return item2.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item2)) {
        if (ctx.doc.directives)
          return item2.toString(ctx);
        if (ctx.resolvedAliases?.has(item2)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item2);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item2]);
          item2 = item2.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node2 = identity.isNode(item2) ? item2 : ctx.doc.createNode(item2, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node2));
      const props = stringifyProps(node2, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node2, ctx, onComment, onChompKeep) : identity.isScalar(node2) ? stringifyString.stringifyString(node2, ctx, onComment, onChompKeep) : node2.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str;
      return identity.isScalar(node2) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
    }
    exports.createStringifyContext = createStringifyContext;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str === "" ? "?" : explicitKey ? `? ${str}` : str;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str = `? ${str}`;
        if (keyComment && !keyCommentDone) {
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        str = `? ${str}
${indent}:`;
      } else {
        str = `${str}:`;
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str;
    }
    exports.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports) {
    "use strict";
    var node_process = __require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports.debug = debug;
    exports.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge2 = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge2.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge2.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge2.tag && tag.default);
    function addMergeToJSMap(ctx, map2, value) {
      const source2 = resolveAliasValue(ctx, value);
      if (identity.isSeq(source2))
        for (const it of source2.items)
          mergeValue(ctx, map2, it);
      else if (Array.isArray(source2))
        for (const it of source2)
          mergeValue(ctx, map2, it);
      else
        mergeValue(ctx, map2, source2);
    }
    function mergeValue(ctx, map2, value) {
      const source2 = resolveAliasValue(ctx, value);
      if (!identity.isMap(source2))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source2.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map2 instanceof Map) {
          if (!map2.has(key))
            map2.set(key, value2);
        } else if (map2 instanceof Set) {
          map2.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map2, key)) {
          Object.defineProperty(map2, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map2;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports.addMergeToJSMap = addMergeToJSMap;
    exports.isMergeKey = isMergeKey;
    exports.merge = merge2;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports) {
    "use strict";
    var log = require_log();
    var merge2 = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map2, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map2, value);
      else if (merge2.isMergeKey(ctx, key))
        merge2.addMergeToJSMap(ctx, map2, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map2 instanceof Map) {
          map2.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map2 instanceof Set) {
          map2.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map2)
            Object.defineProperty(map2, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map2[stringKey] = jsValue;
        }
      }
      return map2;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node2 of ctx.anchors.keys())
          strCtx.anchors.add(node2.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports.Pair = Pair;
    exports.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item2 = items[i];
        let comment2 = null;
        if (identity.isNode(item2)) {
          if (!chompKeep && item2.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item2.commentBefore, chompKeep);
          if (item2.comment)
            comment2 = item2.comment;
        } else if (identity.isPair(item2)) {
          const ik = identity.isNode(item2.key) ? item2.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str2 = stringify.stringify(item2, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0) {
        str = flowChars.start + flowChars.end;
      } else {
        str = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item2 = items[i];
        let comment = null;
        if (identity.isNode(item2)) {
          if (item2.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item2.commentBefore, false);
          if (item2.comment)
            comment = item2.comment;
        } else if (identity.isPair(item2)) {
          const ik = identity.isNode(item2.key) ? item2.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item2.value) ? item2.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item2.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str = stringify.stringify(item2, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
        if (i < items.length - 1) {
          str += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str += ",";
          }
        }
        if (comment)
          str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
        lines.push(str);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str = start;
          for (const line of lines)
            str += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map2 = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map2.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map2.items.sort(schema.sortMapEntries);
        }
        return map2;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item2) => sortEntries(_pair, item2) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node2 = it?.value;
        return (!keepScalar && identity.isScalar(node2) ? node2.value : node2) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        const map2 = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map2);
        for (const item2 of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map2, item2);
        return map2;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item2 of this.items) {
          if (!identity.isPair(item2))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item2)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports.YAMLMap = YAMLMap;
    exports.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map2 = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map3, onError) {
        if (!identity.isMap(map3))
          onError("Expected a mapping for this tag");
        return map3;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports.map = map2;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i = 0;
        for (const item2 of this.items)
          seq.push(toJS.toJS(item2, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string3 = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item2, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item2, ctx, onComment, onChompKeep);
      }
    };
    exports.string = string3;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source: source2 }, ctx) => typeof source2 === "string" && nullTag.test.test(source2) ? source2 : ctx.options.nullStr
    };
    exports.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source: source2, value }, ctx) {
        if (source2 && boolTag.test.test(source2)) {
          const sv = source2[0] === "t" || source2[0] === "T";
          if (value === sv)
            return source2;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        if (i < 0) {
          i = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node2) {
        const num = Number(node2.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node2);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        const node2 = new Scalar.Scalar(parseFloat(str));
        const dot = str.indexOf(".");
        if (dot !== -1 && str[str.length - 1] === "0")
          node2.minFractionDigits = str.length - dot - 1;
        return node2;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node2, radix, prefix) {
      const { value } = node2;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node2);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
      stringify: (node2) => intStringify(node2, 8, "0o")
    };
    var int2 = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node2) => intStringify(node2, 16, "0x")
    };
    exports.int = int2;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports) {
    "use strict";
    var map2 = require_map();
    var _null4 = require_null();
    var seq = require_seq();
    var string3 = require_string();
    var bool2 = require_bool();
    var float = require_float();
    var int2 = require_int();
    var schema = [
      map2.map,
      seq.seq,
      string3.string,
      _null4.nullTag,
      bool2.boolTag,
      int2.intOct,
      int2.int,
      int2.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var map2 = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
        return str;
      }
    };
    var schema = [map2.map, seq.seq].concat(jsonScalars, jsonError);
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports) {
    "use strict";
    var node_buffer = __require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str.length);
          for (let i = 0; i < str.length; ++i)
            buffer[i] = str.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str;
        if (typeof node_buffer.Buffer === "function") {
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n = Math.ceil(str.length / lineWidth);
          const lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
            lines[i] = str.substr(o, lineWidth);
          }
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item2 = seq.items[i];
          if (identity.isPair(item2))
            continue;
          else if (identity.isMap(item2)) {
            if (item2.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item2.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item2.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item2.commentBefore}
${pair.key.commentBefore}` : item2.commentBefore;
            if (item2.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item2.comment}
${cn.comment}` : item2.comment;
            }
            item2 = pair;
          }
          seq.items[i] = identity.isPair(item2) ? item2 : new Pair.Pair(item2);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports.createPairs = createPairs;
    exports.pairs = pairs;
    exports.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        const map2 = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map2);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map2.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map2.set(key, value);
        }
        return map2;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports.YAMLOMap = YAMLOMap;
    exports.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source: source2 }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source2 && boolObj.test.test(source2))
        return source2;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports.falseTag = falseTag;
    exports.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node2) {
        const num = Number(node2.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node2);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        const node2 = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
        const dot = str.indexOf(".");
        if (dot !== -1) {
          const f = str.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node2.minFractionDigits = f.length;
        }
        return node2;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      const sign2 = str[0];
      if (sign2 === "-" || sign2 === "+")
        offset += 1;
      str = str.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        const n2 = BigInt(str);
        return sign2 === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str, radix);
      return sign2 === "-" ? -1 * n : n;
    }
    function intStringify(node2, radix, prefix) {
      const { value } = node2;
      if (intIdentify(value)) {
        const str = value.toString(radix);
        return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
      }
      return stringifyNumber.stringifyNumber(node2);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
      stringify: (node2) => intStringify(node2, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
      stringify: (node2) => intStringify(node2, 8, "0")
    };
    var int2 = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node2) => intStringify(node2, 16, "0x")
    };
    exports.int = int2;
    exports.intBin = intBin;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set3 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set3.items.push(Pair.createPair(value, null, ctx));
          }
        return set3;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set2 = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map2, onError) {
        if (identity.isMap(map2)) {
          if (map2.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map2);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map2;
      }
    };
    exports.YAMLSet = YAMLSet;
    exports.set = set2;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      const sign2 = str[0];
      const parts = sign2 === "-" || sign2 === "+" ? str.substring(1) : str;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign2 === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node2) {
      let { value } = node2;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node2);
      let sign2 = "";
      if (value < 0) {
        sign2 = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign2 + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, false),
      stringify: stringifySexagesimal
    };
    var timestamp2 = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        const match = str.match(timestamp2.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date5 = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date5 -= 6e4 * d;
        }
        return new Date(date5);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports.floatTime = floatTime;
    exports.intTime = intTime;
    exports.timestamp = timestamp2;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports) {
    "use strict";
    var map2 = require_map();
    var _null4 = require_null();
    var seq = require_seq();
    var string3 = require_string();
    var binary = require_binary();
    var bool2 = require_bool2();
    var float = require_float2();
    var int2 = require_int2();
    var merge2 = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set2 = require_set();
    var timestamp2 = require_timestamp();
    var schema = [
      map2.map,
      seq.seq,
      string3.string,
      _null4.nullTag,
      bool2.trueTag,
      bool2.falseTag,
      int2.intBin,
      int2.intOct,
      int2.int,
      int2.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge2.merge,
      omap.omap,
      pairs.pairs,
      set2.set,
      timestamp2.intTime,
      timestamp2.floatTime,
      timestamp2.timestamp
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports) {
    "use strict";
    var map2 = require_map();
    var _null4 = require_null();
    var seq = require_seq();
    var string3 = require_string();
    var bool2 = require_bool();
    var float = require_float();
    var int2 = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge2 = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set2 = require_set();
    var timestamp2 = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map2.map, seq.seq, string3.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool2.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp2.floatTime,
      int: int2.int,
      intHex: int2.intHex,
      intOct: int2.intOct,
      intTime: timestamp2.intTime,
      map: map2.map,
      merge: merge2.merge,
      null: _null4.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set2.set,
      timestamp: timestamp2.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge2.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set2.set,
      "tag:yaml.org,2002:timestamp": timestamp2.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge2.merge) ? schemaTags.concat(merge2.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge2.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports.coreKnownTags = coreKnownTags;
    exports.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports) {
    "use strict";
    var identity = require_identity();
    var map2 = require_map();
    var seq = require_seq();
    var string3 = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge: merge2, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge2);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map2.map });
        Object.defineProperty(this, identity.SCALAR, { value: string3.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version: version3 } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version3 = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version: version3 });
        this.setSchema(version3, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node2, name) {
        if (!node2.anchor) {
          const prev = anchors.anchorNames(this);
          node2.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node2.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node2 = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node2))
          node2.flow = true;
        setAnchors();
        return node2;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        if (Collection.isEmptyPath(path)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        if (Collection.isEmptyPath(path))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        if (Collection.isEmptyPath(path))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        if (Collection.isEmptyPath(path)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version3, options = {}) {
        if (typeof version3 === "number")
          version3 = String(version3);
        let opt;
        switch (version3) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version3;
            else
              this.directives = new directives.Directives({ version: version3 });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version3);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json: json2, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json2,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message3) {
        super();
        this.name = name;
        this.code = code;
        this.message = message3;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message3) {
        super("YAMLParseError", pos, code, message3);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message3) {
        super("YAMLWarning", pos, code, message3);
      }
    };
    var prettifyError = (src, lc) => (error2) => {
      if (error2.pos[0] === -1)
        return;
      error2.linePos = error2.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error2.linePos[0];
      error2.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error2.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error2.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports.YAMLError = YAMLError;
    exports.YAMLParseError = YAMLParseError;
    exports.YAMLWarning = YAMLWarning;
    exports.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports) {
    "use strict";
    function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor2 = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor2 || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor2)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor2 = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor2 || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens[tokens.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor: anchor2,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map2 = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map2.comment)
                map2.comment += "\n" + keyProps.comment;
              else
                map2.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map2.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map2.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map2.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map2.range = [bm.offset, offset, commentEnd ?? offset];
      return map2;
    }
    exports.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node2 = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node2.range[2];
        seq.items.push(node2);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep = "";
        for (const token of end) {
          const { source: source2, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source2.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep + cb;
              sep = "";
              break;
            }
            case "newline":
              if (comment)
                sep += source2;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source2.length;
        }
      }
      return { comment, offset };
    }
    exports.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx.options.strict) {
              if (sep)
                for (const st of sep) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map2 = coll;
            if (utilMapIncludes.mapIncludes(ctx, map2.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map2.items.push(pair);
          } else {
            const map2 = new YAMLMap.YAMLMap(ctx.schema);
            map2.flow = true;
            map2.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map2.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map2);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor: anchor2, newlineAfterProp: nl } = props;
        const lastProp = anchor2 && tagToken ? anchor2.offset > tagToken.offset ? anchor2 : tagToken : anchor2 ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message3 = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message3);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node2 = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node2.range = coll.range;
      node2.tag = tagName;
      if (tag?.format)
        node2.format = tag.format;
      return node2;
    }
    exports.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message3 = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message3);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message3 = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message3);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message3 = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message3);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep === " ")
            sep = "\n";
          else if (!prevMoreIndented && sep === "\n")
            sep = "\n\n";
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep === "\n")
            value += "\n";
          else
            sep = "\n";
        } else {
          value += sep + content;
          sep = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source: source2 } = props[0];
      const mode = source2[0];
      let indent = 0;
      let chomp = "";
      let error2 = -1;
      for (let i = 1; i < source2.length; ++i) {
        const ch = source2[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error2 === -1)
            error2 = offset + i;
        }
      }
      if (error2 !== -1)
        onError(error2, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source2}`);
      let hasSpace = false;
      let comment = "";
      let length = source2.length;
      for (let i = 1; i < props.length; ++i) {
        const token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message3 = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message3);
            }
            length += token.source.length;
            comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message3 = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message3);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source2) {
      const split = source2.split(/\n( *)/);
      const first2 = split[0];
      const m = first2.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first2.slice(m[1].length)] : ["", first2];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source: source2, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source2, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source2, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source2, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source2.length, offset + source2.length]
          };
      }
      const valueEnd = offset + source2.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source2, onError) {
      let badChar = "";
      switch (source2[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source2[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source2[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source2);
    }
    function singleQuotedValue(source2, onError) {
      if (source2[source2.length - 1] !== "'" || source2.length === 1)
        onError(source2.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source2.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source2) {
      const line = /(.*?)\r?\n/sy;
      let match = line.exec(source2);
      if (!match)
        return source2;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, "");
      let sep = " ";
      let pos = line.lastIndex;
      while (match = line.exec(source2)) {
        const lm = match[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep === "\n")
            res += sep;
          else
            sep = "\n";
        } else {
          res += sep + lm;
          sep = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source2);
      return res + sep + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source2, onError) {
      let res = "";
      for (let i = 1; i < source2.length - 1; ++i) {
        const ch = source2[i];
        if (ch === "\r" && source2[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source2, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source2[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source2[i + 1];
            while (next === " " || next === "	")
              next = source2[++i + 1];
          } else if (next === "\r" && source2[i + 1] === "\n") {
            next = source2[++i + 1];
            while (next === " " || next === "	")
              next = source2[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source2, i + 1, length, onError);
            i += length;
          } else {
            const raw = source2.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source2[i + 1];
          while (next === " " || next === "	")
            next = source2[++i + 1];
          if (next !== "\n" && !(next === "\r" && source2[i + 2] === "\n"))
            res += i > wsStart ? source2.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source2[source2.length - 1] !== '"' || source2.length === 1)
        onError(source2.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source2, offset) {
      let fold = "";
      let ch = source2[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source2[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source2[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source2, offset, length, onError) {
      const cc = source2.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source2.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error2) {
        const msg = error2 instanceof Error ? error2.message : String(error2);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment)
        scalar.comment = comment;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment, anchor: anchor2, tag } = props;
      let node2;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node2 = composeAlias(ctx, token, onError);
          if (anchor2 || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node2 = composeScalar.composeScalar(ctx, token, tag, onError);
          if (anchor2)
            node2.anchor = anchor2.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node2 = composeCollection.composeCollection(CN, ctx, token, props, onError);
            if (anchor2)
              node2.anchor = anchor2.source.substring(1);
          } catch (error2) {
            const message3 = error2 instanceof Error ? error2.message : String(error2);
            onError(token, "RESOURCE_EXHAUSTION", message3);
          }
          break;
        default: {
          const message3 = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message3);
          isSrcToken = false;
        }
      }
      node2 ?? (node2 = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
      if (anchor2 && node2.anchor === "")
        onError(anchor2, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node2) || typeof node2.value !== "string" || node2.tag && node2.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node2.spaceBefore = true;
      if (comment) {
        if (token.type === "scalar" && token.source === "")
          node2.comment = comment;
        else
          node2.commentBefore = comment;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node2.srcToken = token;
      return node2;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor: anchor2, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node2 = composeScalar.composeScalar(ctx, token, tag, onError);
      if (anchor2) {
        node2.anchor = anchor2.source.substring(1);
        if (node2.anchor === "")
          onError(anchor2, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node2.spaceBefore = true;
      if (comment) {
        node2.comment = comment;
        node2.range[2] = end;
      }
      return node2;
    }
    function composeAlias({ options }, { offset, source: source2, end }, onError) {
      const alias = new Alias.Alias(source2.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source2.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source2.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports.composeEmptyNode = composeEmptyNode;
    exports.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source: source2 } = src;
      return [offset, offset + (typeof source2 === "string" ? source2.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source2 = prelude[i];
        switch (source2[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source2.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source2, code, message3, warning) => {
          const pos = getErrorPos(source2);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message3));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message3));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = false, endOffset = -1) {
        for (const token of tokens)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message3, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message3, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error2 = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error2);
            else
              this.doc.errors.push(error2);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code, message3) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message3);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message3);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source2 = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source2[0]) {
        case "|":
        case ">": {
          const he = source2.indexOf("\n");
          const head = source2.substring(0, he);
          const body = source2.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source: source2, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source: source2, end };
        default:
          return { type: "scalar", offset, indent, source: source2, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source2 = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source2[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source2);
          break;
        case '"':
          setFlowScalarValue(token, source2, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source2, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source2, "scalar");
      }
    }
    function setBlockScalarValue(token, source2) {
      const he = source2.indexOf("\n");
      const head = source2.substring(0, he);
      const body = source2.substring(he + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source2, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source2;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source2.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source: source2, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source2.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source: source2, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source: source2, end });
        }
      }
    }
    exports.createScalarToken = createScalarToken;
    exports.resolveAsScalar = resolveAsScalar;
    exports.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item2 of token.items)
            res += stringifyItem(item2);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item2 of token.items)
            res += stringifyItem(item2);
          for (const st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep)
        for (const st of sep)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path) => {
      let item2 = cst;
      for (const [field, index] of path) {
        const tok = item2?.[field];
        if (tok && "items" in tok) {
          item2 = tok.items[index];
        } else
          return void 0;
      }
      return item2;
    };
    visit.parentCollection = (cst, path) => {
      const parent = visit.itemAtPath(cst, path.slice(0, -1));
      const field = path[path.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item2, visitor) {
      let ctrl = visitor(item2, path);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token = item2[field];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item2, path);
        }
      }
      return typeof ctrl === "function" ? ctrl(item2, path) : ctrl;
    }
    exports.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source2) {
      switch (source2) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source2[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports.createScalarToken = cstScalar.createScalarToken;
    exports.resolveAsScalar = cstScalar.resolveAsScalar;
    exports.setScalarValue = cstScalar.setScalarValue;
    exports.stringify = cstStringify.stringify;
    exports.visit = cstVisit.visit;
    exports.BOM = BOM;
    exports.DOCUMENT = DOCUMENT;
    exports.FLOW_END = FLOW_END;
    exports.SCALAR = SCALAR;
    exports.isCollection = isCollection;
    exports.isScalar = isScalar;
    exports.prettyToken = prettyToken;
    exports.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source2, incomplete = false) {
        if (source2) {
          if (typeof source2 !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source2 : source2;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i;
        }
        return n;
      }
      *pushUntil(test) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports.LineCounter = LineCounter;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list2, type) {
      for (let i = 0; i < list2.length; ++i)
        if (list2[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list2) {
      for (let i = 0; i < list2.length; ++i) {
        switch (list2[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source2) {
      if (source2.length < 1e5)
        Array.prototype.push.apply(target, source2);
      else
        for (let i = 0; i < source2.length; ++i)
          target.push(source2[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source2, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source2, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source2) {
        this.source = source2;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source2));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source2.length;
          return;
        }
        const type = cst.tokenType(source2);
        if (!type) {
          const message3 = `Not a YAML token: ${source2}`;
          yield* this.pop({ type: "error", offset: this.offset, message: message3, source: source2 });
          this.offset += source2.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source2.length);
              break;
            case "space":
              if (this.atNewLine && source2[0] === " ")
                this.indent += source2.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source2.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source2.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top2 = this.peek(1);
        if (this.type === "doc-end" && top2?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top2)
          return yield* this.stream();
        switch (top2.type) {
          case "document":
            return yield* this.document(top2);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top2);
          case "block-scalar":
            return yield* this.blockScalar(top2);
          case "block-map":
            return yield* this.blockMap(top2);
          case "block-seq":
            return yield* this.blockSequence(top2);
          case "flow-collection":
            return yield* this.flowCollection(top2);
          case "doc-end":
            return yield* this.documentEnd(top2);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error2) {
        const token = error2 ?? this.stack.pop();
        if (!token) {
          const message3 = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message: message3 };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top2 = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top2 ? top2.indent : 0;
          } else if (token.type === "flow-collection" && top2.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top2.type) {
            case "document":
              top2.value = token;
              break;
            case "block-scalar":
              top2.props.push(token);
              break;
            case "block-map": {
              const it = top2.items[top2.items.length - 1];
              if (it.value) {
                top2.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token;
              } else {
                Object.assign(it, { key: token, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top2.items[top2.items.length - 1];
              if (it.value)
                top2.items.push({ start: [], value: token });
              else
                it.value = token;
              break;
            }
            case "flow-collection": {
              const it = top2.items[top2.items.length - 1];
              if (!it || it.value)
                top2.items.push({ start: [], key: token, sep: [] });
              else if (it.sep)
                it.value = token;
              else
                Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top2.type === "document" || top2.type === "block-map" || top2.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
              if (top2.type === "document")
                top2.end = last.start;
              else
                top2.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep;
          if (scalar.end) {
            sep = scalar.end;
            sep.push(this.sourceToken);
            delete scalar.end;
          } else
            sep = [this.sourceToken];
          const map2 = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map2;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map2) {
        const it = map2.items[map2.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map2.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map2.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map2.indent)) {
                const prev = map2.items[map2.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map2.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map2.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map2.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              const st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map2.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map2.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map2.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map2.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep = it.sep;
                  sep.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map2.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map2.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map2);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map2.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top2;
          do {
            yield* this.pop();
            top2 = this.peek(1);
          } while (top2?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it.sep)
                this.stack.push(fs);
              else
                Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep = fc.end.splice(1, fc.end.length);
            sep.push(this.sourceToken);
            const map2 = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map2;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports.Parser = Parser;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source2, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source2)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source2, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source2, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source2, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source2), true, source2.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source2, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source2, lineCounter2));
      }
      return doc;
    }
    function parse4(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports.parse = parse4;
    exports.parseAllDocuments = parseAllDocuments;
    exports.parseDocument = parseDocument;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports.Composer = composer.Composer;
    exports.Document = Document.Document;
    exports.Schema = Schema.Schema;
    exports.YAMLError = errors.YAMLError;
    exports.YAMLParseError = errors.YAMLParseError;
    exports.YAMLWarning = errors.YAMLWarning;
    exports.Alias = Alias.Alias;
    exports.isAlias = identity.isAlias;
    exports.isCollection = identity.isCollection;
    exports.isDocument = identity.isDocument;
    exports.isMap = identity.isMap;
    exports.isNode = identity.isNode;
    exports.isPair = identity.isPair;
    exports.isScalar = identity.isScalar;
    exports.isSeq = identity.isSeq;
    exports.Pair = Pair.Pair;
    exports.Scalar = Scalar.Scalar;
    exports.YAMLMap = YAMLMap.YAMLMap;
    exports.YAMLSeq = YAMLSeq.YAMLSeq;
    exports.CST = cst;
    exports.Lexer = lexer.Lexer;
    exports.LineCounter = lineCounter.LineCounter;
    exports.Parser = parser.Parser;
    exports.parse = publicApi.parse;
    exports.parseAllDocuments = publicApi.parseAllDocuments;
    exports.parseDocument = publicApi.parseDocument;
    exports.stringify = publicApi.stringify;
    exports.visit = visit.visit;
    exports.visitAsync = visit.visitAsync;
  }
});

// src/index.ts
import { Plugin } from "@opencode/plugin";

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-UE6UUMRP.js
import { randomBytes } from "node:crypto";
var SUBJECT_KINDS = ["tenant", "acct", "org", "host", "agent", "session", "turn", "call", "routine", "device"];
var PSEUDONYM_KINDS = ["tenant", "acct", "org", "host", "agent", "session", "turn", "call", "routine", "device", "ip", "ref"];
var TRACEPARENT = /^([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;
var ZERO_TRACE = /^0{32}$/;
var ZERO_SPAN = /^0{16}$/;
var TRACESTATE_TEXT = /^[\x21-\x7e](?:[\x20-\x7e]{0,510}[\x21-\x7e])?$/;
function nonZeroHex(bytes) {
  for (; ; ) {
    const hex3 = randomBytes(bytes).toString("hex");
    if (!/^0+$/.test(hex3)) return hex3;
  }
}
function isTraceparent(value) {
  if (typeof value !== "string") return false;
  const match = TRACEPARENT.exec(value);
  if (match === null) return false;
  const [, version3, traceId, spanId] = match;
  return version3 !== "ff" && !ZERO_TRACE.test(traceId) && !ZERO_SPAN.test(spanId);
}
function isTracestate(value) {
  return typeof value === "string" && TRACESTATE_TEXT.test(value);
}
function parseTraceparent(value) {
  if (!isTraceparent(value)) throw new TypeError(`telemetry: "${value}" is not a W3C traceparent`);
  const [, , traceId = "", spanId = "", flags = "00"] = TRACEPARENT.exec(value) ?? [];
  return { traceparent: value, traceId, spanId, flags: Number.parseInt(flags, 16) };
}
function formatTraceparent(traceId, spanId, flags) {
  const flag = (flags & 255).toString(16).padStart(2, "0");
  const value = `00-${traceId}-${spanId}-${flag}`;
  if (!isTraceparent(value)) throw new TypeError("telemetry: traceId, spanId or flags are not valid");
  return value;
}
function startTraceparent() {
  return `00-${nonZeroHex(16)}-${nonZeroHex(8)}-01`;
}
function continueTraceparent(parent) {
  const parsed = parseTraceparent(parent);
  return formatTraceparent(parsed.traceId, nonZeroHex(8), parsed.flags);
}
function traceHeaders(trace) {
  if (!isTraceparent(trace.traceparent)) return {};
  return {
    traceparent: trace.traceparent,
    ...isTracestate(trace.tracestate) ? { tracestate: trace.tracestate } : {}
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-QCRHH557.js
var __defProp2 = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp2(target, name, { get: all[name], enumerable: true });
};

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-LOQLGI5M.js
var schemas_exports2 = {};
__export(schemas_exports2, {
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBase64: () => ZodBase64,
  ZodBase64URL: () => ZodBase64URL,
  ZodBigInt: () => ZodBigInt,
  ZodBigIntFormat: () => ZodBigIntFormat,
  ZodBoolean: () => ZodBoolean,
  ZodCIDRv4: () => ZodCIDRv4,
  ZodCIDRv6: () => ZodCIDRv6,
  ZodCUID: () => ZodCUID,
  ZodCUID2: () => ZodCUID2,
  ZodCatch: () => ZodCatch,
  ZodCodec: () => ZodCodec,
  ZodCreditCard: () => ZodCreditCard,
  ZodCustom: () => ZodCustom,
  ZodCustomStringFormat: () => ZodCustomStringFormat,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodE164: () => ZodE164,
  ZodEmail: () => ZodEmail,
  ZodEmoji: () => ZodEmoji,
  ZodEnum: () => ZodEnum,
  ZodExactOptional: () => ZodExactOptional,
  ZodFile: () => ZodFile,
  ZodFunction: () => ZodFunction,
  ZodGUID: () => ZodGUID,
  ZodIBAN: () => ZodIBAN,
  ZodIPv4: () => ZodIPv4,
  ZodIPv6: () => ZodIPv6,
  ZodISODate: () => ZodISODate,
  ZodISODateTime: () => ZodISODateTime,
  ZodISODuration: () => ZodISODuration,
  ZodISOTime: () => ZodISOTime,
  ZodInstanceOf: () => ZodInstanceOf,
  ZodIntersection: () => ZodIntersection,
  ZodJWT: () => ZodJWT,
  ZodKSUID: () => ZodKSUID,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMAC: () => ZodMAC,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNanoID: () => ZodNanoID,
  ZodNever: () => ZodNever,
  ZodNonOptional: () => ZodNonOptional,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodNumberFormat: () => ZodNumberFormat,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodPipe: () => ZodPipe,
  ZodPrefault: () => ZodPrefault,
  ZodPreprocess: () => ZodPreprocess,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodStringFormat: () => ZodStringFormat,
  ZodSuccess: () => ZodSuccess,
  ZodSymbol: () => ZodSymbol,
  ZodTemplateLiteral: () => ZodTemplateLiteral,
  ZodTransform: () => ZodTransform,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodULID: () => ZodULID,
  ZodURL: () => ZodURL,
  ZodUUID: () => ZodUUID,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  ZodXID: () => ZodXID,
  ZodXor: () => ZodXor,
  _ZodString: () => _ZodString,
  _default: () => _default,
  _function: () => _function,
  any: () => any,
  array: () => array,
  base64: () => base642,
  base64url: () => base64url2,
  bigint: () => bigint2,
  boolean: () => boolean2,
  catch: () => _catch,
  check: () => check,
  cidrv4: () => cidrv42,
  cidrv6: () => cidrv62,
  codec: () => codec,
  creditCard: () => creditCard2,
  cuid: () => cuid3,
  cuid2: () => cuid22,
  currencyCode: () => currencyCode2,
  custom: () => custom,
  date: () => date2,
  describe: () => describe2,
  discriminatedUnion: () => discriminatedUnion,
  e164: () => e1642,
  email: () => email2,
  emoji: () => emoji2,
  enum: () => _enum,
  exactOptional: () => exactOptional,
  file: () => file,
  float32: () => float32,
  float64: () => float64,
  function: () => _function,
  guid: () => guid2,
  hash: () => hash,
  hex: () => hex2,
  hostname: () => hostname2,
  httpUrl: () => httpUrl,
  iban: () => iban2,
  instanceof: () => _instanceof,
  int: () => int,
  int32: () => int32,
  int64: () => int64,
  intersection: () => intersection,
  invertCodec: () => invertCodec,
  ipv4: () => ipv42,
  ipv6: () => ipv62,
  json: () => json,
  jwt: () => jwt,
  keyof: () => keyof,
  ksuid: () => ksuid2,
  lazy: () => lazy,
  literal: () => literal,
  looseObject: () => looseObject,
  looseRecord: () => looseRecord,
  mac: () => mac2,
  map: () => map,
  meta: () => meta2,
  nan: () => nan,
  nanoid: () => nanoid2,
  nativeEnum: () => nativeEnum,
  never: () => never,
  nonoptional: () => nonoptional,
  null: () => _null3,
  nullable: () => nullable,
  nullish: () => nullish2,
  number: () => number2,
  object: () => object,
  optional: () => optional,
  partialRecord: () => partialRecord,
  pipe: () => pipe,
  prefault: () => prefault,
  preprocess: () => preprocess,
  promise: () => promise,
  readonly: () => readonly,
  record: () => record,
  refine: () => refine,
  set: () => set,
  strictObject: () => strictObject,
  string: () => string2,
  stringFormat: () => stringFormat,
  stringbool: () => stringbool,
  success: () => success,
  superRefine: () => superRefine,
  symbol: () => symbol,
  templateLiteral: () => templateLiteral,
  transform: () => transform,
  tuple: () => tuple,
  uint32: () => uint32,
  uint64: () => uint64,
  ulid: () => ulid2,
  undefined: () => _undefined3,
  union: () => union,
  unknown: () => unknown,
  url: () => url,
  uuid: () => uuid2,
  uuidv4: () => uuidv4,
  uuidv6: () => uuidv6,
  uuidv7: () => uuidv7,
  void: () => _void2,
  xid: () => xid2,
  xor: () => xor
});
var util_exports = {};
__export(util_exports, {
  BIGINT_FORMAT_RANGES: () => BIGINT_FORMAT_RANGES,
  CONSTANT_CATCH: () => CONSTANT_CATCH,
  Class: () => Class,
  NUMBER_FORMAT_RANGES: () => NUMBER_FORMAT_RANGES,
  aborted: () => aborted,
  allowsEval: () => allowsEval,
  assert: () => assert,
  assertEqual: () => assertEqual,
  assertIs: () => assertIs,
  assertNever: () => assertNever,
  assertNotEqual: () => assertNotEqual,
  assignProp: () => assignProp,
  attachSchema: () => attachSchema,
  base64ToUint8Array: () => base64ToUint8Array,
  base64urlToUint8Array: () => base64urlToUint8Array,
  cached: () => cached,
  captureStackTrace: () => captureStackTrace,
  cleanEnum: () => cleanEnum,
  cleanRegex: () => cleanRegex,
  clone: () => clone,
  cloneDef: () => cloneDef,
  codePointLength: () => codePointLength,
  constantCatch: () => constantCatch,
  createTransparentProxy: () => createTransparentProxy,
  defineLazy: () => defineLazy,
  defineLazyInternal: () => defineLazyInternal,
  derived: () => derived,
  esc: () => esc,
  escapeRegex: () => escapeRegex,
  explicitlyAborted: () => explicitlyAborted,
  extend: () => extend,
  finalizeIssue: () => finalizeIssue,
  floatSafeRemainder: () => floatSafeRemainder,
  getElementAtPath: () => getElementAtPath,
  getEnumValues: () => getEnumValues,
  getLengthableOrigin: () => getLengthableOrigin,
  getParsedType: () => getParsedType,
  getSizableOrigin: () => getSizableOrigin,
  hexToUint8Array: () => hexToUint8Array,
  hide: () => hide,
  installLazyProp: () => installLazyProp,
  isObject: () => isObject,
  isPlainObject: () => isPlainObject,
  issue: () => issue,
  joinValues: () => joinValues,
  jsonStringifyReplacer: () => jsonStringifyReplacer,
  members: () => members,
  merge: () => merge,
  mergeDefs: () => mergeDefs,
  normalizeParams: () => normalizeParams,
  nullish: () => nullish,
  numKeys: () => numKeys,
  objectClone: () => objectClone,
  omit: () => omit,
  optionalKeys: () => optionalKeys,
  own: () => own,
  parsedType: () => parsedType,
  partial: () => partial,
  pick: () => pick,
  prefixIssues: () => prefixIssues,
  primitiveTypes: () => primitiveTypes,
  promiseAllObject: () => promiseAllObject,
  propertyKeyTypes: () => propertyKeyTypes,
  randomString: () => randomString,
  rawShape: () => rawShape,
  required: () => required,
  safeExtend: () => safeExtend,
  shallowClone: () => shallowClone,
  sizeCaps: () => sizeCaps,
  slugify: () => slugify,
  stringifyPrimitive: () => stringifyPrimitive,
  toZod: () => toZod,
  uint8ArrayToBase64: () => uint8ArrayToBase64,
  uint8ArrayToBase64url: () => uint8ArrayToBase64url,
  uint8ArrayToHex: () => uint8ArrayToHex,
  unwrapMessage: () => unwrapMessage
});
function assertEqual(val) {
  return val;
}
function assertNotEqual(val) {
  return val;
}
function toZod() {
  return (schema) => schema;
}
function assertIs(_arg) {
}
function assertNever(_x) {
  throw new Error("Unexpected value in exhaustive check");
}
function assert(_) {
}
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array2, separator = "|") {
  return array2.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
var Cached = class {
  constructor(getter) {
    this._getter = getter;
    this._value = void 0;
  }
  get value() {
    const getter = this._getter;
    if (getter !== void 0) {
      this._value = getter();
      this._getter = void 0;
    }
    return this._value;
  }
};
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === void 0;
}
function cleanRegex(source2) {
  const start = source2.startsWith("^") ? 1 : 0;
  const end = source2.endsWith("$") ? source2.length - 1 : source2.length;
  return source2.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object2, key, getter) {
  let value = void 0;
  Object.defineProperty(object2, key, {
    get() {
      if (value === EVALUATING) {
        return void 0;
      }
      if (value === void 0) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object2, key, {
        value: v
        // configurable: true,
      });
    },
    configurable: true
  });
}
function objectClone(obj) {
  return Object.create(Object.getPrototypeOf(obj), Object.getOwnPropertyDescriptors(obj));
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source2, keys, wrap) {
  const raw = sourceShape(source2);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source2._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source2) {
  for (const key of Reflect.ownKeys(source2)) {
    const desc = Object.getOwnPropertyDescriptor(source2, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source2[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function cloneDef(schema) {
  return mergeDefs(schema._zod.def);
}
function getElementAtPath(obj, path) {
  if (!path)
    return obj;
  return path.reduce((acc, key) => acc?.[key], obj);
}
function promiseAllObject(promisesObj) {
  const keys = Object.keys(promisesObj);
  const promises = keys.map((key) => promisesObj[key]);
  return Promise.all(promises).then((results) => {
    const resolvedObj = {};
    for (let i = 0; i < keys.length; i++) {
      resolvedObj[keys[i]] = results[i];
    }
    return resolvedObj;
  });
}
function randomString(length = 10) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let str = "";
  for (let i = 0; i < length; i++) {
    str += chars[Math.floor(Math.random() * chars.length)];
  }
  return str;
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {
};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === void 0)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
function numKeys(data) {
  let keyCount = 0;
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      keyCount++;
    }
  }
  return keyCount;
}
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return "undefined";
    case "string":
      return "string";
    case "number":
      return Number.isNaN(data) ? "nan" : "number";
    case "boolean":
      return "boolean";
    case "function":
      return "function";
    case "bigint":
      return "bigint";
    case "symbol":
      return "symbol";
    case "object":
      if (Array.isArray(data)) {
        return "array";
      }
      if (data === null) {
        return "null";
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return "promise";
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return "map";
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return "set";
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return "date";
      }
      if (typeof File !== "undefined" && data instanceof File) {
        return "file";
      }
      return "object";
    default:
      throw new Error(`Unknown data type: ${t}`);
  }
};
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
var primitiveTypes = /* @__PURE__ */ new Set([
  "string",
  "number",
  "bigint",
  "boolean",
  "symbol",
  "undefined"
]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== void 0) {
    if (params?.error !== void 0)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function createTransparentProxy(getter) {
  let target;
  return new Proxy({}, {
    get(_, prop, receiver) {
      target ?? (target = getter());
      return Reflect.get(target, prop, receiver);
    },
    set(_, prop, value, receiver) {
      target ?? (target = getter());
      return Reflect.set(target, prop, value, receiver);
    },
    has(_, prop) {
      target ?? (target = getter());
      return Reflect.has(target, prop);
    },
    deleteProperty(_, prop) {
      target ?? (target = getter());
      return Reflect.deleteProperty(target, prop);
    },
    ownKeys(_) {
      target ?? (target = getter());
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(_, prop) {
      target ?? (target = getter());
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
    defineProperty(_, prop, descriptor) {
      target ?? (target = getter());
      return Reflect.defineProperty(target, prop, descriptor);
    }
  });
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-34028234663852886e22, 34028234663852886e22],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class2, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class2 && ((value, key) => selected && !selected.has(key) ? value : new Class2({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class2, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => (
    // overwrite with non-optional
    selected && !selected.has(key) ? value : new Class2({ type: "nonoptional", innerType: value })
  ));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a3;
    (_a3 = iss).path ?? (_a3.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message3) {
  return typeof message3 === "string" ? message3 : message3?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a3;
  for (let i = start; i < issues.length; i++) {
    (_a3 = issues[i]).schema ?? (_a3.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config2) {
  var _a3;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a3 = iss).schema ?? (_a3.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
  const message3 = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config2.customError?.(iss)) ?? unwrapMessage(config2.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message3;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
function getSizableOrigin(input) {
  if (input instanceof Set)
    return "set";
  if (input instanceof Map)
    return "map";
  if (input instanceof File)
    return "file";
  return "unknown";
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0; i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function cleanEnum(obj) {
  return Object.entries(obj).filter(([k, _]) => {
    return Number.isNaN(Number.parseInt(k, 10));
  }).map((el) => el[1]);
}
function base64ToUint8Array(base643) {
  const binaryString = atob(base643);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}
function uint8ArrayToBase64(bytes) {
  let binaryString = "";
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  return btoa(binaryString);
}
function base64urlToUint8Array(base64url3) {
  const base643 = base64url3.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - base643.length % 4) % 4);
  return base64ToUint8Array(base643 + padding);
}
function uint8ArrayToBase64url(bytes) {
  return uint8ArrayToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
function hexToUint8Array(hex3) {
  const cleanHex = hex3.replace(/^0x/, "");
  if (cleanHex.length % 2 !== 0) {
    throw new Error("Invalid hex string length");
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = Number.parseInt(cleanHex.slice(i, i + 2), 16);
  }
  return bytes;
}
function uint8ArrayToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
var Class = class {
  constructor(..._args) {
  }
};
function members(proto, table2) {
  for (const key in table2) {
    const desc = Object.getOwnPropertyDescriptor(table2, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
// @__NO_SIDE_EFFECTS__
function derived(computes, table2) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table2, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table2;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return void 0;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = void 0;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: void 0 };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}
var _a;
var _zodDesc = { value: void 0, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition();
      }
      try {
        return new Definition();
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition();
}
// @__NO_SIDE_EFFECTS__
function $constructor(name, initializer3, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = /* @__PURE__ */ new Set();
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = void 0;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer3(inst, def);
    if (initialized) {
      const own2 = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own2;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own2;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto2 = _.prototype;
    for (const k in proto2) {
      if (!Object.prototype.hasOwnProperty.call(proto2, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto2[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;
  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = void 0;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $ZodAsyncError = class extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
};
var $ZodEncodeError = class extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
};
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: void 0, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = void 0;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = /* @__PURE__ */ $constructor("$ZodError", initializer);
var $ZodRealError = /* @__PURE__ */ $constructor("$ZodError", initializer, void 0, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error2.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error3, path = []) => {
    for (const issue2 of error3.issues) {
      if (issue2.code === "invalid_union" && issue2.errors.length) {
        issue2.errors.map((issues) => processError({ issues }, [...path, ...issue2.path]));
      } else if (issue2.code === "invalid_key") {
        processError({ issues: issue2.issues }, [...path, ...issue2.path]);
      } else if (issue2.code === "invalid_element") {
        processError({ issues: issue2.issues }, [...path, ...issue2.path]);
      } else {
        const fullpath = [...path, ...issue2.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue2));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue2));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node2 = curr[el];
            if (terminal) {
              node2._errors.push(mapper(issue2));
            }
            curr = node2;
            i++;
          }
        }
      }
    }
  };
  processError(error2);
  return fieldErrors;
}
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError();
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var parse = /* @__PURE__ */ _parse($ZodRealError);
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var parseAsync = /* @__PURE__ */ _parseAsync($ZodRealError);
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error2;
  return {
    success: false,
    get error() {
      if (!error2) {
        error2 = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = void 0;
        ctx = void 0;
      }
      return error2;
    },
    set error(e) {
      error2 = e;
      issues = void 0;
      ctx = void 0;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = ((schema, value, _ctx) => {
  const validator2 = schema._zod.bag.validator;
  if (validator2 !== void 0) {
    if (validator2(value) !== COMPILE_INVALID)
      return true;
    if (validator2.definite === true && _ctx === void 0)
      return false;
  }
  return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse32 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse32(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse32 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse32(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync3 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync3(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync3 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync3(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
var regexes_exports = {};
__export(regexes_exports, {
  anyString: () => anyString,
  base64: () => base64,
  base64url: () => base64url,
  bigint: () => bigint,
  boolean: () => boolean,
  browserEmail: () => browserEmail,
  cidrv4: () => cidrv4,
  cidrv6: () => cidrv6,
  creditCard: () => creditCard,
  cuid: () => cuid,
  cuid2: () => cuid2,
  currencyCode: () => currencyCode,
  date: () => date,
  datetime: () => datetime,
  domain: () => domain,
  duration: () => duration,
  e164: () => e164,
  email: () => email,
  emoji: () => emoji,
  extendedDuration: () => extendedDuration,
  guid: () => guid,
  hex: () => hex,
  hostname: () => hostname,
  html5Email: () => html5Email,
  httpProtocol: () => httpProtocol,
  iban: () => iban,
  idnEmail: () => idnEmail,
  integer: () => integer,
  ipv4: () => ipv4,
  ipv6: () => ipv6,
  ksuid: () => ksuid,
  lowercase: () => lowercase,
  mac: () => mac,
  md5_base64: () => md5_base64,
  md5_base64url: () => md5_base64url,
  md5_hex: () => md5_hex,
  nanoid: () => nanoid,
  nanoidOfLength: () => nanoidOfLength,
  null: () => _null,
  number: () => number,
  rfc5322Email: () => rfc5322Email,
  sha1_base64: () => sha1_base64,
  sha1_base64url: () => sha1_base64url,
  sha1_hex: () => sha1_hex,
  sha256_base64: () => sha256_base64,
  sha256_base64url: () => sha256_base64url,
  sha256_hex: () => sha256_hex,
  sha384_base64: () => sha384_base64,
  sha384_base64url: () => sha384_base64url,
  sha384_hex: () => sha384_hex,
  sha512_base64: () => sha512_base64,
  sha512_base64url: () => sha512_base64url,
  sha512_hex: () => sha512_hex,
  string: () => string,
  time: () => time,
  ulid: () => ulid,
  undefined: () => _undefined,
  unicodeEmail: () => unicodeEmail,
  uppercase: () => uppercase,
  uuid: () => uuid,
  uuid4: () => uuid4,
  uuid6: () => uuid6,
  uuid7: () => uuid7,
  xid: () => xid
});
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var extendedDuration = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version22) => {
  if (!version22)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version22}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var uuid4 = /* @__PURE__ */ uuid(4);
var uuid6 = /* @__PURE__ */ uuid(6);
var uuid7 = /* @__PURE__ */ uuid(7);
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var html5Email = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
var rfc5322Email = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
var unicodeEmail = /^[^\s@"]{1,64}@[^\s@]{1,255}$/u;
var idnEmail = unicodeEmail;
var browserEmail = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var mac = (delimiter) => {
  const escapedDelim = escapeRegex(delimiter ?? ":");
  return new RegExp(`^(?:[0-9A-F]{2}${escapedDelim}){5}[0-9A-F]{2}$|^(?:[0-9a-f]{2}${escapedDelim}){5}[0-9a-f]{2}$`);
};
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var hostname = /^(?=.{1,253}\.?$)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[-0-9a-zA-Z]{0,61}[0-9a-zA-Z])?)*\.?$/;
var domain = /^(?=.{1,253}$)([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var creditCard = /^\d(?:[ -]?\d){11,18}$/;
var currencyCode = /^(?:AED|AFN|ALL|AMD|AOA|ARS|AUD|AWG|AZN|BAM|BBD|BDT|BHD|BIF|BMD|BND|BOB|BOV|BRL|BSD|BTN|BWP|BYN|BZD|CAD|CDF|CHE|CHF|CHW|CLF|CLP|CNY|COP|COU|CRC|CUP|CVE|CZK|DJF|DKK|DOP|DZD|EGP|ERN|ETB|EUR|FJD|FKP|GBP|GEL|GHS|GIP|GMD|GNF|GTQ|GYD|HKD|HNL|HTG|HUF|IDR|ILS|INR|IQD|IRR|ISK|JMD|JOD|JPY|KES|KGS|KHR|KMF|KPW|KRW|KWD|KYD|KZT|LAK|LBP|LKR|LRD|LSL|LYD|MAD|MDL|MGA|MKD|MMK|MNT|MOP|MRU|MUR|MVR|MWK|MXN|MXV|MYR|MZN|NAD|NGN|NIO|NOK|NPR|NZD|OMR|PAB|PEN|PGK|PHP|PKR|PLN|PYG|QAR|RON|RSD|RUB|RWF|SAR|SBD|SCR|SDG|SEK|SGD|SHP|SLE|SOS|SRD|SSP|STN|SVC|SYP|SZL|THB|TJS|TMT|TND|TOP|TRY|TTD|TWD|TZS|UAH|UGX|USD|USN|UYI|UYU|UYW|UZS|VED|VES|VND|VUV|WST|XAD|XAF|XAG|XAU|XBA|XBB|XBC|XBD|XCD|XCG|XDR|XOF|XPD|XPF|XPT|XSU|XTS|XUA|XXX|YER|ZAR|ZMW|ZWG)$/;
var iban = /^[A-Z]{2}(?!00|01|99)\d{2}[A-Z0-9]{11,30}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source2) {
  return new RegExp(`^${source2}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var string = (params) => {
  const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
  return new RegExp(`^${regex}$`);
};
var bigint = /^-?\d+n?$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var _undefined = /^undefined$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;
var hex = /^[0-9a-fA-F]*$/;
function fixedBase64(bodyLength, padding) {
  return new RegExp(`^[A-Za-z0-9+/]{${bodyLength}}${padding}$`);
}
function fixedBase64url(length) {
  return new RegExp(`^[A-Za-z0-9_-]{${length}}$`);
}
var md5_hex = /^[0-9a-fA-F]{32}$/;
var md5_base64 = /* @__PURE__ */ fixedBase64(22, "==");
var md5_base64url = /* @__PURE__ */ fixedBase64url(22);
var sha1_hex = /^[0-9a-fA-F]{40}$/;
var sha1_base64 = /* @__PURE__ */ fixedBase64(27, "=");
var sha1_base64url = /* @__PURE__ */ fixedBase64url(27);
var sha256_hex = /^[0-9a-fA-F]{64}$/;
var sha256_base64 = /* @__PURE__ */ fixedBase64(43, "=");
var sha256_base64url = /* @__PURE__ */ fixedBase64url(43);
var sha384_hex = /^[0-9a-fA-F]{96}$/;
var sha384_base64 = /* @__PURE__ */ fixedBase64(64, "");
var sha384_base64url = /* @__PURE__ */ fixedBase64url(64);
var sha512_hex = /^[0-9a-fA-F]{128}$/;
var sha512_base64 = /* @__PURE__ */ fixedBase64(86, "==");
var sha512_base64url = /* @__PURE__ */ fixedBase64url(86);
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a3;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a3 = inst._zod).onattach ?? (_a3.onattach = []);
});
var _whenHasSize = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.size !== void 0;
};
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? (
      // `value % 0n` throws, and nothing is a multiple of zero — the number branch already fails this way via NaN
      def.value !== BigInt(0) && payload.value % def.value === BigInt(0)
    ) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckBigIntFormat = /* @__PURE__ */ $constructor("$ZodCheckBigIntFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  const [minimum, maximum] = BIGINT_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (input < minimum) {
      payload.issues.push({
        origin: "bigint",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "bigint",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxSize = /* @__PURE__ */ $constructor("$ZodCheckMaxSize", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasSize);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const size = input.size;
    if (size <= def.maximum)
      return;
    payload.issues.push({
      origin: getSizableOrigin(input),
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinSize = /* @__PURE__ */ $constructor("$ZodCheckMinSize", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasSize);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const size = input.size;
    if (size >= def.minimum)
      return;
    payload.issues.push({
      origin: getSizableOrigin(input),
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckSizeEquals = /* @__PURE__ */ $constructor("$ZodCheckSizeEquals", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasSize);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const size = input.size;
    if (size === def.size)
      return;
    const tooBig = size > def.size;
    payload.issues.push({
      origin: getSizableOrigin(input),
      ...tooBig ? { code: "too_big", maximum: def.size } : { code: "too_small", minimum: def.size },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a3, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a3 = inst._zod).check ?? (_a3.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {
    });
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function handleCheckPropertyResult(result, payload, property) {
  if (result.issues.length) {
    payload.issues.push(...prefixIssues(property, result.issues));
  }
}
var $ZodCheckProperty = /* @__PURE__ */ $constructor("$ZodCheckProperty", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    const result = def.schema._zod.run({
      value: payload.value[def.property],
      issues: []
    }, {});
    if (result instanceof Promise) {
      return result.then((result2) => handleCheckPropertyResult(result2, payload, def.property));
    }
    handleCheckPropertyResult(result, payload, def.property);
    return;
  };
});
var $ZodCheckProperties = /* @__PURE__ */ $constructor("$ZodCheckProperties", (inst, def) => {
  $ZodCheck.init(inst, def);
  hide(inst, Symbol.iterator, function* () {
    yield inst;
  });
  let entries;
  inst._zod.check = (payload) => {
    if (payload.value == null) {
      payload.issues.push({ expected: "object", code: "invalid_type", input: payload.value, inst });
      return void 0;
    }
    entries ?? (entries = Reflect.ownKeys(def.shape).map((key) => [key, def.shape[key]]));
    const input = payload.value;
    let proms;
    for (const [key, schema] of entries) {
      const result = schema._zod.run({ value: input[key], issues: [] }, {});
      if (result instanceof Promise) {
        proms ?? (proms = []);
        proms.push(result.then((result2) => handleCheckPropertyResult(result2, payload, key)));
      } else {
        handleCheckPropertyResult(result, payload, key);
      }
    }
    if (proms)
      return Promise.all(proms).then(() => void 0);
    return void 0;
  };
});
var $ZodCheckMimeType = /* @__PURE__ */ $constructor("$ZodCheckMimeType", (inst, def) => {
  $ZodCheck.init(inst, def);
  const mimeSet = new Set(def.mime);
  inst._zod.check = (payload) => {
    if (mimeSet.has(payload.value.type))
      return;
    payload.issues.push({
      code: "invalid_value",
      values: def.mime,
      input: payload.value.type,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});
var Doc = class {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  // the compiler catches a child's throw and keeps writing into this doc, so the indent has to unwind with it
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split("\n").filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join("\n")}
};`);
    return factory(...Object.values(this.closed));
  }
};
var version = {
  major: 4,
  minor: 6,
  patch: 7
};
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a3;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks2, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks2) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError();
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError();
        return checkResult.then((checkResult2) => inst._zod.parse(checkResult2, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary2) => {
            return handleCanaryResult(canary2, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError();
        return result.then((result2) => runChecks(result2, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  // Wrappers extend this by installing a richer factory over it; reading it eagerly would defeat the laziness.
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {
      }
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_2) {
      }
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === void 0)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url2, hostname32) {
  hostname32.lastIndex = 0;
  return hostname32.test(url2.hostname);
}
function urlProtocolOk(url2, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url2.protocol.endsWith(":") ? url2.protocol.slice(0, -1) : url2.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url2 = validateURL(trimmed, def);
      if (url2 === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url2 === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url2 === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url2, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url2, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url2.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodMAC = /* @__PURE__ */ $constructor("$ZodMAC", (inst, def) => {
  def.pattern ?? (def.pattern = mac(def.delimiter));
  $ZodStringFormat.init(inst, def);
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base643 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base643.padEnd(Math.ceil(base643.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
var CC_SANITIZE = /[- ]/g;
function isLuhnAlgo(digits) {
  let length = digits.length;
  let bit = 1;
  let sum = 0;
  while (length) {
    const value = digits.charCodeAt(--length) - 48;
    bit ^= 1;
    sum += bit ? [0, 2, 4, 6, 8, 1, 3, 5, 7, 9][value] : value;
  }
  return sum % 10 === 0;
}
function isValidCreditCard(input) {
  if (!creditCard.test(input))
    return false;
  return isLuhnAlgo(input.replace(CC_SANITIZE, ""));
}
var $ZodCreditCard = /* @__PURE__ */ $constructor("$ZodCreditCard", (inst, def) => {
  def.pattern ?? (def.pattern = creditCard);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidCreditCard(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "credit_card",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function isIso7064Mod97(iban3) {
  let remainder = 0;
  const len = iban3.length;
  for (let i = 4; i < len; i++) {
    const code = iban3.charCodeAt(i);
    remainder = (code >= 65 ? remainder * 100 + (code - 55) : remainder * 10 + (code - 48)) % 97;
  }
  for (let i = 0; i < 4; i++) {
    const code = iban3.charCodeAt(i);
    remainder = (code >= 65 ? remainder * 100 + (code - 55) : remainder * 10 + (code - 48)) % 97;
  }
  return remainder === 1;
}
function isValidIBAN(input) {
  if (!iban.test(input))
    return false;
  return isIso7064Mod97(input);
}
var $ZodIBAN = /* @__PURE__ */ $constructor("$ZodIBAN", (inst, def) => {
  def.pattern ?? (def.pattern = iban);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidIBAN(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "iban",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCustomStringFormat = /* @__PURE__ */ $constructor("$ZodCustomStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (def.fn(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: def.format,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {
      }
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {
      }
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodBigInt = /* @__PURE__ */ $constructor("$ZodBigInt", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = bigint;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = BigInt(payload.value);
      } catch (_) {
      }
    if (typeof payload.value === "bigint")
      return payload;
    payload.issues.push({
      expected: "bigint",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodBigIntFormat = /* @__PURE__ */ $constructor("$ZodBigIntFormat", (inst, def) => {
  $ZodCheckBigIntFormat.init(inst, def);
  $ZodBigInt.init(inst, def);
});
var $ZodSymbol = /* @__PURE__ */ $constructor("$ZodSymbol", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (typeof input === "symbol")
      return payload;
    payload.issues.push({
      expected: "symbol",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUndefined = /* @__PURE__ */ $constructor("$ZodUndefined", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _undefined;
  inst._zod.values = /* @__PURE__ */ new Set([void 0]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (typeof input === "undefined")
      return payload;
    payload.issues.push({
      expected: "undefined",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = /* @__PURE__ */ new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodAny = /* @__PURE__ */ $constructor("$ZodAny", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodVoid = /* @__PURE__ */ $constructor("$ZodVoid", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (typeof input === "undefined")
      return payload;
    payload.issues.push({
      expected: "void",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodDate = /* @__PURE__ */ $constructor("$ZodDate", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce) {
      try {
        payload.value = new Date(payload.value);
      } catch (_err) {
      }
    }
    const input = payload.value;
    const isDate = input instanceof Date;
    const isValidDate = isDate && !Number.isNaN(input.getTime());
    if (isValidDate)
      return payload;
    payload.issues.push({
      expected: "date",
      code: "invalid_type",
      input,
      ...isDate ? { received: "Invalid Date" } : {},
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse32 = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse32(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
var mapSize = (input) => input instanceof Map ? input.size : -1;
var setSize = (input) => input instanceof Set ? input.size : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0; i < input.length; i++) {
      const item2 = input[i];
      const result = def.element._zod.run({
        value: item2,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result2) => handleArrayResult(result2, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== void 0 && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === void 0) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: void 0,
        path: [key]
      });
    }
    return;
  }
  if (result.value === void 0) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = void 0;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    // string-only: handleCatchall matches it against `for...in`, which never yields a symbol
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      // Describes the shape of the input, not the validity of the parsed value, so it never aborts. The parse still fails; the schema's own checks just get to run first, and an enclosing intersection can reconcile the key against a sibling operand.
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, /* @__PURE__ */ new Set());
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== void 0)
          propValues[key].add(void 0);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo2 = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo: memo2, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = /* @__PURE__ */ Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo2 ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== void 0;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return void 0;
  });
  const first2 = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first2) {
      return first2(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results2) => {
      return handleUnionResults(results2, payload, inst, ctx);
    });
  };
});
function handleExclusiveUnionResults(results, final, inst, ctx) {
  const matches2 = [];
  for (let i = 0; i < results.length; i++) {
    if (results[i].issues.length === 0)
      matches2.push(i);
  }
  if (matches2.length === 1) {
    final.value = results[matches2[0]].value;
    return final;
  }
  if (matches2.length === 0) {
    final.issues.push({
      code: "invalid_union",
      input: final.value,
      inst,
      errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
    });
  } else {
    final.issues.push({
      code: "invalid_union",
      input: final.value,
      inst,
      errors: [],
      inclusive: false,
      matches: matches2
    });
  }
  return final;
}
var $ZodXor = /* @__PURE__ */ $constructor("$ZodXor", (inst, def) => {
  $ZodUnion.init(inst, def);
  def.inclusive = false;
  const first2 = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first2) {
      return first2(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        results.push(result);
      }
    }
    if (!async)
      return handleExclusiveUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results2) => {
      return handleExclusiveUnionResults(results2, payload, inst, ctx);
    });
  };
});
function discriminatorMap(def) {
  const map2 = /* @__PURE__ */ new Map();
  for (const option of def.options) {
    const values = option._zod.propValues?.[def.discriminator];
    if (!values || values.size === 0)
      throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
    for (const value of values) {
      if (map2.has(value)) {
        if (value !== void 0)
          throw new Error(`Duplicate discriminator value "${String(value)}"`);
        map2.set(value, null);
      } else {
        map2.set(value, option);
      }
    }
  }
  return map2;
}
var $ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
  def.inclusive = false;
  $ZodUnion.init(inst, def);
  const _super = inst._zod.parse;
  defineLazyInternal(inst, "propValues", (zod) => {
    const propValues = {};
    let undefinedCount = 0;
    for (const option of zod.def.options) {
      const pv = option._zod.propValues;
      if (!pv || Object.keys(pv).length === 0)
        throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
      if (pv[zod.def.discriminator]?.has(void 0))
        undefinedCount++;
      for (const [k, v] of Object.entries(pv)) {
        if (!Object.prototype.hasOwnProperty.call(propValues, k)) {
          assignProp(propValues, k, /* @__PURE__ */ new Set());
        }
        for (const val of v) {
          propValues[k].add(val);
        }
      }
    }
    if (!zod.def.unionFallback && undefinedCount > 1)
      propValues[zod.def.discriminator]?.delete(void 0);
    return propValues;
  });
  def.options.forEach((option, i) => {
    const propShape = rawShape(option._zod.def);
    if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) {
      throw new Error(`Invalid discriminated union option at index "${i}"`);
    }
  });
  const disc = cached(() => discriminatorMap(def));
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isObject(input)) {
      payload.issues.push({
        code: "invalid_type",
        expected: "object",
        input,
        inst
      });
      return payload;
    }
    const value = input?.[def.discriminator];
    const opt = disc.value.get(value);
    if (opt && (value !== void 0 || ctx.direction !== "backward")) {
      return opt._zod.run(payload, ctx);
    }
    if (def.unionFallback || ctx.direction === "backward") {
      return _super(payload, ctx);
    }
    payload.issues.push({
      code: "invalid_union",
      errors: [],
      note: "No matching discriminator",
      discriminator: def.discriminator,
      options: Array.from(disc.value.keys()).filter((value2) => disc.value.get(value2) !== null),
      input,
      path: [def.discriminator],
      inst
    });
    return payload;
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left2, right2]) => {
        return handleIntersectionResults(payload, left2, right2);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = /* @__PURE__ */ new Map();
  let unrecIssue;
  const keyIssues = /* @__PURE__ */ new Map();
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodTuple = /* @__PURE__ */ $constructor("$ZodTuple", (inst, def) => {
  $ZodType.init(inst, def);
  const items = def.items;
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        input,
        inst,
        expected: "tuple",
        code: "invalid_type"
      });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, [], ctx) : [];
    const proms = [];
    const optinStart = getTupleOptStart(items, "optin");
    const optoutStart = getTupleOptStart(items, "optout");
    if (!def.rest) {
      if (input.length < optinStart) {
        payload.issues.push({
          code: "too_small",
          minimum: optinStart,
          inclusive: true,
          input,
          inst,
          origin: "array"
        });
        return payload;
      }
      if (input.length > items.length) {
        payload.issues.push({
          code: "too_big",
          maximum: items.length,
          inclusive: true,
          input,
          inst,
          origin: "array"
        });
      }
    }
    const itemResults = new Array(items.length);
    const abortEarly = def.rest ? ctx?.abortEarly : void 0;
    let itemAborted = false;
    for (let i = 0; i < items.length; i++) {
      const r = items[i]._zod.run({ value: input[i], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((rr) => {
          itemResults[i] = rr;
        }));
      } else {
        itemResults[i] = r;
        if (abortEarly && !itemAborted && r.issues.length)
          itemAborted = aborted(r);
      }
    }
    if (def.rest && !itemAborted) {
      let i = items.length - 1;
      const rest = input.slice(items.length);
      let seen = payload.issues.length;
      for (const el of rest) {
        if (abortEarly && payload.issues.length !== seen) {
          if (aborted(payload, seen))
            break;
          seen = payload.issues.length;
        }
        i++;
        const result = def.rest._zod.run({ value: el, issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((r) => handleTupleResult(r, payload, i)));
        } else {
          handleTupleResult(result, payload, i);
        }
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => handleTupleResults(itemResults, payload, items, input, optoutStart));
    }
    return handleTupleResults(itemResults, payload, items, input, optoutStart);
  };
});
function getTupleOptStart(items, key) {
  for (let i = items.length - 1; i >= 0; i--) {
    const omittable = key === "optin" ? items[i]._zod.optin !== void 0 : items[i]._zod.optout === "optional";
    if (!omittable)
      return i + 1;
  }
  return 0;
}
function handleTupleResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
function handleTupleResults(itemResults, final, items, input, optoutStart) {
  for (let i = 0; i < items.length; i++) {
    const r = itemResults[i];
    const isPresent = i < input.length;
    if (!isPresent && i >= optoutStart && items[i]._zod.optin === "optional") {
      final.value.length = i;
      break;
    }
    if (r.issues.length) {
      if (!isPresent && i >= optoutStart) {
        final.value.length = i;
        break;
      }
      final.issues.push(...prefixIssues(i, r.issues));
    }
    final.value[i] = r.value;
  }
  for (let i = final.value.length - 1; i >= input.length; i--) {
    if (items[i]._zod.optout === "optional" && final.value[i] === void 0) {
      final.value.length = i;
    } else {
      break;
    }
  }
  return final;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = /* @__PURE__ */ new Set();
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__")
            continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result2) => {
              if (result2.issues.length) {
                payload.issues.push(...prefixIssues(key, result2.issues));
              }
              payload.value[outKey] = result2.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__")
              continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    } else {
      payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__")
          continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result2) => {
            if (result2.issues.length) {
              payload.issues.push(...prefixIssues(key, result2.issues));
            }
            payload.value[outKey] = result2.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodMap = /* @__PURE__ */ $constructor("$ZodMap", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!(input instanceof Map)) {
      payload.issues.push({
        expected: "map",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    payload.value = memo2 ? memo2.alloc(inst, payload, /* @__PURE__ */ new Map(), ctx) : /* @__PURE__ */ new Map();
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const [key, value] of input) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
      const valueResult = def.valueType._zod.run({ value, issues: [] }, ctx);
      if (keyResult instanceof Promise || valueResult instanceof Promise) {
        proms.push(Promise.all([keyResult, valueResult]).then(([keyResult2, valueResult2]) => {
          handleMapResult(keyResult2, valueResult2, payload, key, input, inst, ctx);
        }));
      } else {
        handleMapResult(keyResult, valueResult, payload, key, input, inst, ctx);
      }
    }
    if (proms.length)
      return Promise.all(proms).then(() => payload);
    return payload;
  };
  capSize(inst, mapSize);
});
function handleMapResult(keyResult, valueResult, final, key, input, inst, ctx) {
  if (keyResult.issues.length) {
    if (propertyKeyTypes.has(typeof key)) {
      final.issues.push(...prefixIssues(key, keyResult.issues));
    } else {
      final.issues.push({
        code: "invalid_key",
        origin: "map",
        input,
        inst,
        issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config()))
      });
    }
  }
  if (valueResult.issues.length) {
    if (propertyKeyTypes.has(typeof key)) {
      final.issues.push(...prefixIssues(key, valueResult.issues));
    } else {
      final.issues.push({
        origin: "map",
        code: "invalid_element",
        input,
        inst,
        key,
        issues: valueResult.issues.map((iss) => finalizeIssue(iss, ctx, config()))
      });
    }
  }
  final.value.set(keyResult.value, valueResult.value);
}
var $ZodSet = /* @__PURE__ */ $constructor("$ZodSet", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!(input instanceof Set)) {
      payload.issues.push({
        input,
        inst,
        expected: "set",
        code: "invalid_type"
      });
      return payload;
    }
    const proms = [];
    payload.value = memo2 ? memo2.alloc(inst, payload, /* @__PURE__ */ new Set(), ctx) : /* @__PURE__ */ new Set();
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const item2 of input) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      const result = def.valueType._zod.run({ value: item2, issues: [] }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result2) => handleSetResult(result2, payload)));
      } else
        handleSetResult(result, payload);
    }
    if (proms.length)
      return Promise.all(proms).then(() => payload);
    return payload;
  };
  capSize(inst, setSize);
});
function handleSetResult(result, final) {
  if (result.issues.length) {
    final.issues.push(...result.issues);
  }
  final.value.add(result.value);
}
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodFile = /* @__PURE__ */ $constructor("$ZodFile", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input instanceof File)
      return payload;
    payload.issues.push({
      expected: "file",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError();
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? void 0 : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === void 0) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result2) => handleOptionalResult(payload, result2));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleDefaultResult(result2, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === void 0) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleNonOptionalResult(result2, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === void 0) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
var $ZodSuccess = /* @__PURE__ */ $constructor("$ZodSuccess", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError("ZodSuccess");
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => {
        payload.value = result2.issues.length === 0;
        return payload;
      });
    }
    payload.value = result.issues.length === 0;
    return payload;
  };
});
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleCatchResult(payload, result2, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodNaN = /* @__PURE__ */ $constructor("$ZodNaN", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    if (typeof payload.value !== "number" || !Number.isNaN(payload.value)) {
      payload.issues.push({
        input: payload.value,
        inst,
        expected: "nan",
        code: "invalid_type"
      });
      return payload;
    }
    return payload;
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right2) => handlePipeResult(right2, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left2) => handlePipeResult(left2, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodCodec = /* @__PURE__ */ $constructor("$ZodCodec", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    const direction = ctx.direction || "forward";
    if (direction === "forward") {
      const left = def.in._zod.run(payload, ctx);
      if (left instanceof Promise) {
        return left.then((left2) => handleCodecAResult(left2, def, ctx));
      }
      return handleCodecAResult(left, def, ctx);
    } else {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right2) => handleCodecAResult(right2, def, ctx));
      }
      return handleCodecAResult(right, def, ctx);
    }
  };
});
function handleCodecAResult(result, def, ctx) {
  if (result.issues.length) {
    result.aborted = true;
    return result;
  }
  const direction = ctx.direction || "forward";
  if (direction === "forward") {
    const transformed = def.transform(result.value, result);
    if (transformed instanceof Promise) {
      return transformed.then((value) => handleCodecTxResult(result, value, def.out, ctx));
    }
    return handleCodecTxResult(result, transformed, def.out, ctx);
  } else {
    const transformed = def.reverseTransform(result.value, result);
    if (transformed instanceof Promise) {
      return transformed.then((value) => handleCodecTxResult(result, value, def.in, ctx));
    }
    return handleCodecTxResult(result, transformed, def.in, ctx);
  }
}
function handleCodecTxResult(left, value, nextSchema, ctx) {
  if (left.issues.length) {
    left.aborted = true;
    return left;
  }
  return nextSchema._zod.run({ value, issues: left.issues }, ctx);
}
var $ZodPreprocess = /* @__PURE__ */ $constructor("$ZodPreprocess", (inst, def) => {
  $ZodPipe.init(inst, def);
});
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
function leafPattern(schema) {
  const def = schema._zod.def;
  let pattern = def.pattern;
  let isInt = !!def.format?.includes("int");
  let minimum;
  let maximum;
  for (const ch of def.checks ?? []) {
    const d = ch._zod.def;
    if (d.pattern)
      pattern = d.pattern;
    isInt || (isInt = !!d.format?.includes("int"));
    const lo = d.minimum ?? d.length;
    const hi = d.maximum ?? d.length;
    if (lo !== void 0 && (minimum === void 0 || lo > minimum))
      minimum = lo;
    if (hi !== void 0 && (maximum === void 0 || hi < maximum))
      maximum = hi;
  }
  if (pattern)
    return pattern.source;
  if (minimum !== void 0 && maximum !== void 0 && minimum > maximum)
    return "(?!)";
  if (minimum !== void 0 || maximum !== void 0)
    return string({ minimum, maximum }).source;
  const own2 = schema._zod.pattern;
  return (isInt && own2 === number ? integer : own2)?.source;
}
function partPattern(schema) {
  const def = schema._zod.def;
  const own2 = schema._zod.pattern?.source;
  const inner = def.innerType ?? schema._zod.innerType;
  if (inner) {
    const before = inner._zod.pattern?.source;
    const after = partPattern(inner);
    if (own2 && before && after && after !== before) {
      return own2.replace(cleanRegex(before), () => cleanRegex(after));
    }
    return own2;
  }
  if (def.options) {
    const sources = def.options.map(partPattern);
    if (sources.every(Boolean))
      return `^(${sources.map((s) => cleanRegex(s)).join("|")})$`;
  }
  return leafPattern(schema);
}
var $ZodTemplateLiteral = /* @__PURE__ */ $constructor("$ZodTemplateLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const regexParts = [];
  for (const part of def.parts) {
    if (typeof part === "object" && part !== null) {
      const source2 = partPattern(part);
      if (!source2) {
        throw new Error(`Invalid template literal part, no pattern found: ${[...part._zod.traits].shift()}`);
      }
      regexParts.push(cleanRegex(source2));
    } else if (part === null || primitiveTypes.has(typeof part)) {
      regexParts.push(escapeRegex(`${part}`));
    } else {
      throw new Error(`Invalid template literal part: ${part}`);
    }
  }
  inst._zod.pattern = new RegExp(`^${regexParts.join("")}$`);
  inst._zod.parse = (payload, _ctx) => {
    if (typeof payload.value !== "string") {
      payload.issues.push({
        input: payload.value,
        inst,
        expected: "string",
        code: "invalid_type"
      });
      return payload;
    }
    inst._zod.pattern.lastIndex = 0;
    if (!inst._zod.pattern.test(payload.value)) {
      payload.issues.push({
        input: payload.value,
        inst,
        code: "invalid_format",
        format: def.format ?? "template_literal",
        pattern: inst._zod.pattern.source
      });
      return payload;
    }
    return payload;
  };
});
var $ZodFunction = /* @__PURE__ */ $constructor("$ZodFunction", (inst, def) => {
  $ZodType.init(inst, def);
  Object.defineProperty(inst, "_def", { value: def });
  inst._zod.def = def;
  inst.implement = (func) => {
    if (typeof func !== "function") {
      throw new Error("implement() must be called with a function");
    }
    return Object.defineProperty(function(...args) {
      const parsedArgs = inst._def.input ? parse(inst._def.input, args) : args;
      const result = Reflect.apply(func, this, parsedArgs);
      if (inst._def.output) {
        return parse(inst._def.output, result);
      }
      return result;
    }, "_zod", { value: inst._zod, enumerable: false });
  };
  inst.implementAsync = (func) => {
    if (typeof func !== "function") {
      throw new Error("implementAsync() must be called with a function");
    }
    return Object.defineProperty(async function(...args) {
      const parsedArgs = inst._def.input ? await parseAsync(inst._def.input, args) : args;
      const result = await Reflect.apply(func, this, parsedArgs);
      if (inst._def.output) {
        return await parseAsync(inst._def.output, result);
      }
      return result;
    }, "_zod", { value: inst._zod, enumerable: false });
  };
  inst._zod.parse = (payload, _ctx) => {
    if (typeof payload.value !== "function") {
      payload.issues.push({
        code: "invalid_type",
        expected: "function",
        input: payload.value,
        inst
      });
      return payload;
    }
    const hasPromiseOutput = inst._def.output && inst._def.output._zod.def.type === "promise";
    if (hasPromiseOutput) {
      payload.value = inst.implementAsync(payload.value);
    } else {
      payload.value = inst.implement(payload.value);
    }
    return payload;
  };
  inst.input = (...args) => {
    const F = inst.constructor;
    if (Array.isArray(args[0])) {
      return new F({
        type: "function",
        input: new $ZodTuple({
          type: "tuple",
          items: args[0],
          rest: args[1]
        }),
        output: inst._def.output
      });
    }
    return new F({
      type: "function",
      input: args[0],
      output: inst._def.output
    });
  };
  inst.output = (output) => {
    const F = inst.constructor;
    return new F({
      type: "function",
      input: inst._def.input,
      output
    });
  };
  return inst;
});
var $ZodPromise = /* @__PURE__ */ $constructor("$ZodPromise", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    return Promise.resolve(payload.value).then((inner) => def.innerType._zod.run({ value: inner, issues: [] }, ctx));
  };
});
var $ZodLazy = /* @__PURE__ */ $constructor("$ZodLazy", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "innerType", () => {
    const d = def;
    if (!d._cachedInner)
      d._cachedInner = def.getter();
    return d._cachedInner;
  });
  defineLazyInternal(inst, "pattern", (zod) => zod.innerType?._zod?.pattern);
  defineLazyInternal(inst, "propValues", (zod) => zod.innerType?._zod?.propValues);
  defineLazyInternal(inst, "optin", (zod) => zod.innerType?._zod?.optin ?? void 0);
  defineLazyInternal(inst, "optout", (zod) => zod.innerType?._zod?.optout ?? void 0);
  inst._zod.parse = (payload, ctx) => {
    const inner = inst._zod.innerType;
    return inner._zod.run(payload, ctx);
  };
});
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r2) => handleRefineResult(r2, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      // incorporates params.error into issue reporting
      path: [...inst._zod.def.path ?? []],
      // incorporates params.error into issue reporting
      continue: !inst._zod.def.abort
      // params: inst._zod.def.params,
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
var $ZodCyclicError = class extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
};
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap();
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve3) {
  const cached2 = recursive.get(inst);
  if (cached2 !== void 0)
    return cached2 ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check2 = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve3);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve3) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge2 = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge2(raw ? shape(raw, true) : ASSUMED);
      check2(def.catchall);
      break;
    }
    case "array":
      check2(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check2(el);
      check2(def.rest);
      break;
    case "record":
    case "map":
      check2(def.keyType);
      check2(def.valueType);
      break;
    case "set":
      check2(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check2(el);
      break;
    case "intersection":
      check2(def.left);
      check2(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check2(def.innerType);
      break;
    case "pipe":
      check2(def.in);
      check2(def.out);
      break;
    case "function":
      check2(def.input);
      check2(def.output);
      break;
    // `$ZodLazy` caches its inner on the def, so a resolved edge is followed exactly
    case "lazy": {
      const inner = def._cachedInner ?? (resolve3 ? inst._zod.innerType : void 0);
      merge2(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    // a leaf by choice: `parts` are regex fragments, not data positions
    case "template_literal":
    // leaves
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      kind;
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check2(value);
        else if (Array.isArray(value))
          for (const el of value)
            check2(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = /* @__PURE__ */ new WeakMap();
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = void 0;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a3;
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError();
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a3;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === void 0) {
          const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: /* @__PURE__ */ new WeakMap(), backEdges: void 0 };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = void 0;
        const entry = open.length > depth ? open.pop() : void 0;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    // Compatibility: "nan" -> "NaN" for display
    nan: "NaN"
    // All other type names omitted - they fall back to raw values via ?? operator
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue2) => {
    switch (issue2.code) {
      case "invalid_type": {
        const expected = getTypeName(issue2.expected);
        const receivedType = parsedType(issue2.input);
        const received = getTypeName(receivedType, issue2.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue2.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue2.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue2.values, "|")}`;
      case "too_big": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? "<=" : "<";
        const sizing = getSizing(issue2.origin);
        if (sizing)
          return `Too big: expected ${issue2.origin ?? "value"} to have ${adj}${issue2.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue2.origin ?? "value"} to be ${adj}${issue2.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? ">=" : ">";
        const sizing = getSizing(issue2.origin);
        if (sizing) {
          return `Too small: expected ${issue2.origin} to have ${adj}${issue2.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue2.origin} to be ${adj}${issue2.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue2;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue2.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue2.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue2.keys.length > 1 ? "s" : ""}: ${joinValues(issue2.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue2.origin}`;
      case "invalid_union":
        if (issue2.options && Array.isArray(issue2.options) && issue2.options.length > 0) {
          const opts = issue2.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue2.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue2.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}
var _a2;
var $ZodRegistry = class {
  constructor() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
  }
  add(schema, ..._meta) {
    const meta3 = _meta[0];
    this._map.set(schema, meta3);
    if (meta3 && typeof meta3 === "object" && "id" in meta3) {
      this._idmap.set(meta3.id, schema);
    }
    return this;
  }
  clear() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
    return this;
  }
  remove(schema) {
    const meta3 = this._map.get(schema);
    if (meta3 && typeof meta3 === "object" && "id" in meta3) {
      this._idmap.delete(meta3.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : void 0;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
};
function registry() {
  return new $ZodRegistry();
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class2, params) {
  return new Class2(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _email(Class2, params) {
  return new Class2({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _guid(Class2, params) {
  return new Class2({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _url(Class2, params) {
  return new Class2({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _emoji2(Class2, params) {
  return new Class2({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class2, params) {
  return new Class2({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class2, params) {
  return new Class2({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class2, params) {
  return new Class2({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _xid(Class2, params) {
  return new Class2({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _mac(Class2, params) {
  return new Class2({
    type: "string",
    format: "mac",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64(Class2, params) {
  return new Class2({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class2, params) {
  return new Class2({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _e164(Class2, params) {
  return new Class2({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _creditCard(Class2, params) {
  return new Class2({
    type: "string",
    format: "credit_card",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _iban(Class2, params) {
  return new Class2({
    type: "string",
    format: "iban",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class2, params) {
  return new Class2({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class2, params) {
  return new Class2({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class2, params) {
  return new Class2({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class2, params) {
  return new Class2({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class2, params) {
  return new Class2({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _number(Class2, params) {
  return new Class2(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _int(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _float32(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "float32",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _float64(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "float64",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _int32(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "int32",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uint32(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "uint32",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class2, params) {
  return new Class2({
    type: "boolean",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _bigint(Class2, params) {
  return new Class2({
    type: "bigint",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _int64(Class2, params) {
  return new Class2({
    type: "bigint",
    check: "bigint_format",
    abort: false,
    format: "int64",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uint64(Class2, params) {
  return new Class2({
    type: "bigint",
    check: "bigint_format",
    abort: false,
    format: "uint64",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _symbol(Class2, params) {
  return new Class2({
    type: "symbol",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _undefined2(Class2, params) {
  return new Class2({
    type: "undefined",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _null2(Class2, params) {
  return new Class2({
    type: "null",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _any(Class2) {
  return new Class2({
    type: "any"
  });
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class2) {
  return new Class2({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function _never(Class2, params) {
  return new Class2({
    type: "never",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _void(Class2, params) {
  return new Class2({
    type: "void",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _date(Class2, params) {
  return new Class2({
    type: "date",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _nan(Class2, params) {
  return new Class2({
    type: "nan",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _positive(params) {
  return /* @__PURE__ */ _gt(0, params);
}
// @__NO_SIDE_EFFECTS__
function _negative(params) {
  return /* @__PURE__ */ _lt(0, params);
}
// @__NO_SIDE_EFFECTS__
function _nonpositive(params) {
  return /* @__PURE__ */ _lte(0, params);
}
// @__NO_SIDE_EFFECTS__
function _nonnegative(params) {
  return /* @__PURE__ */ _gte(0, params);
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
// @__NO_SIDE_EFFECTS__
function _maxSize(maximum, params) {
  return new $ZodCheckMaxSize({
    check: "max_size",
    ...normalizeParams(params),
    maximum
  });
}
// @__NO_SIDE_EFFECTS__
function _minSize(minimum, params) {
  return new $ZodCheckMinSize({
    check: "min_size",
    ...normalizeParams(params),
    minimum
  });
}
// @__NO_SIDE_EFFECTS__
function _size(size, params) {
  return new $ZodCheckSizeEquals({
    check: "size_equals",
    ...normalizeParams(params),
    size
  });
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
// @__NO_SIDE_EFFECTS__
function _property(property, schema, params) {
  return new $ZodCheckProperty({
    check: "property",
    property,
    schema,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _properties(shape, params) {
  return new $ZodCheckProperties({
    check: "properties",
    shape,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _mime(types, params) {
  return new $ZodCheckMimeType({
    check: "mime_type",
    mime: types,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
  return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
  return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
  return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
  return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
  return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class2, element, params) {
  return new Class2({
    type: "array",
    element,
    // get element() {
    //   return element;
    // },
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _file(Class2, params) {
  return new Class2({
    type: "file",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _custom(Class2, fn, _params) {
  const norm = normalizeParams(_params);
  norm.abort ?? (norm.abort = true);
  const schema = new Class2({
    type: "custom",
    check: "custom",
    fn,
    ...norm
  });
  return schema;
}
// @__NO_SIDE_EFFECTS__
function _refine(Class2, fn, _params) {
  const schema = new Class2({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
  const ch = /* @__PURE__ */ _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// @__NO_SIDE_EFFECTS__
function describe(description) {
  const ch = new $ZodCheck({ check: "describe" });
  ch._zod.onattach = [
    (inst) => {
      const existing = globalRegistry.get(inst) ?? {};
      globalRegistry.add(inst, { ...existing, description });
    }
  ];
  ch._zod.check = () => {
  };
  return ch;
}
// @__NO_SIDE_EFFECTS__
function meta(metadata) {
  const ch = new $ZodCheck({ check: "meta" });
  ch._zod.onattach = [
    (inst) => {
      const existing = globalRegistry.get(inst) ?? {};
      globalRegistry.add(inst, { ...existing, ...metadata });
    }
  ];
  ch._zod.check = () => {
  };
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _stringbool(Classes, _params) {
  const params = normalizeParams(_params);
  let truthyArray = params.truthy ?? ["true", "1", "yes", "on", "y", "enabled"];
  let falsyArray = params.falsy ?? ["false", "0", "no", "off", "n", "disabled"];
  if (params.case !== "sensitive") {
    truthyArray = truthyArray.map((v) => typeof v === "string" ? v.toLowerCase() : v);
    falsyArray = falsyArray.map((v) => typeof v === "string" ? v.toLowerCase() : v);
  }
  const truthySet = new Set(truthyArray);
  const falsySet = new Set(falsyArray);
  const _Codec = Classes.Codec ?? $ZodCodec;
  const _Boolean = Classes.Boolean ?? $ZodBoolean;
  const _String = Classes.String ?? $ZodString;
  const stringSchema = new _String({ type: "string", error: params.error });
  const booleanSchema = new _Boolean({ type: "boolean", error: params.error });
  const codec2 = new _Codec({
    type: "pipe",
    in: stringSchema,
    out: booleanSchema,
    transform: ((input, payload) => {
      let data = input;
      if (params.case !== "sensitive")
        data = data.toLowerCase();
      if (truthySet.has(data)) {
        return true;
      } else if (falsySet.has(data)) {
        return false;
      } else {
        payload.issues.push({
          code: "invalid_value",
          expected: "stringbool",
          values: [...truthySet, ...falsySet],
          input: payload.value,
          inst: codec2,
          continue: false
        });
        return {};
      }
    }),
    reverseTransform: ((input, _payload) => {
      if (input === true) {
        return truthyArray[0] || "true";
      } else {
        return falsyArray[0] || "false";
      }
    }),
    error: params.error
  });
  codec2._zod.bag.truthy = truthyArray;
  codec2._zod.bag.falsy = falsyArray;
  codec2._zod.bag.case = params.case ?? "insensitive";
  return codec2;
}
// @__NO_SIDE_EFFECTS__
function _stringFormat(Class2, format, fnOrRegex, _params = {}) {
  const params = normalizeParams(_params);
  const def = {
    check: "string_format",
    type: "string",
    format,
    fn: typeof fnOrRegex === "function" ? fnOrRegex : (val) => fnOrRegex.test(val),
    ...params
  };
  if (fnOrRegex instanceof RegExp) {
    def.pattern = fnOrRegex;
  }
  const inst = new Class2(def);
  return inst;
}
function assignProps(target, ...sources) {
  for (const source2 of sources) {
    for (const key of Reflect.ownKeys(source2)) {
      if (Object.prototype.propertyIsEnumerable.call(source2, key)) {
        assignProp(target, key, source2[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {
    }),
    io: params?.io ?? "output",
    counter: 0,
    seen: /* @__PURE__ */ new Map(),
    sharedDefsExtractedFor: void 0,
    sharedEmitDoneFor: void 0,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? void 0
  };
}
function handleUnrepresentable(schema, ctx, json2, params, message3) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message: message3 }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === void 0 || result === "throw")
    throw new Error(message3);
  Object.assign(json2, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a3;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: void 0, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = void 0;
  ctx.sharedEmitDoneFor = void 0;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta3 = ctx.metadataRegistry.get(schema);
  if (meta3)
    assignProps(result.schema, meta3);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a3 = result.schema).default ?? (_a3.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = /* @__PURE__ */ new Map();
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id2) => id2);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema2 = seen.schema;
    for (const key in schema2) {
      delete schema2[key];
    }
    schema2.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = /* @__PURE__ */ new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members2) {
  const objects = [];
  for (const member of members2) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required2 = /* @__PURE__ */ new Set();
  for (const object2 of objects) {
    for (const key in object2.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === void 0)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object2.required ?? [])
      required2.add(key);
  }
  const folded = { type: "object", properties };
  if (required2.size)
    folded.required = [...required2];
  if (objects.every((object2) => object2.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object2 of objects) {
      const constraint = undeclaredConstraint(object2);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json2) {
  const allOf = json2.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json2)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union2 = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union2[k]));
    if (Object.keys(union2).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union2);
    const branches = union2[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json2.allOf;
  assignProps(json2, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema2 = seen.def ?? seen.schema;
    const _cached = { ...schema2 };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema2.allOf = schema2.allOf ?? [];
        schema2.allOf.push(refSchema);
      } else {
        assignProps(schema2, refSchema);
      }
      assignProps(schema2, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema2[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema2[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema2.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema2) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema2[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema2,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = /* @__PURE__ */ new Map();
      for (const seen of ctx.seen.values()) {
        for (const json2 of [seen.schema, seen.def]) {
          const allOf = json2?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json2);
          else
            carriers.set(allOf, [json2]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json2 of carriers.get(allOf) ?? [])
          foldIntersection(json2);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {
  } else {
  }
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== void 0 && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {
  } else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item2 of def.items) {
      if (isTransforming(item2, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var narrowMin = (agg, key, value) => {
  if (agg[key] === void 0 || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === void 0 || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list2 = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list2)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== void 0)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== void 0)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== void 0)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== void 0)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== void 0)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== void 0) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
  // do not set
};
var exactPatterns = /* @__PURE__ */ new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json2 = _json;
  json2.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json2.minLength = minimum;
  if (typeof maximum === "number")
    json2.maxLength = maximum;
  if (format) {
    json2.format = formatMap[format] ?? format;
    if (json2.format === "")
      delete json2.format;
    if (format === "time" || laxFormat) {
      delete json2.format;
    }
  }
  if (contentEncoding)
    json2.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json2.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json2.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json2 = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json2.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json2.minimum = exclusiveMinimum;
      json2.exclusiveMinimum = true;
    } else {
      json2.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json2.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json2.maximum = exclusiveMaximum;
      json2.exclusiveMaximum = true;
    } else {
      json2.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json2.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = /* @__PURE__ */ new Set();
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json2, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first2, ...rest] = divisors;
    if (first2 !== void 0)
      json2.multipleOf = first2;
    if (rest.length)
      json2.allOf = [...json2.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json2, _params) => {
  json2.type = "boolean";
};
var bigintProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "BigInt cannot be represented in JSON Schema");
};
var symbolProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Symbols cannot be represented in JSON Schema");
};
var nullProcessor = (_schema, ctx, json2, _params) => {
  if (ctx.target === "openapi-3.0") {
    json2.type = "string";
    json2.nullable = true;
    json2.enum = [null];
  } else {
    json2.type = "null";
  }
};
var undefinedProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Undefined cannot be represented in JSON Schema");
};
var voidProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Void cannot be represented in JSON Schema");
};
var neverProcessor = (_schema, _ctx, json2, _params) => {
  json2.not = {};
};
var anyProcessor = (_schema, _ctx, _json, _params) => {
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {
};
var dateProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Date cannot be represented in JSON Schema");
};
var enumProcessor = (schema, _ctx, json2, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json2.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json2.type = "number";
  if (values.every((v) => typeof v === "string"))
    json2.type = "string";
  json2.enum = values;
};
var literalProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json2.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === void 0) {
      if (handleUnrepresentable(schema, ctx, json2, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json2, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {
  } else if (vals.length === 1) {
    const val = vals[0];
    json2.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json2.enum = [val];
    } else {
      json2.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json2.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json2.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json2.type = "boolean";
    if (vals.every((v) => v === null))
      json2.type = "null";
    json2.enum = vals;
  }
};
var nanProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "NaN cannot be represented in JSON Schema");
};
var templateLiteralProcessor = (schema, _ctx, json2, _params) => {
  const _json = json2;
  const pattern = schema._zod.pattern;
  if (!pattern)
    throw new Error("Pattern not found in template literal");
  _json.type = "string";
  _json.pattern = pattern.source;
};
var fileProcessor = (schema, _ctx, json2, _params) => {
  const _json = json2;
  _json.type = "string";
  _json.format = "binary";
  _json.contentEncoding = "binary";
  const { minimum, maximum, mime } = aggregateChecks(schema);
  if (minimum !== void 0)
    _json.minLength = minimum;
  if (maximum !== void 0)
    _json.maxLength = maximum;
  if (!mime)
    return;
  if (mime.length === 0)
    _json.not = {};
  else if (mime.length === 1)
    _json.contentMediaType = mime[0];
  else
    _json.anyOf = mime.map((m) => ({ contentMediaType: m }));
};
var successProcessor = (_schema, _ctx, json2, _params) => {
  json2.type = "boolean";
};
var customProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Custom types cannot be represented in JSON Schema");
};
var functionProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Function types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Transforms cannot be represented in JSON Schema");
};
var mapProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Map cannot be represented in JSON Schema");
};
var setProcessor = (schema, ctx, json2, params) => {
  handleUnrepresentable(schema, ctx, json2, params, "Set cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json2 = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json2.minItems = minimum;
  if (typeof maximum === "number")
    json2.maxItems = maximum;
  json2.type = "array";
  json2.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json2 = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json2, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json2.type = "object";
  json2.properties = {};
  for (const key in shape) {
    assignProp(json2.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json2.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json2.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json2.additionalProperties = false;
  } else if (def.catchall) {
    json2.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json2.oneOf = options;
  } else {
    json2.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json2.allOf = allOf;
  ctx.intersections.push(allOf);
};
var tupleProcessor = (schema, ctx, _json, params) => {
  const json2 = _json;
  const def = schema._zod.def;
  json2.type = "array";
  const prefixPath = ctx.target === "draft-2020-12" ? "prefixItems" : "items";
  const restPath = ctx.target === "draft-2020-12" ? "items" : ctx.target === "openapi-3.0" ? "items" : "additionalItems";
  const prefixItems = def.items.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, prefixPath, i]
  }));
  const rest = def.rest ? processSchema(def.rest, ctx, {
    ...params,
    path: [...params.path, restPath, ...ctx.target === "openapi-3.0" ? [def.items.length] : []]
  }) : null;
  let minItems = def.items.length;
  while (minItems > 0) {
    const item2 = def.items[minItems - 1];
    const optional2 = ctx.io === "input" ? inputOptin(item2) !== void 0 : item2._zod.optout === "optional";
    if (!optional2)
      break;
    minItems--;
  }
  const maxItems = def.items.length;
  const isClosed = !def.rest;
  if (ctx.target === "draft-2020-12") {
    json2.prefixItems = prefixItems;
    if (isClosed) {
      json2.items = false;
    } else if (rest) {
      json2.items = rest;
    }
    if (minItems > 0)
      json2.minItems = minItems;
    if (isClosed)
      json2.maxItems = maxItems;
  } else if (ctx.target === "openapi-3.0") {
    json2.items = {
      anyOf: prefixItems
    };
    if (rest) {
      json2.items.anyOf.push(rest);
    }
    if (minItems > 0)
      json2.minItems = minItems;
    if (isClosed)
      json2.maxItems = maxItems;
  } else {
    json2.items = prefixItems;
    if (isClosed) {
      json2.additionalItems = false;
    } else if (rest) {
      json2.additionalItems = rest;
    }
    if (minItems > 0)
      json2.minItems = minItems;
    if (isClosed)
      json2.maxItems = maxItems;
  }
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json2.minItems = minimum;
  if (typeof maximum === "number")
    json2.maxItems = maximum;
};
function stringifyKeyNames(bySchema, json2, visited) {
  if (json2.$ref) {
    if (visited.has(json2))
      return json2;
    visited.add(json2);
    const def = bySchema.get(json2)?.def;
    if (!def)
      return json2;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json2 : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json2[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json2 = { ...json2, [keyword]: mapped };
  }
  const types = Array.isArray(json2.type) ? json2.type : [json2.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json2.enum ?? (json2.const !== void 0 ? [json2.const] : void 0);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json2;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json2;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
  const bySchema = /* @__PURE__ */ new Map();
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = /* @__PURE__ */ new Map();
  for (const record22 of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record22);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json2 = _json;
  const def = schema._zod.def;
  json2.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json2.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json2.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json2.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json2.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json2.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json2.nullable = true;
  } else {
    json2.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = /* @__PURE__ */ Symbol();
function serializeDefaultValue(value, schema, ctx, json2, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json2, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json2, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json2.default = value;
};
var prefaultProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json2, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json2._prefault = value;
};
var catchProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(void 0);
  } catch {
    handleUnrepresentable(schema, ctx, json2, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json2.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json2, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json2.readOnly = true;
};
var promiseProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var lazyProcessor = (schema, ctx, _json, params) => {
  const innerType = schema._zod.innerType;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var allProcessors = {
  string: stringProcessor,
  number: numberProcessor,
  boolean: booleanProcessor,
  bigint: bigintProcessor,
  symbol: symbolProcessor,
  null: nullProcessor,
  undefined: undefinedProcessor,
  void: voidProcessor,
  never: neverProcessor,
  any: anyProcessor,
  unknown: unknownProcessor,
  date: dateProcessor,
  enum: enumProcessor,
  literal: literalProcessor,
  nan: nanProcessor,
  template_literal: templateLiteralProcessor,
  file: fileProcessor,
  success: successProcessor,
  custom: customProcessor,
  function: functionProcessor,
  transform: transformProcessor,
  map: mapProcessor,
  set: setProcessor,
  array: arrayProcessor,
  object: objectProcessor,
  union: unionProcessor,
  intersection: intersectionProcessor,
  tuple: tupleProcessor,
  record: recordProcessor,
  nullable: nullableProcessor,
  nonoptional: nonoptionalProcessor,
  default: defaultProcessor,
  prefault: prefaultProcessor,
  catch: catchProcessor,
  pipe: pipeProcessor,
  readonly: readonlyProcessor,
  promise: promiseProcessor,
  optional: optionalProcessor,
  lazy: lazyProcessor
};
function toJSONSchema(input, params) {
  if ("_idmap" in input) {
    const registry2 = input;
    const ctx2 = initializeContext({ ...params, processors: allProcessors });
    const defs = {};
    for (const entry of registry2._idmap.entries()) {
      const [_, schema] = entry;
      processSchema(schema, ctx2);
    }
    const schemas = {};
    const external = {
      registry: registry2,
      uri: params?.uri,
      defs
    };
    ctx2.external = external;
    for (const entry of registry2._idmap.entries()) {
      const [key, schema] = entry;
      extractDefs(ctx2, schema);
      assignProp(schemas, key, finalize(ctx2, schema));
    }
    if (Object.keys(defs).length > 0) {
      const defsSegment = ctx2.target === "draft-2020-12" ? "$defs" : "definitions";
      schemas.__shared = {
        [defsSegment]: defs
      };
    }
    return { schemas };
  }
  const ctx = initializeContext({ ...params, processors: allProcessors });
  processSchema(input, ctx);
  extractDefs(ctx, input);
  return finalize(ctx, input);
}
var checks_exports2 = {};
__export(checks_exports2, {
  endsWith: () => _endsWith,
  gt: () => _gt,
  gte: () => _gte,
  includes: () => _includes,
  length: () => _length,
  lowercase: () => _lowercase,
  lt: () => _lt,
  lte: () => _lte,
  maxLength: () => _maxLength,
  maxSize: () => _maxSize,
  mime: () => _mime,
  minLength: () => _minLength,
  minSize: () => _minSize,
  multipleOf: () => _multipleOf,
  negative: () => _negative,
  nonnegative: () => _nonnegative,
  nonpositive: () => _nonpositive,
  normalize: () => _normalize,
  overwrite: () => _overwrite,
  positive: () => _positive,
  properties: () => _properties,
  property: () => _property,
  regex: () => _regex,
  size: () => _size,
  slugify: () => _slugify,
  startsWith: () => _startsWith,
  toLowerCase: () => _toLowerCase,
  toUpperCase: () => _toUpperCase,
  trim: () => _trim,
  uppercase: () => _uppercase
});
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue2) => {
    self.issues.push(issue2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues2) => {
    self.issues.push(...issues2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, void 0, {
  Parent: Error
});
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync2 = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(util_exports.mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta3) {
    reg.add(this, meta3);
    return this;
  },
  refine(check2, params) {
    return this.check(refine(check2, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(/* @__PURE__ */ _overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(void 0).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  // Overrides core's `~standard` to add `jsonSchema`. Must stay a prototype entry: redefining it per instance demotes instances to dictionary mode.
  get "~standard"() {
    return util_exports.hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    util_exports.own(this, "~standard", value);
  },
  parse: function _parse2(data, params) {
    return parse2(this, data, params, { callee: _parse2 });
  },
  parseAsync: async function _parseAsync2(data, params) {
    return await parseAsync2(this, data, params, { callee: _parseAsync2 });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  // `spa` is an alias: same function object as `safeParseAsync`, as before.
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    util_exports.own(this, "spa", value);
  },
  validate(data, params) {
    return validate(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode2(data, params) {
    return encode(this, data, params, { callee: _encode2 });
  },
  decode: function _decode2(data, params) {
    return decode(this, data, params, { callee: _decode2 });
  },
  encodeAsync: async function _encodeAsync2(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync2 });
  },
  decodeAsync: async function _decodeAsync2(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync2 });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  // Reads through to the registry on every access, so it must not cache.
  get description() {
    return globalRegistry.get(this)?.description;
  },
  // No setter: `schema._def = x` throws, as it did when `_def` was a non-writable own property.
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor(
  "_ZodString",
  (inst, def) => {
    $ZodString.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json2, params) => stringProcessor(inst, ctx, json2, params);
  },
  /* @__PURE__ */ util_exports.derived({
    format: (inst) => aggregateChecks(inst).format ?? null,
    minLength: (inst) => aggregateChecks(inst).minimum ?? null,
    maxLength: (inst) => aggregateChecks(inst).maximum ?? null
  }, {
    regex(...args) {
      return this.check(/* @__PURE__ */ _regex(...args));
    },
    includes(...args) {
      return this.check(/* @__PURE__ */ _includes(...args));
    },
    startsWith(...args) {
      return this.check(/* @__PURE__ */ _startsWith(...args));
    },
    endsWith(...args) {
      return this.check(/* @__PURE__ */ _endsWith(...args));
    },
    min(...args) {
      return this.check(/* @__PURE__ */ _minLength(...args));
    },
    max(...args) {
      return this.check(/* @__PURE__ */ _maxLength(...args));
    },
    length(...args) {
      return this.check(/* @__PURE__ */ _length(...args));
    },
    nonempty(...args) {
      return this.check(/* @__PURE__ */ _minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(/* @__PURE__ */ _lowercase(params));
    },
    uppercase(params) {
      return this.check(/* @__PURE__ */ _uppercase(params));
    },
    trim() {
      return this.check(/* @__PURE__ */ _trim());
    },
    normalize(...args) {
      return this.check(/* @__PURE__ */ _normalize(...args));
    },
    toLowerCase() {
      return this.check(/* @__PURE__ */ _toLowerCase());
    },
    toUpperCase() {
      return this.check(/* @__PURE__ */ _toUpperCase());
    },
    slugify() {
      return this.check(/* @__PURE__ */ _slugify());
    }
  })
);
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(/* @__PURE__ */ _email(ZodEmail, params));
  },
  url(params) {
    return this.check(/* @__PURE__ */ _url(ZodURL, params));
  },
  jwt(params) {
    return this.check(/* @__PURE__ */ _jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(/* @__PURE__ */ _emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(/* @__PURE__ */ _guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(/* @__PURE__ */ _uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(/* @__PURE__ */ _cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(/* @__PURE__ */ _ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(/* @__PURE__ */ _base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(/* @__PURE__ */ _xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(/* @__PURE__ */ _e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(/* @__PURE__ */ _isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(/* @__PURE__ */ _isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(/* @__PURE__ */ _isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(/* @__PURE__ */ _isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return /* @__PURE__ */ _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function email2(params) {
  return /* @__PURE__ */ _email(ZodEmail, params);
}
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function guid2(params) {
  return /* @__PURE__ */ _guid(ZodGUID, params);
}
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function uuid2(params) {
  return /* @__PURE__ */ _uuid(ZodUUID, params);
}
function uuidv4(params) {
  return /* @__PURE__ */ _uuidv4(ZodUUID, params);
}
function uuidv6(params) {
  return /* @__PURE__ */ _uuidv6(ZodUUID, params);
}
function uuidv7(params) {
  return /* @__PURE__ */ _uuidv7(ZodUUID, params);
}
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function url(params) {
  return /* @__PURE__ */ _url(ZodURL, params);
}
function httpUrl(params) {
  return /* @__PURE__ */ _url(ZodURL, {
    protocol: httpProtocol,
    hostname: domain,
    ...util_exports.normalizeParams(params)
  });
}
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function emoji2(params) {
  return /* @__PURE__ */ _emoji2(ZodEmoji, params);
}
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function nanoid2(params) {
  return /* @__PURE__ */ _nanoid(ZodNanoID, params);
}
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function cuid3(params) {
  return /* @__PURE__ */ _cuid(ZodCUID, params);
}
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function cuid22(params) {
  return /* @__PURE__ */ _cuid2(ZodCUID2, params);
}
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function ulid2(params) {
  return /* @__PURE__ */ _ulid(ZodULID, params);
}
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function xid2(params) {
  return /* @__PURE__ */ _xid(ZodXID, params);
}
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function ksuid2(params) {
  return /* @__PURE__ */ _ksuid(ZodKSUID, params);
}
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function ipv42(params) {
  return /* @__PURE__ */ _ipv4(ZodIPv4, params);
}
var ZodMAC = /* @__PURE__ */ $constructor("ZodMAC", (inst, def) => {
  $ZodMAC.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function mac2(params) {
  return /* @__PURE__ */ _mac(ZodMAC, params);
}
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function ipv62(params) {
  return /* @__PURE__ */ _ipv6(ZodIPv6, params);
}
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function cidrv42(params) {
  return /* @__PURE__ */ _cidrv4(ZodCIDRv4, params);
}
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function cidrv62(params) {
  return /* @__PURE__ */ _cidrv6(ZodCIDRv6, params);
}
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function base642(params) {
  return /* @__PURE__ */ _base64(ZodBase64, params);
}
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function base64url2(params) {
  return /* @__PURE__ */ _base64url(ZodBase64URL, params);
}
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function e1642(params) {
  return /* @__PURE__ */ _e164(ZodE164, params);
}
var ZodCreditCard = /* @__PURE__ */ $constructor("ZodCreditCard", (inst, def) => {
  $ZodCreditCard.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function creditCard2(params) {
  return /* @__PURE__ */ _creditCard(ZodCreditCard, params);
}
var ZodIBAN = /* @__PURE__ */ $constructor("ZodIBAN", (inst, def) => {
  $ZodIBAN.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function iban2(params) {
  return /* @__PURE__ */ _iban(ZodIBAN, params);
}
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function jwt(params) {
  return /* @__PURE__ */ _jwt(ZodJWT, params);
}
var ZodCustomStringFormat = /* @__PURE__ */ $constructor("ZodCustomStringFormat", (inst, def) => {
  $ZodCustomStringFormat.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function stringFormat(format, fnOrRegex, _params = {}) {
  return /* @__PURE__ */ _stringFormat(ZodCustomStringFormat, format, fnOrRegex, _params);
}
function hostname2(_params) {
  return /* @__PURE__ */ _stringFormat(ZodCustomStringFormat, "hostname", hostname, _params);
}
function hex2(_params) {
  return /* @__PURE__ */ _stringFormat(ZodCustomStringFormat, "hex", hex, _params);
}
function currencyCode2(_params) {
  return /* @__PURE__ */ _stringFormat(ZodCustomStringFormat, "currency_code", currencyCode, _params);
}
function hash(alg, params) {
  const enc = params?.enc ?? "hex";
  const format = `${alg}_${enc}`;
  const regex = regexes_exports[format];
  if (!regex)
    throw new Error(`Unrecognized hash format: ${format}`);
  return /* @__PURE__ */ _stringFormat(ZodCustomStringFormat, format, regex, params);
}
var ZodNumber = /* @__PURE__ */ $constructor(
  "ZodNumber",
  (inst, def) => {
    $ZodNumber.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json2, params) => numberProcessor(inst, ctx, json2, params);
    inst.isFinite = true;
  },
  /* @__PURE__ */ util_exports.derived({
    minValue: (inst) => {
      const { minimum, exclusiveMinimum } = aggregateChecks(inst);
      return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
    },
    maxValue: (inst) => {
      const { maximum, exclusiveMaximum } = aggregateChecks(inst);
      return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
    },
    isInt: (inst) => {
      const { isInt, multipleOf } = aggregateChecks(inst);
      return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
    },
    format: (inst) => aggregateChecks(inst).format ?? null
  }, {
    gt(value, params) {
      return this.check(/* @__PURE__ */ _gt(value, params));
    },
    gte(value, params) {
      return this.check(/* @__PURE__ */ _gte(value, params));
    },
    min(value, params) {
      return this.check(/* @__PURE__ */ _gte(value, params));
    },
    lt(value, params) {
      return this.check(/* @__PURE__ */ _lt(value, params));
    },
    lte(value, params) {
      return this.check(/* @__PURE__ */ _lte(value, params));
    },
    max(value, params) {
      return this.check(/* @__PURE__ */ _lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(/* @__PURE__ */ _gt(0, params));
    },
    nonnegative(params) {
      return this.check(/* @__PURE__ */ _gte(0, params));
    },
    negative(params) {
      return this.check(/* @__PURE__ */ _lt(0, params));
    },
    nonpositive(params) {
      return this.check(/* @__PURE__ */ _lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(/* @__PURE__ */ _multipleOf(value, params));
    },
    step(value, params) {
      return this.check(/* @__PURE__ */ _multipleOf(value, params));
    },
    finite() {
      return this;
    }
  })
);
function number2(params) {
  return /* @__PURE__ */ _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return /* @__PURE__ */ _int(ZodNumberFormat, params);
}
function float32(params) {
  return /* @__PURE__ */ _float32(ZodNumberFormat, params);
}
function float64(params) {
  return /* @__PURE__ */ _float64(ZodNumberFormat, params);
}
function int32(params) {
  return /* @__PURE__ */ _int32(ZodNumberFormat, params);
}
function uint32(params) {
  return /* @__PURE__ */ _uint32(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => booleanProcessor(inst, ctx, json2, params);
});
function boolean2(params) {
  return /* @__PURE__ */ _boolean(ZodBoolean, params);
}
var ZodBigInt = /* @__PURE__ */ $constructor(
  "ZodBigInt",
  (inst, def) => {
    $ZodBigInt.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json2, params) => bigintProcessor(inst, ctx, json2, params);
  },
  /* @__PURE__ */ util_exports.derived({
    minValue: (inst) => aggregateChecks(inst).minimum ?? null,
    maxValue: (inst) => aggregateChecks(inst).maximum ?? null,
    format: (inst) => aggregateChecks(inst).format ?? null
  }, {
    gte(value, params) {
      return this.check(/* @__PURE__ */ _gte(value, params));
    },
    min(value, params) {
      return this.check(/* @__PURE__ */ _gte(value, params));
    },
    gt(value, params) {
      return this.check(/* @__PURE__ */ _gt(value, params));
    },
    lt(value, params) {
      return this.check(/* @__PURE__ */ _lt(value, params));
    },
    lte(value, params) {
      return this.check(/* @__PURE__ */ _lte(value, params));
    },
    max(value, params) {
      return this.check(/* @__PURE__ */ _lte(value, params));
    },
    positive(params) {
      return this.check(/* @__PURE__ */ _gt(BigInt(0), params));
    },
    negative(params) {
      return this.check(/* @__PURE__ */ _lt(BigInt(0), params));
    },
    nonpositive(params) {
      return this.check(/* @__PURE__ */ _lte(BigInt(0), params));
    },
    nonnegative(params) {
      return this.check(/* @__PURE__ */ _gte(BigInt(0), params));
    },
    multipleOf(value, params) {
      return this.check(/* @__PURE__ */ _multipleOf(value, params));
    }
  })
);
function bigint2(params) {
  return /* @__PURE__ */ _bigint(ZodBigInt, params);
}
var ZodBigIntFormat = /* @__PURE__ */ $constructor("ZodBigIntFormat", (inst, def) => {
  $ZodBigIntFormat.init(inst, def);
  ZodBigInt.init(inst, def);
});
function int64(params) {
  return /* @__PURE__ */ _int64(ZodBigIntFormat, params);
}
function uint64(params) {
  return /* @__PURE__ */ _uint64(ZodBigIntFormat, params);
}
var ZodSymbol = /* @__PURE__ */ $constructor("ZodSymbol", (inst, def) => {
  $ZodSymbol.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => symbolProcessor(inst, ctx, json2, params);
});
function symbol(params) {
  return /* @__PURE__ */ _symbol(ZodSymbol, params);
}
var ZodUndefined = /* @__PURE__ */ $constructor("ZodUndefined", (inst, def) => {
  $ZodUndefined.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => undefinedProcessor(inst, ctx, json2, params);
});
function _undefined3(params) {
  return /* @__PURE__ */ _undefined2(ZodUndefined, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => nullProcessor(inst, ctx, json2, params);
});
function _null3(params) {
  return /* @__PURE__ */ _null2(ZodNull, params);
}
var ZodAny = /* @__PURE__ */ $constructor("ZodAny", (inst, def) => {
  $ZodAny.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => anyProcessor(inst, ctx, json2, params);
});
function any() {
  return /* @__PURE__ */ _any(ZodAny);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => unknownProcessor(inst, ctx, json2, params);
});
function unknown() {
  return /* @__PURE__ */ _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => neverProcessor(inst, ctx, json2, params);
});
function never(params) {
  return /* @__PURE__ */ _never(ZodNever, params);
}
var ZodVoid = /* @__PURE__ */ $constructor("ZodVoid", (inst, def) => {
  $ZodVoid.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => voidProcessor(inst, ctx, json2, params);
});
function _void2(params) {
  return /* @__PURE__ */ _void(ZodVoid, params);
}
var ZodDate = /* @__PURE__ */ $constructor(
  "ZodDate",
  (inst, def) => {
    $ZodDate.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json2, params) => dateProcessor(inst, ctx, json2, params);
    inst.min = (value, params) => inst.check(/* @__PURE__ */ _gte(value, params));
    inst.max = (value, params) => inst.check(/* @__PURE__ */ _lte(value, params));
  },
  /* @__PURE__ */ util_exports.derived({
    minDate: (inst) => {
      const { minimum } = aggregateChecks(inst);
      return minimum ? new Date(minimum) : null;
    },
    maxDate: (inst) => {
      const { maximum } = aggregateChecks(inst);
      return maximum ? new Date(maximum) : null;
    }
  }, {})
);
function date2(params) {
  return /* @__PURE__ */ _date(ZodDate, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => arrayProcessor(inst, ctx, json2, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(/* @__PURE__ */ _minLength(n, params));
  },
  nonempty(params) {
    return this.check(/* @__PURE__ */ _minLength(1, params));
  },
  max(n, params) {
    return this.check(/* @__PURE__ */ _maxLength(n, params));
  },
  length(n, params) {
    return this.check(/* @__PURE__ */ _length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return /* @__PURE__ */ _array(ZodArray, element, params);
}
function keyof(schema) {
  const shape = schema._zod.def.shape;
  return _enum(Object.keys(shape));
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => objectProcessor(inst, ctx, json2, params);
  util_exports.installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: void 0 }));
  },
  extend(incoming) {
    return util_exports.extend(this, incoming);
  },
  safeExtend(incoming) {
    return util_exports.safeExtend(this, incoming);
  },
  merge(other) {
    return util_exports.merge(this, other);
  },
  pick(mask) {
    return util_exports.pick(this, mask);
  },
  omit(mask) {
    return util_exports.omit(this, mask);
  },
  partial(...args) {
    return util_exports.partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return util_exports.partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return util_exports.required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...util_exports.normalizeParams(params)
  };
  return new ZodObject(def);
}
function strictObject(shape, params) {
  return new ZodObject({
    type: "object",
    shape,
    catchall: never(),
    ...util_exports.normalizeParams(params)
  });
}
function looseObject(shape, params) {
  return new ZodObject({
    type: "object",
    shape,
    catchall: unknown(),
    ...util_exports.normalizeParams(params)
  });
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => unionProcessor(inst, ctx, json2, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...util_exports.normalizeParams(params)
  });
}
var ZodXor = /* @__PURE__ */ $constructor("ZodXor", (inst, def) => {
  ZodUnion.init(inst, def);
  $ZodXor.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => unionProcessor(inst, ctx, json2, params);
  inst.options = def.options;
});
function xor(options, params) {
  return new ZodXor({
    type: "union",
    options,
    inclusive: false,
    ...util_exports.normalizeParams(params)
  });
}
var ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("ZodDiscriminatedUnion", (inst, def) => {
  ZodUnion.init(inst, def);
  $ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
  return new ZodDiscriminatedUnion({
    type: "union",
    options,
    discriminator,
    ...util_exports.normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => intersectionProcessor(inst, ctx, json2, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodTuple = /* @__PURE__ */ $constructor("ZodTuple", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTuple.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => tupleProcessor(inst, ctx, json2, params);
}, {
  rest(rest) {
    return this.clone({
      ...this._zod.def,
      rest
    });
  },
  partial() {
    const def = this._zod.def;
    if (def.checks?.length)
      throw new Error(".partial() cannot be used on tuple schemas containing refinements");
    return this.clone({
      ...def,
      items: def.items.map((item2) => new ZodOptional({ type: "optional", innerType: item2 }))
    });
  }
});
function tuple(items, _paramsOrRest, _params) {
  const hasRest = _paramsOrRest instanceof $ZodType;
  const params = hasRest ? _params : _paramsOrRest;
  const rest = hasRest ? _paramsOrRest : null;
  return new ZodTuple({
    type: "tuple",
    items,
    rest,
    ...util_exports.normalizeParams(params)
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => recordProcessor(inst, ctx, json2, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...util_exports.normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...util_exports.normalizeParams(params)
  });
}
function partialRecord(keyType, valueType, params) {
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...util_exports.normalizeParams(params),
    partial: true
  });
}
function looseRecord(keyType, valueType, params) {
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    mode: "loose",
    ...util_exports.normalizeParams(params)
  });
}
var ZodMap = /* @__PURE__ */ $constructor("ZodMap", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodMap.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => mapProcessor(inst, ctx, json2, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
  inst.min = (...args) => inst.check(/* @__PURE__ */ _minSize(...args));
  inst.nonempty = (params) => inst.check(/* @__PURE__ */ _minSize(1, params));
  inst.max = (...args) => inst.check(/* @__PURE__ */ _maxSize(...args));
  inst.size = (...args) => inst.check(/* @__PURE__ */ _size(...args));
});
function map(keyType, valueType, params) {
  return new ZodMap({
    type: "map",
    keyType,
    valueType,
    ...util_exports.normalizeParams(params)
  });
}
var ZodSet = /* @__PURE__ */ $constructor("ZodSet", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodSet.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => setProcessor(inst, ctx, json2, params);
  inst.min = (...args) => inst.check(/* @__PURE__ */ _minSize(...args));
  inst.nonempty = (params) => inst.check(/* @__PURE__ */ _minSize(1, params));
  inst.max = (...args) => inst.check(/* @__PURE__ */ _maxSize(...args));
  inst.size = (...args) => inst.check(/* @__PURE__ */ _size(...args));
});
function set(valueType, params) {
  return new ZodSet({
    type: "set",
    valueType,
    ...util_exports.normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => enumProcessor(inst, ctx, json2, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...util_exports.normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...util_exports.normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...util_exports.normalizeParams(params)
  });
}
function nativeEnum(entries, params) {
  return new ZodEnum({
    type: "enum",
    entries,
    ...util_exports.normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => literalProcessor(inst, ctx, json2, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...util_exports.normalizeParams(params)
  });
}
var ZodFile = /* @__PURE__ */ $constructor("ZodFile", (inst, def) => {
  $ZodFile.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => fileProcessor(inst, ctx, json2, params);
  inst.min = (size, params) => inst.check(/* @__PURE__ */ _minSize(size, params));
  inst.max = (size, params) => inst.check(/* @__PURE__ */ _maxSize(size, params));
  inst.mime = (types, params) => inst.check(/* @__PURE__ */ _mime(Array.isArray(types) ? types : [types], params));
});
function file(params) {
  return /* @__PURE__ */ _file(ZodFile, params);
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => transformProcessor(inst, ctx, json2, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(util_exports.issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(util_exports.issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => optionalProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => optionalProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => nullableProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
function nullish2(innerType) {
  return optional(nullable(innerType));
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => defaultProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => prefaultProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => nonoptionalProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...util_exports.normalizeParams(params)
  });
}
var ZodSuccess = /* @__PURE__ */ $constructor("ZodSuccess", (inst, def) => {
  $ZodSuccess.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => successProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function success(innerType) {
  return new ZodSuccess({
    type: "success",
    innerType
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => catchProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : util_exports.constantCatch(catchValue)
  });
}
var ZodNaN = /* @__PURE__ */ $constructor("ZodNaN", (inst, def) => {
  $ZodNaN.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => nanProcessor(inst, ctx, json2, params);
});
function nan(params) {
  return /* @__PURE__ */ _nan(ZodNaN, params);
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => pipeProcessor(inst, ctx, json2, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
    // ...util.normalizeParams(params),
  });
}
var ZodCodec = /* @__PURE__ */ $constructor("ZodCodec", (inst, def) => {
  ZodPipe.init(inst, def);
  $ZodCodec.init(inst, def);
});
function codec(in_, out, params) {
  return new ZodCodec({
    type: "pipe",
    in: in_,
    out,
    transform: params.decode,
    reverseTransform: params.encode
  });
}
function invertCodec(codec2) {
  const def = codec2._zod.def;
  return new ZodCodec({
    type: "pipe",
    in: def.out,
    out: def.in,
    transform: def.reverseTransform,
    reverseTransform: def.transform
  });
}
var ZodPreprocess = /* @__PURE__ */ $constructor("ZodPreprocess", (inst, def) => {
  ZodPipe.init(inst, def);
  $ZodPreprocess.init(inst, def);
});
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => readonlyProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodTemplateLiteral = /* @__PURE__ */ $constructor("ZodTemplateLiteral", (inst, def) => {
  $ZodTemplateLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => templateLiteralProcessor(inst, ctx, json2, params);
});
function templateLiteral(parts, params) {
  return new ZodTemplateLiteral({
    type: "template_literal",
    parts,
    ...util_exports.normalizeParams(params)
  });
}
var ZodLazy = /* @__PURE__ */ $constructor("ZodLazy", (inst, def) => {
  $ZodLazy.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => lazyProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.getter();
});
function lazy(getter) {
  return new ZodLazy({
    type: "lazy",
    getter
  });
}
var ZodPromise = /* @__PURE__ */ $constructor("ZodPromise", (inst, def) => {
  $ZodPromise.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => promiseProcessor(inst, ctx, json2, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function promise(innerType) {
  return new ZodPromise({
    type: "promise",
    innerType
  });
}
var ZodFunction = /* @__PURE__ */ $constructor("ZodFunction", (inst, def) => {
  $ZodFunction.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => functionProcessor(inst, ctx, json2, params);
});
function _function(params) {
  return new ZodFunction({
    type: "function",
    input: Array.isArray(params?.input) ? tuple(params?.input) : params?.input ?? array(unknown()),
    output: params?.output ?? unknown()
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json2, params) => customProcessor(inst, ctx, json2, params);
});
function check(fn) {
  const ch = new $ZodCheck({
    check: "custom"
    // ...util.normalizeParams(params),
  });
  ch._zod.check = fn;
  return ch;
}
function custom(fn, _params) {
  return /* @__PURE__ */ _custom(ZodCustom, fn ?? (() => true), _params);
}
function refine(fn, _params = {}) {
  return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return /* @__PURE__ */ _superRefine(fn, params);
}
var describe2 = describe;
var meta2 = meta;
var ZodInstanceOf = /* @__PURE__ */ $constructor("ZodInstanceOf", (inst, def) => {
  ZodCustom.init(inst, def);
}, {
  properties(shape, params) {
    return this.check(/* @__PURE__ */ _properties(shape, params));
  }
});
function _instanceof(cls, params = {}) {
  const inst = new ZodInstanceOf({
    type: "custom",
    check: "custom",
    fn: (data) => data instanceof cls,
    abort: true,
    ...util_exports.normalizeParams(params)
  });
  inst._zod.bag.Class = cls;
  inst._zod.check = (payload) => {
    if (!(payload.value instanceof cls)) {
      payload.issues.push({
        code: "invalid_type",
        expected: cls.name,
        input: payload.value,
        inst,
        path: [...inst._zod.def.path ?? []]
      });
    }
  };
  return inst;
}
var stringbool = (...args) => /* @__PURE__ */ _stringbool({
  Codec: ZodCodec,
  Boolean: ZodBoolean,
  String: ZodString
}, ...args);
function json(params) {
  const jsonSchema = lazy(() => {
    return union([string2(params), number2(), boolean2(), _null3(), array(jsonSchema), record(string2(), jsonSchema)]);
  });
  return jsonSchema;
}
function preprocess(fn, schema) {
  return new ZodPreprocess({
    type: "pipe",
    in: transform(fn),
    out: schema
  });
}
var iso_exports = {};
__export(iso_exports, {
  ZodISODate: () => ZodISODate,
  ZodISODateTime: () => ZodISODateTime,
  ZodISODuration: () => ZodISODuration,
  ZodISOTime: () => ZodISOTime,
  date: () => date3,
  datetime: () => datetime2,
  duration: () => duration2,
  time: () => time2
});
function datetime2(params) {
  return /* @__PURE__ */ _isoDateTime(ZodISODateTime, params);
}
function date3(params) {
  return /* @__PURE__ */ _isoDate(ZodISODate, params);
}
function time2(params) {
  return /* @__PURE__ */ _isoTime(ZodISOTime, params);
}
function duration2(params) {
  return /* @__PURE__ */ _isoDuration(ZodISODuration, params);
}
var z = {
  ...schemas_exports2,
  ...checks_exports2,
  iso: iso_exports
};
var RECOGNIZED_KEYS = /* @__PURE__ */ new Set([
  // Schema identification
  "$schema",
  "$ref",
  "$defs",
  "definitions",
  // Core schema keywords
  "$id",
  "id",
  "$comment",
  "$anchor",
  "$vocabulary",
  "$dynamicRef",
  "$dynamicAnchor",
  // Type
  "type",
  "enum",
  "const",
  // Composition
  "anyOf",
  "oneOf",
  "allOf",
  "not",
  // Object
  "properties",
  "required",
  "additionalProperties",
  "patternProperties",
  "propertyNames",
  "minProperties",
  "maxProperties",
  // Array
  "items",
  "prefixItems",
  "additionalItems",
  "minItems",
  "maxItems",
  "uniqueItems",
  "contains",
  "minContains",
  "maxContains",
  // String
  "minLength",
  "maxLength",
  "pattern",
  "format",
  // Number
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  // Already handled metadata
  "description",
  "default",
  // Content
  "contentEncoding",
  "contentMediaType",
  "contentSchema",
  // Unsupported (error-throwing)
  "unevaluatedItems",
  "unevaluatedProperties",
  "if",
  "then",
  "else",
  "dependentSchemas",
  "dependentRequired",
  // OpenAPI
  "nullable",
  "readOnly"
]);
function detectVersion(schema, defaultTarget) {
  const $schema = schema.$schema;
  if ($schema === "https://json-schema.org/draft/2020-12/schema") {
    return "draft-2020-12";
  }
  if ($schema === "http://json-schema.org/draft-07/schema#") {
    return "draft-7";
  }
  if ($schema === "http://json-schema.org/draft-04/schema#") {
    return "draft-4";
  }
  return defaultTarget ?? "draft-2020-12";
}
function applyMinItems(items, minItems) {
  return items.map((item2, index) => index < minItems ? item2 : item2.optional());
}
function decodeJSONPointerSegment(segment) {
  return segment.replace(/~1/g, "/").replace(/~0/g, "~");
}
function resolveRef(ref, ctx) {
  if (!ref.startsWith("#")) {
    throw new Error("External $ref is not supported, only local refs (#/...) are allowed");
  }
  const path = ref.slice(1).split("/").filter(Boolean);
  if (path.length === 0) {
    return ctx.rootSchema;
  }
  const defsKey = ctx.version === "draft-2020-12" ? "$defs" : "definitions";
  if (path[0] === defsKey) {
    const key = path[1] === void 0 ? void 0 : decodeJSONPointerSegment(path[1]);
    if (!key || !ctx.defs[key]) {
      throw new Error(`Reference not found: ${ref}`);
    }
    return ctx.defs[key];
  }
  throw new Error(`Reference not found: ${ref}`);
}
function checkObjectGuards(objectSchema, guards) {
  const guard = z.transform((value) => value).check((payload) => {
    const value = payload.value;
    if (typeof value !== "object" || value === null || Array.isArray(value))
      return;
    const keys = Object.getOwnPropertyNames(value);
    if (guards.minProperties !== void 0 && keys.length < guards.minProperties) {
      payload.issues.push({
        origin: "object",
        code: "too_small",
        minimum: guards.minProperties,
        inclusive: true,
        message: `Too small: expected object to have >=${guards.minProperties} properties`,
        input: value,
        inst: objectSchema,
        continue: true
      });
    }
    if (guards.maxProperties !== void 0 && keys.length > guards.maxProperties) {
      payload.issues.push({
        origin: "object",
        code: "too_big",
        maximum: guards.maxProperties,
        inclusive: true,
        message: `Too big: expected object to have <=${guards.maxProperties} properties`,
        input: value,
        inst: objectSchema,
        continue: true
      });
    }
    if (guards.keySchema) {
      for (const key of keys) {
        const result = guards.keySchema.safeParse(key);
        if (result.success)
          continue;
        payload.issues.push({
          code: "invalid_key",
          origin: "record",
          issues: result.error.issues,
          input: key,
          path: [key],
          continue: true
        });
      }
    }
  });
  return guard.pipe(objectSchema);
}
function canonicalKey(value, seen) {
  if (value === null)
    return "z";
  const type = typeof value;
  if (type !== "object") {
    if (type === "number" && Number.isNaN(value))
      return null;
    const raw = String(value);
    return `${type[0]}${raw.length}:${raw}`;
  }
  if (seen.has(value))
    return null;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const parts2 = [];
      for (const item2 of value) {
        const key = canonicalKey(item2, seen);
        if (key === null)
          return null;
        parts2.push(key);
      }
      return `a${parts2.length}:[${parts2.join(",")}]`;
    }
    const keys = Object.keys(value).sort();
    const parts = [];
    for (const k of keys) {
      const key = canonicalKey(value[k], seen);
      if (key === null)
        return null;
      parts.push(`${k.length}:${k}=${key}`);
    }
    return `o${parts.length}:{${parts.join(",")}}`;
  } finally {
    seen.delete(value);
  }
}
var SCHEMA_KEYWORDS = /* @__PURE__ */ new Set([
  "items",
  "prefixItems",
  "additionalItems",
  "additionalProperties",
  "contains",
  "propertyNames",
  "not",
  "if",
  "then",
  "else",
  "allOf",
  "anyOf",
  "oneOf",
  "unevaluatedItems",
  "unevaluatedProperties",
  "contentSchema"
]);
var SCHEMA_MAP_KEYWORDS = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "dependentSchemas",
  "dependencies",
  "$defs",
  "definitions"
]);
function containsRef(value) {
  if (typeof value !== "object" || value === null)
    return false;
  if (Array.isArray(value))
    return value.some(containsRef);
  if (typeof value.$ref === "string")
    return true;
  return Object.entries(value).some(([key, sub]) => {
    if (SCHEMA_KEYWORDS.has(key))
      return containsRef(sub);
    if (!SCHEMA_MAP_KEYWORDS.has(key) || typeof sub !== "object" || sub === null)
      return false;
    return Object.values(sub).some(containsRef);
  });
}
function plural(n) {
  return n === 1 ? "element" : "elements";
}
function checkArrayGuards(arraySchema, guards) {
  const guard = z.transform((value) => value).check((payload) => {
    const items = payload.value;
    if (!Array.isArray(items))
      return;
    if (guards.uniqueItems === true) {
      const firstSeen = /* @__PURE__ */ new Map();
      for (let i = 0; i < items.length; i++) {
        const key = canonicalKey(items[i], /* @__PURE__ */ new Set());
        if (key === null)
          continue;
        const first2 = firstSeen.get(key);
        if (first2 === void 0) {
          firstSeen.set(key, i);
          continue;
        }
        payload.issues.push({
          code: "custom",
          message: `Array items must be unique: element at index ${i} duplicates the one at index ${first2}`,
          input: items,
          path: [i],
          continue: true
        });
      }
    }
    if (guards.containsSchema) {
      const minContains = guards.minContains ?? 1;
      const ceiling = guards.maxContains !== void 0 ? guards.maxContains + 1 : Number.POSITIVE_INFINITY;
      let matches2 = 0;
      for (const item2 of items) {
        if (guards.containsSchema.safeParse(item2).success && ++matches2 >= ceiling)
          break;
      }
      if (matches2 < minContains) {
        payload.issues.push({
          code: "custom",
          message: `Array must contain at least ${minContains} matching ${plural(minContains)}; found ${matches2}`,
          input: items,
          continue: true
        });
      }
      if (guards.maxContains !== void 0 && matches2 > guards.maxContains) {
        payload.issues.push({
          code: "custom",
          message: `Array must contain at most ${guards.maxContains} matching ${plural(guards.maxContains)}`,
          input: items,
          continue: true
        });
      }
    }
  });
  return guard.pipe(arraySchema);
}
function getTupleRest(restSchema, ctx) {
  if (restSchema === false) {
    return void 0;
  }
  if (restSchema === void 0 || restSchema === true) {
    return z.any();
  }
  return convertSchema(restSchema, ctx);
}
var fullTime = /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
function convertBaseSchema(schema, ctx) {
  if (schema.not !== void 0) {
    if (typeof schema.not === "object" && Object.keys(schema.not).length === 0) {
      return z.never();
    }
    throw new Error("not is not supported in Zod (except { not: {} } for never)");
  }
  if (schema.unevaluatedItems !== void 0) {
    throw new Error("unevaluatedItems is not supported");
  }
  if (schema.unevaluatedProperties !== void 0) {
    throw new Error("unevaluatedProperties is not supported");
  }
  if (schema.if !== void 0 || schema.then !== void 0 || schema.else !== void 0) {
    throw new Error("Conditional schemas (if/then/else) are not supported");
  }
  if (schema.dependentSchemas !== void 0 || schema.dependentRequired !== void 0) {
    throw new Error("dependentSchemas and dependentRequired are not supported");
  }
  if (schema.$ref) {
    const refPath = schema.$ref;
    if (ctx.refs.has(refPath)) {
      return ctx.refs.get(refPath);
    }
    if (ctx.processing.has(refPath)) {
      return z.lazy(() => {
        if (!ctx.refs.has(refPath)) {
          throw new Error(`Circular reference not resolved: ${refPath}`);
        }
        return ctx.refs.get(refPath);
      });
    }
    ctx.processing.add(refPath);
    const resolved = resolveRef(refPath, ctx);
    const zodSchema2 = convertSchema(resolved, ctx);
    ctx.refs.set(refPath, zodSchema2);
    ctx.processing.delete(refPath);
    return zodSchema2;
  }
  if (schema.enum !== void 0) {
    const enumValues = schema.enum;
    if (ctx.version === "openapi-3.0" && schema.nullable === true && enumValues.length === 1 && enumValues[0] === null) {
      return z.null();
    }
    if (enumValues.length === 0) {
      return z.never();
    }
    if (enumValues.length === 1) {
      return z.literal(enumValues[0]);
    }
    if (enumValues.every((v) => typeof v === "string")) {
      return z.enum(enumValues);
    }
    const literalSchemas = enumValues.map((v) => z.literal(v));
    if (literalSchemas.length < 2) {
      return literalSchemas[0];
    }
    return z.union([literalSchemas[0], literalSchemas[1], ...literalSchemas.slice(2)]);
  }
  if (schema.const !== void 0) {
    return z.literal(schema.const);
  }
  const type = schema.type;
  if (Array.isArray(type)) {
    const typeSchemas = type.map((t) => {
      const typeSchema = { ...schema, type: t };
      return convertBaseSchema(typeSchema, ctx);
    });
    if (typeSchemas.length === 0) {
      return z.never();
    }
    if (typeSchemas.length === 1) {
      return typeSchemas[0];
    }
    return z.union(typeSchemas);
  }
  if (!type) {
    return z.any();
  }
  let zodSchema;
  switch (type) {
    case "string": {
      let stringSchema = z.string();
      if (schema.format) {
        const format = schema.format;
        if (format === "email") {
          stringSchema = stringSchema.check(z.email());
        } else if (format === "uri" || format === "uri-reference") {
          stringSchema = stringSchema.check(z.url());
        } else if (format === "uuid" || format === "guid") {
          stringSchema = stringSchema.check(z.uuid());
        } else if (format === "date-time") {
          stringSchema = stringSchema.check(z.iso.datetime({ offset: true }));
        } else if (format === "date") {
          stringSchema = stringSchema.check(z.iso.date());
        } else if (format === "time") {
          stringSchema = stringSchema.check(z.regex(fullTime));
        } else if (format === "duration") {
          stringSchema = stringSchema.check(z.iso.duration());
        } else if (format === "hostname") {
          stringSchema = stringSchema.check(z.hostname());
        } else if (format === "ipv4") {
          stringSchema = stringSchema.check(z.ipv4());
        } else if (format === "ipv6") {
          stringSchema = stringSchema.check(z.ipv6());
        } else if (format === "mac") {
          stringSchema = stringSchema.check(z.mac());
        } else if (format === "cidr") {
          stringSchema = stringSchema.check(z.cidrv4());
        } else if (format === "cidr-v6") {
          stringSchema = stringSchema.check(z.cidrv6());
        } else if (format === "base64") {
          stringSchema = stringSchema.check(z.base64());
        } else if (format === "base64url") {
          stringSchema = stringSchema.check(z.base64url());
        } else if (format === "e164") {
          stringSchema = stringSchema.check(z.e164());
        } else if (format === "credit_card") {
          stringSchema = stringSchema.check(z.creditCard());
        } else if (format === "iban") {
          stringSchema = stringSchema.check(z.iban());
        } else if (format === "jwt") {
          stringSchema = stringSchema.check(z.jwt());
        } else if (format === "emoji") {
          stringSchema = stringSchema.check(z.emoji());
        } else if (format === "nanoid") {
          stringSchema = stringSchema.check(z.nanoid());
        } else if (format === "cuid") {
          stringSchema = stringSchema.check(z.cuid());
        } else if (format === "cuid2") {
          stringSchema = stringSchema.check(z.cuid2());
        } else if (format === "ulid") {
          stringSchema = stringSchema.check(z.ulid());
        } else if (format === "xid") {
          stringSchema = stringSchema.check(z.xid());
        } else if (format === "ksuid") {
          stringSchema = stringSchema.check(z.ksuid());
        }
      }
      if (typeof schema.minLength === "number") {
        stringSchema = stringSchema.min(schema.minLength);
      }
      if (typeof schema.maxLength === "number") {
        stringSchema = stringSchema.max(schema.maxLength);
      }
      if (schema.pattern) {
        stringSchema = stringSchema.regex(new RegExp(schema.pattern));
      }
      zodSchema = stringSchema;
      break;
    }
    case "number":
    case "integer": {
      let numberSchema = type === "integer" ? z.number().int() : z.number();
      if (typeof schema.minimum === "number" && schema.exclusiveMinimum !== true) {
        numberSchema = numberSchema.min(schema.minimum);
      }
      if (typeof schema.maximum === "number" && schema.exclusiveMaximum !== true) {
        numberSchema = numberSchema.max(schema.maximum);
      }
      if (typeof schema.exclusiveMinimum === "number") {
        numberSchema = numberSchema.gt(schema.exclusiveMinimum);
      } else if (schema.exclusiveMinimum === true && typeof schema.minimum === "number") {
        numberSchema = numberSchema.gt(schema.minimum);
      }
      if (typeof schema.exclusiveMaximum === "number") {
        numberSchema = numberSchema.lt(schema.exclusiveMaximum);
      } else if (schema.exclusiveMaximum === true && typeof schema.maximum === "number") {
        numberSchema = numberSchema.lt(schema.maximum);
      }
      if (typeof schema.multipleOf === "number") {
        numberSchema = numberSchema.multipleOf(schema.multipleOf);
      }
      zodSchema = numberSchema;
      break;
    }
    case "boolean": {
      zodSchema = z.boolean();
      break;
    }
    case "null": {
      zodSchema = z.null();
      break;
    }
    case "object": {
      const shape = {};
      const properties = schema.properties || {};
      const requiredSet = new Set(schema.required || []);
      const additionalSchema = typeof schema.additionalProperties === "object" ? convertSchema(schema.additionalProperties, ctx) : void 0;
      for (const [key, propSchema] of Object.entries(properties)) {
        const propZodSchema = convertSchema(propSchema, ctx);
        assignProp(shape, key, requiredSet.has(key) ? propZodSchema : propZodSchema.optional());
      }
      if (schema.patternProperties) {
        const patternProps = schema.patternProperties;
        const patternKeys = Object.keys(patternProps);
        const looseRecords = [];
        for (const pattern of patternKeys) {
          const patternValue = convertSchema(patternProps[pattern], ctx);
          const keySchema = z.string().regex(new RegExp(pattern));
          looseRecords.push(z.looseRecord(keySchema, patternValue));
        }
        const schemasToIntersect = [];
        if (Object.keys(shape).length > 0) {
          schemasToIntersect.push(z.object(shape).passthrough());
        }
        schemasToIntersect.push(...looseRecords);
        if (schemasToIntersect.length === 0) {
          zodSchema = z.object({}).passthrough();
        } else if (schemasToIntersect.length === 1) {
          zodSchema = schemasToIntersect[0];
        } else {
          let result = z.intersection(schemasToIntersect[0], schemasToIntersect[1]);
          for (let i = 2; i < schemasToIntersect.length; i++) {
            result = z.intersection(result, schemasToIntersect[i]);
          }
          zodSchema = result;
        }
        if (schema.additionalProperties === false) {
          const propertyKeys = Object.keys(shape);
          const patterns = patternKeys.map((p) => new RegExp(p));
          const basePatternSchema = zodSchema;
          zodSchema = zodSchema.check((payload) => {
            if (!isPlainObject(payload.value))
              return;
            const unrecognized = [];
            for (const key of Object.keys(payload.value)) {
              if (propertyKeys.includes(key))
                continue;
              if (patterns.some((regex) => regex.test(key)))
                continue;
              unrecognized.push(key);
            }
            if (unrecognized.length) {
              payload.issues.push({
                code: "unrecognized_keys",
                keys: unrecognized,
                input: payload.value,
                inst: basePatternSchema
              });
            }
          });
        }
      } else {
        const objectSchema = z.object(shape);
        if (schema.additionalProperties === false) {
          zodSchema = objectSchema.strict();
        } else if (additionalSchema) {
          zodSchema = objectSchema.catchall(additionalSchema);
        } else {
          zodSchema = objectSchema.passthrough();
        }
      }
      const hasKeyGuard = schema.propertyNames !== void 0 && schema.propertyNames !== true;
      const minProperties = typeof schema.minProperties === "number" ? schema.minProperties : void 0;
      const maxProperties = typeof schema.maxProperties === "number" ? schema.maxProperties : void 0;
      if (hasKeyGuard || minProperties !== void 0 || maxProperties !== void 0) {
        let keySchema;
        if (hasKeyGuard) {
          const keyJSONSchema = typeof schema.propertyNames === "object" && schema.propertyNames.type === void 0 ? { type: "string", ...schema.propertyNames } : schema.propertyNames;
          keySchema = convertSchema(keyJSONSchema, ctx);
        }
        zodSchema = checkObjectGuards(zodSchema, { keySchema, minProperties, maxProperties });
      }
      break;
    }
    case "array": {
      const prefixItems = schema.prefixItems;
      const items = schema.items;
      if (prefixItems && Array.isArray(prefixItems)) {
        const minItems = typeof schema.minItems === "number" ? schema.minItems : 0;
        const tupleItems = prefixItems.map((item2) => convertSchema(item2, ctx));
        const positionalItems = applyMinItems(tupleItems, minItems);
        const rest = !Array.isArray(items) ? getTupleRest(items, ctx) : void 0;
        const tupleSchema = z.tuple(positionalItems);
        zodSchema = rest ? tupleSchema.rest(rest) : tupleSchema;
        if (typeof schema.minItems === "number") {
          zodSchema = zodSchema.check(z.minLength(schema.minItems));
        }
        if (typeof schema.maxItems === "number") {
          zodSchema = zodSchema.check(z.maxLength(schema.maxItems));
        }
      } else if (Array.isArray(items)) {
        const minItems = typeof schema.minItems === "number" ? schema.minItems : 0;
        const tupleItems = items.map((item2) => convertSchema(item2, ctx));
        const positionalItems = applyMinItems(tupleItems, minItems);
        const rest = getTupleRest(schema.additionalItems, ctx);
        const tupleSchema = z.tuple(positionalItems);
        zodSchema = rest ? tupleSchema.rest(rest) : tupleSchema;
        if (typeof schema.minItems === "number") {
          zodSchema = zodSchema.check(z.minLength(schema.minItems));
        }
        if (typeof schema.maxItems === "number") {
          zodSchema = zodSchema.check(z.maxLength(schema.maxItems));
        }
      } else if (items !== void 0) {
        const element = convertSchema(items, ctx);
        let arraySchema = z.array(element);
        if (typeof schema.minItems === "number") {
          arraySchema = arraySchema.min(schema.minItems);
        }
        if (typeof schema.maxItems === "number") {
          arraySchema = arraySchema.max(schema.maxItems);
        }
        zodSchema = arraySchema;
      } else {
        zodSchema = z.array(z.any());
      }
      if (schema.uniqueItems === true || schema.contains !== void 0) {
        zodSchema = checkArrayGuards(zodSchema, {
          uniqueItems: schema.uniqueItems === true,
          containsSchema: schema.contains !== void 0 ? convertSchema(schema.contains, ctx) : void 0,
          minContains: typeof schema.minContains === "number" ? schema.minContains : void 0,
          maxContains: typeof schema.maxContains === "number" ? schema.maxContains : void 0
        });
      }
      break;
    }
    default:
      throw new Error(`Unsupported type: ${type}`);
  }
  return zodSchema;
}
function convertSchema(schema, ctx) {
  if (typeof schema === "boolean") {
    return schema ? z.any() : z.never();
  }
  let baseSchema = convertBaseSchema(schema, ctx);
  const hasExplicitType = schema.type || schema.enum !== void 0 || schema.const !== void 0;
  if (schema.anyOf && Array.isArray(schema.anyOf)) {
    const options = schema.anyOf.map((s) => convertSchema(s, ctx));
    const anyOfUnion = z.union(options);
    baseSchema = hasExplicitType ? z.intersection(baseSchema, anyOfUnion) : anyOfUnion;
  }
  if (schema.oneOf && Array.isArray(schema.oneOf)) {
    const options = schema.oneOf.map((s) => convertSchema(s, ctx));
    const oneOfUnion = z.xor(options);
    baseSchema = hasExplicitType ? z.intersection(baseSchema, oneOfUnion) : oneOfUnion;
  }
  if (schema.allOf && Array.isArray(schema.allOf)) {
    if (schema.allOf.length === 0) {
      baseSchema = hasExplicitType ? baseSchema : z.any();
    } else {
      let result = hasExplicitType ? baseSchema : convertSchema(schema.allOf[0], ctx);
      const startIdx = hasExplicitType ? 0 : 1;
      for (let i = startIdx; i < schema.allOf.length; i++) {
        result = z.intersection(result, convertSchema(schema.allOf[i], ctx));
      }
      baseSchema = result;
    }
  }
  if (schema.nullable === true && ctx.version === "openapi-3.0") {
    baseSchema = z.nullable(baseSchema);
  }
  if (schema.readOnly === true) {
    baseSchema = z.readonly(baseSchema);
  }
  if (schema.default !== void 0) {
    baseSchema = baseSchema.default(schema.default);
  }
  const extraMeta = {};
  const coreMetadataKeys = ["$id", "id", "$comment", "$anchor", "$vocabulary", "$dynamicRef", "$dynamicAnchor"];
  for (const key of coreMetadataKeys) {
    if (key in schema) {
      extraMeta[key] = schema[key];
    }
  }
  const contentMetadataKeys = ["contentEncoding", "contentMediaType", "contentSchema"];
  for (const key of contentMetadataKeys) {
    if (key in schema) {
      extraMeta[key] = schema[key];
    }
  }
  if (schema.type === "object" && schema.$ref === void 0) {
    if (schema.propertyNames !== void 0 && !containsRef(schema.propertyNames)) {
      extraMeta.propertyNames = schema.propertyNames;
    }
    for (const key of ["minProperties", "maxProperties"]) {
      if (schema[key] !== void 0)
        extraMeta[key] = schema[key];
    }
  }
  if (schema.type === "array" && schema.$ref === void 0) {
    if (schema.contains !== void 0 && !containsRef(schema.contains)) {
      extraMeta.contains = schema.contains;
    }
    for (const key of ["uniqueItems", "minContains", "maxContains"]) {
      if (schema[key] !== void 0)
        extraMeta[key] = schema[key];
    }
  }
  for (const key of Object.keys(schema)) {
    if (!RECOGNIZED_KEYS.has(key)) {
      assignProp(extraMeta, key, schema[key]);
    }
  }
  if (Object.keys(extraMeta).length > 0) {
    ctx.registry.add(baseSchema, extraMeta);
  }
  if (schema.description) {
    baseSchema = baseSchema.describe(schema.description);
  }
  return baseSchema;
}
function fromJSONSchema(schema, params) {
  if (typeof schema === "boolean") {
    return schema ? z.any() : z.never();
  }
  let normalized;
  try {
    normalized = JSON.parse(JSON.stringify(schema));
  } catch {
    throw new Error("fromJSONSchema input is not valid JSON (possibly cyclic); use $defs/$ref for recursive schemas");
  }
  const version22 = detectVersion(normalized, params?.defaultTarget);
  const defs = normalized.$defs || normalized.definitions || {};
  const ctx = {
    version: version22,
    defs,
    refs: /* @__PURE__ */ new Map(),
    processing: /* @__PURE__ */ new Set(),
    rootSchema: normalized,
    registry: params?.registry ?? globalRegistry
  };
  return convertSchema(normalized, ctx);
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-T2TMOIKD.js
function pathText(path) {
  if (path.length === 0) return "the value";
  return path.map((part, index) => typeof part === "number" ? `[${part}]` : index === 0 ? String(part) : `.${String(part)}`).join("");
}
function problemsOf(error2) {
  return error2.issues.map((issue2) => `${pathText(issue2.path)}: ${issue2.message}`);
}
function validator(name, schema) {
  let generated;
  const check2 = (value) => {
    const result = schema.safeParse(value);
    return result.success ? { ok: true, value: result.data } : { ok: false, problems: problemsOf(result.error) };
  };
  return {
    name,
    check: check2,
    parse(value) {
      const checked2 = check2(value);
      if (checked2.ok) return checked2.value;
      throw new Error(`${name}: the value breaks the schema:
- ${checked2.problems.join("\n- ")}`);
    },
    jsonSchema() {
      generated ??= toJSONSchema(schema, { target: "draft-2020-12", unrepresentable: "any" });
      return structuredClone(generated);
    }
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-Y2ITSI22.js
var PRIVATE_KEY_BLOCK = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----|$)/g;
var SHAPED = Object.freeze([
  // At a word start, with a key-like tail: 20 or more key characters, letters and digits.
  ["api key", /(?<![A-Za-z0-9_-])sk-[A-Za-z0-9_-]{20,}/g, (match) => /\d/.test(match.slice(3)) && /[A-Za-z]/.test(match.slice(3))],
  ["api key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{10,}/g],
  ["api key", /\bAIza[0-9A-Za-z_-]{30,}/g],
  ["api key", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["api key", /\b(?:AccountKey|SharedAccessKey)=[A-Za-z0-9+/]{20,}={0,2}/g],
  ["token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{8,}/g],
  ["token", /\bgithub_pat_[A-Za-z0-9_]{20,}/g],
  ["token", /\bglpat-[A-Za-z0-9_-]{16,}/g],
  ["token", /\bxox[bpars]-[A-Za-z0-9-]{10,}/g],
  ["token", /\bnpm_[A-Za-z0-9]{30,}/g],
  ["token", /\bhf_[A-Za-z0-9]{30,}/g],
  ["token", /\bdop_v1_[A-Za-z0-9]{40,}/g],
  ["token", /https:\/\/hooks\.slack\.com\/(?:services|workflows|triggers)\/[A-Za-z0-9_/-]{20,}/g],
  ["token", /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g]
]);
var BEARER = /\bBearer\s+([A-Za-z0-9._~+/=-]+)/gi;
var AUTH_HEADER = /\b(?:authorization|x-api-key)\b["']?\s*[:=]\s*(?:"([^"\n]*)"|'([^'\n]*)'|([^\s,;]+(?:[ \t]+[^\s,;]+)?))/gi;
var CONNECTION = /\b[a-z][a-z0-9+.-]*:\/\/([^\s:@/]+):([^\s/]*)@[^\s@/]+/gi;
var CREDENTIAL_KEYS = "api[_-]?key|apikey|access[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token|client[_-]?secret|secret[_-]?key|private[_-]?key|passphrase|password|passwd|pwd|token|secret";
var ASSIGNMENT = new RegExp(
  String.raw`(?<![A-Za-z0-9])([A-Za-z0-9_.-]*?(${CREDENTIAL_KEYS}))["']?((?:[ \t]+(?:is|was))?[ \t]*[:=][ \t]*(?:\r?\n[ \t]*)?)(?:"([^"\n]*)"|'([^'\n]*)'|` + "`([^`\\n]*)`" + String.raw`|([^\s,;&]+))`,
  "gi"
);
var PLACEHOLDER = /^(?:\[[^\]]*\]|<[^>]*>|\{\{.*\}\}|\$\{?[A-Za-z_][\w.]*\}?|%[A-Za-z_]\w*%|\*+|x{3,}|\.{2,}|…|-+|true|false|null|nil|none|undefined|string|str|number|int|bool|required|optional|env|secret|password|token|redacted|placeholder|changeme|example|your[_-]?\w*|(?:process\.env|os\.environ|env)\b.*)$/i;
var JWT_IO_SAMPLE = /eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ|SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c/;
var TOKENISH = /^[A-Za-z0-9._~+/=!@#$%^&*()\-:]+$/;
function documentation(value) {
  const v = String(value ?? "").trim();
  return PLACEHOLDER.test(v) || /example/i.test(v) || /x{4,}/i.test(v) || /<[^>]*>/.test(v) || /\byour[-_][\w-]*here\b/i.test(v) || /\$\{|\{\{/.test(v) || JWT_IO_SAMPLE.test(v) || /[…]|\.{3}$/.test(v);
}
function codeValue(value) {
  const v = String(value ?? "").trim();
  return (
    // `session.accessToken`, `config.secretKey`: identifiers, not a random token with digits in it.
    /^[A-Za-z_$][\w$]*(?:\??\.[A-Za-z_$][\w$]*)+;?$/.test(v) && (v.match(/\d/g) ?? []).length <= 2 || /^(?:await\s+)?[A-Za-z_$][\w$.]*\(/.test(v) || /^(?:~|\.{1,2})?\/[\w./-]*$/.test(v) || /^(?:process\.env|os\.environ|import\.meta\.env)\b/.test(v)
  );
}
function entropy(value) {
  const counts = /* @__PURE__ */ new Map();
  for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1);
  let bits = 0;
  for (const count of counts.values()) {
    const p = count / value.length;
    bits -= p * Math.log2(p);
  }
  return bits;
}
function tokenShaped(value, min = 12) {
  const v = String(value ?? "").trim();
  return v.length >= min && TOKENISH.test(v) && /\d/.test(v) && /[A-Za-z]/.test(v) && entropy(v) >= 3 && !documentation(v) && !codeValue(v);
}
var PROSE_WORDS = new Set(
  "a an the is are was were be been must should shall will can may not no never always every each at least most of to in on for and or with by from via see use uses used set stored managed rotated rotate required policy characters chars minimum maximum change changed expires expire reset same as one this that it its".split(" ")
);
function passphrase(rest) {
  const line = String(rest ?? "").trim();
  if (line.length < 16 || /[.!?]$/.test(line)) return false;
  const words = line.split(/\s+/);
  return words.length >= 3 && words.length <= 8 && words.every((word) => /^[A-Za-z][A-Za-z'-]*$/.test(word) && !PROSE_WORDS.has(word.toLowerCase()));
}
function credentialValue(value, quoted, key, query) {
  const v = String(value ?? "").trim();
  if (!v || documentation(v)) return false;
  if (query) return tokenShaped(v, 16);
  const loose = /^(?:token|secret)$/i.test(key);
  if (quoted) return v.length >= (loose ? 8 : 4) && !/^\d+(?:\.\d+)?$/.test(v) && !/^[A-Za-z_$][\w$.]*\(|^\$\{/.test(v);
  if (codeValue(v) || !TOKENISH.test(v) || /^\d+(?:\.\d+)?$/.test(v)) return false;
  if (v.length < (loose ? 8 : 6)) return false;
  return /\d/.test(v) || /[^A-Za-z0-9]/.test(v) || /.[A-Z]/.test(v);
}
function secretFindings(text8) {
  const value = String(text8 ?? "");
  const findings = [];
  const add = (kind, index, assignment) => {
    findings.push(assignment === void 0 ? { kind, index } : { kind, index, assignment });
  };
  const privateKey = new RegExp(PRIVATE_KEY_BLOCK.source).exec(value);
  if (privateKey) add("private key", privateKey.index);
  for (const [kind, pattern, valid] of SHAPED) {
    for (const match of value.matchAll(pattern)) if (!documentation(match[0]) && (!valid || valid(match[0]))) add(kind, match.index);
  }
  for (const match of value.matchAll(BEARER)) if (tokenShaped(match[1])) add("token", match.index);
  for (const match of value.matchAll(AUTH_HEADER)) {
    const v = String(match[1] ?? match[2] ?? match[3] ?? "").trim().replace(/^(?:Bearer|Basic|Token|Bot)\s+/i, "");
    if (tokenShaped(v)) add("token", match.index);
  }
  for (const match of value.matchAll(CONNECTION)) if (match[2].length >= 3 && !documentation(match[2])) add("connection string", match.index);
  for (const match of value.matchAll(ASSIGNMENT)) {
    const key = match[2];
    const quoted = match[4] ?? match[5] ?? match[6];
    const bare = match[7];
    const crossed = /\n/.test(match[3]);
    if (crossed && bare !== void 0 && /^[A-Za-z_][\w.-]*[:=]/.test(bare)) continue;
    const query = /[?&]/.test(value[match.index - 1] ?? "");
    const password = /pass|pwd/i.test(key);
    let credential = credentialValue(quoted ?? bare, quoted !== void 0, key, query);
    if (!credential && password && quoted === void 0 && !query) {
      const start = match.index + match[0].length - (bare ?? "").length;
      const end = value.indexOf("\n", start);
      credential = passphrase(value.slice(start, end === -1 ? value.length : end));
    }
    if (!credential) continue;
    const written = quoted ?? bare ?? "";
    const quote = quoted === void 0 ? void 0 : match[4] !== void 0 ? '"' : match[5] !== void 0 ? "'" : "`";
    const valueIndex = match.index + match[0].length - written.length - (quote === void 0 ? 0 : 1);
    add(password ? "password" : /token/i.test(key) ? "token" : "api key", match.index, { separator: match[3], quote, valueIndex, value: written });
  }
  return findings;
}
function secretKinds(text8) {
  return [...new Set(secretFindings(text8).map((finding) => finding.kind))];
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-AFOVGCRD.js
import { createHash } from "node:crypto";
import { isIPv4, isIPv6 } from "node:net";
import { randomUUID } from "node:crypto";
import { randomUUID as randomUUID2 } from "node:crypto";
import { closeSync, existsSync, fchmodSync, fstatSync, fsyncSync, ftruncateSync, mkdirSync, openSync, readFileSync, readSync, renameSync, rmSync, statSync, writeSync } from "node:fs";
import { dirname, resolve } from "node:path";
function canonicalJson(value) {
  return write(value, /* @__PURE__ */ new Set());
}
function write(value, seen) {
  if (value === null) return "null";
  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "boolean":
      return value ? "true" : "false";
    case "number":
      if (!Number.isFinite(value)) throw new TypeError(`telemetry: canonical JSON refuses non-finite number ${String(value)}`);
      return Object.is(value, -0) ? "0" : JSON.stringify(value);
    case "object":
      break;
    default:
      throw new TypeError(`telemetry: canonical JSON refuses ${typeof value}`);
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) throw new TypeError("telemetry: canonical JSON refuses cycles");
    seen.add(value);
    const items = [];
    for (let index = 0; index < value.length; index += 1) {
      if (!(index in value)) throw new TypeError("telemetry: canonical JSON refuses sparse arrays");
      items.push(write(value[index], seen));
    }
    seen.delete(value);
    return `[${items.join(",")}]`;
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError("telemetry: canonical JSON refuses class instances");
  }
  if (seen.has(value)) throw new TypeError("telemetry: canonical JSON refuses cycles");
  seen.add(value);
  const record22 = value;
  const keys = Object.keys(record22).sort();
  const entries = keys.map((key) => `${JSON.stringify(key)}:${write(record22[key], seen)}`);
  seen.delete(value);
  return `{${entries.join(",")}}`;
}
var TIME = /^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(?:[Zz]|([+-])(\d{2}):(\d{2}))$/;
var NANOS_PER_SECOND = 1000000000n;
var SECONDS_PER_DAY = 86400n;
var NANOS_PER_DAY = SECONDS_PER_DAY * NANOS_PER_SECOND;
var INT64_MIN = -9223372036854775808n;
var INT64_MAX = 9223372036854775807n;
function daysFromCivil(year, month, day) {
  const shifted = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(shifted / 400);
  const yearOfEra = shifted - era * 400;
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
}
function daysInMonth(year, month) {
  const lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return lengths[month - 1] ?? 0;
}
function isEventTime(time3) {
  if (typeof time3 !== "string") return false;
  try {
    parseTimeToUnixNano(time3);
    return true;
  } catch {
    return false;
  }
}
function parseTimeToUnixNano(time3) {
  if (typeof time3 !== "string") throw new TypeError("telemetry: time is not text");
  const match = TIME.exec(time3);
  if (match === null) throw new TypeError(`telemetry: "${time3}" is not an RFC 3339 instant`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const fraction = match[7] ?? "";
  const sign2 = match[8];
  const offsetHour = Number(match[9] ?? "0");
  const offsetMinute = Number(match[10] ?? "0");
  if (month < 1 || month > 12) throw new TypeError(`telemetry: "${time3}" names a month outside 1..12`);
  if (day < 1 || day > daysInMonth(year, month)) throw new TypeError(`telemetry: "${time3}" names a non-existent calendar day`);
  if (hour > 23 || minute > 59 || second > 59) throw new TypeError(`telemetry: "${time3}" names a non-existent time of day`);
  if (offsetHour > 23 || offsetMinute > 59) throw new TypeError(`telemetry: "${time3}" names an invalid offset`);
  const offsetSeconds = sign2 === void 0 ? 0 : (sign2 === "-" ? -1 : 1) * (offsetHour * 3600 + offsetMinute * 60);
  const seconds = BigInt(daysFromCivil(year, month, day)) * SECONDS_PER_DAY + BigInt(hour * 3600 + minute * 60 + second - offsetSeconds);
  const nanos = BigInt(fraction.padEnd(9, "0") || "0");
  const total = seconds * NANOS_PER_SECOND + nanos;
  if (total < INT64_MIN || total > INT64_MAX) throw new TypeError(`telemetry: "${time3}" exceeds the signed 64-bit nanosecond range`);
  return total;
}
var GENESIS_PREV_HASH = "0".repeat(64);
var AT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/;
var ACTION_PATTERN = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
var REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
var HEX64_PATTERN = /^[0-9a-f]{64}$/;
var principalSchema = strictObject({
  kind: _enum(["person", "agent", "service", "operator"]),
  id: string2().min(1)
});
var auditRecordZod = strictObject({
  chain: string2().min(1),
  seq: number2().int().min(1),
  at: string2().regex(AT_PATTERN, { error: "must be an RFC 3339 UTC timestamp" }).refine(isEventTime, { error: "must be a valid instant" }),
  actor: principalSchema,
  on_behalf_of: principalSchema.nullable().optional(),
  action: string2().regex(ACTION_PATTERN, { error: "must be a dotted lowercase action such as plugin.demo.send" }),
  resource: strictObject({ type: string2().min(1), id: string2().min(1) }),
  outcome: _enum(["allowed", "denied", "failed"]),
  reason: string2().nullable().optional(),
  request_id: string2().regex(REQUEST_ID_PATTERN, { error: "must be 8 to 64 request-id characters" }).nullable().optional(),
  prev_hash: string2().regex(HEX64_PATTERN, { error: "must be 64 lower-case hex digits" }),
  hash: string2().regex(HEX64_PATTERN, { error: "must be 64 lower-case hex digits" })
});
var AUDIT_RECORD_SCHEMA = validator("telemetry.audit-record", auditRecordZod);
function auditHashInput(record22) {
  const withoutHash = {};
  for (const [key, value] of Object.entries(record22)) {
    if (key === "hash" || value === void 0) continue;
    withoutHash[key] = value;
  }
  return canonicalJson(withoutHash);
}
function computeAuditHash(record22) {
  return createHash("sha256").update(auditHashInput(record22), "utf8").digest("hex");
}
function sealAuditRecord(record22) {
  const hash2 = computeAuditHash(record22);
  const sealed = { ...record22, hash: hash2 };
  const result = validateAuditRecord(sealed);
  if (!result.ok) throw new TypeError(`telemetry.audit: ${result.field}: ${result.message}`);
  return sealed;
}
function validateAuditRecord(value) {
  const checked2 = AUDIT_RECORD_SCHEMA.check(value);
  if (!checked2.ok) {
    const first2 = checked2.problems[0] ?? "the audit record does not match its schema";
    const colon = first2.indexOf(": ");
    const field = colon > 0 ? first2.slice(0, colon).split(".")[0].split("[")[0] : "(root)";
    const message3 = colon > 0 ? first2.slice(colon + 2) : first2;
    return { ok: false, field: field === "the value" ? "(root)" : field, message: message3 };
  }
  const record22 = checked2.value;
  if (record22.seq === 1 && record22.prev_hash !== GENESIS_PREV_HASH) {
    return { ok: false, field: "prev_hash", message: "Sequence 1 must carry 64 zeros as prev_hash." };
  }
  const expected = computeAuditHash(record22);
  if (record22.hash !== expected) {
    return { ok: false, field: "hash", message: `hash mismatch: expected ${expected}, got ${record22.hash}.` };
  }
  return { ok: true };
}
var nonEmptyNullable = string2().min(1).nullable().optional();
var costLineZod = strictObject({
  payer: nonEmptyNullable,
  org: nonEmptyNullable,
  plan: nonEmptyNullable,
  app: nonEmptyNullable,
  service: string2().min(1),
  meter: string2().min(1),
  quantity: number2().finite(),
  unit_price: number2().finite().nullable().optional(),
  cost: number2().finite().min(0),
  currency: string2().regex(/^[a-z]{3}$/, { error: "must be three lower-case letters such as usd" }),
  provider: nonEmptyNullable,
  sub_provider: nonEmptyNullable,
  model: nonEmptyNullable,
  price_version: string2().min(1),
  request_id: nonEmptyNullable,
  host: nonEmptyNullable,
  agent: nonEmptyNullable,
  session: nonEmptyNullable
});
var COST_LINE_SCHEMA = validator("telemetry.cost-line", costLineZod);
function validateCostLine(value) {
  const checked2 = COST_LINE_SCHEMA.check(value);
  if (checked2.ok) return { ok: true, line: checked2.value };
  const first2 = checked2.problems[0] ?? "The cost line does not match the schema.";
  const colon = first2.indexOf(": ");
  let field = colon > 0 ? first2.slice(0, colon).split(".")[0].split("[")[0] : "(root)";
  const message3 = colon > 0 ? first2.slice(colon + 2) : first2;
  if (field === "the value") {
    const reqMatch = /expected \S+, received undefined/.test(message3) ? void 0 : /Unrecognized key.*?"([^"]+)"/.exec(message3)?.[1];
    field = reqMatch ?? "(root)";
  }
  return { ok: false, field, message: message3 };
}
var CONTRACT_RULES = Object.freeze({
  version: 1,
  scrub: Object.freeze({
    denied_keys: Object.freeze([
      "account",
      "account_id",
      "acct",
      "person",
      "user",
      "user_id",
      "end_user",
      "payer",
      "org",
      "org_id",
      "organisation_id",
      "organization_id",
      "tenant",
      "tenant_id",
      "workspace_id",
      "key_id",
      "host",
      "host_id",
      "email",
      "name",
      "ip",
      "user_agent"
    ]),
    denied_suffix: "_id",
    raw_id_patterns: Object.freeze(["^[a-z]{2,8}_[0-9A-Za-z]{16,}$"]),
    alias_subjects: Object.freeze({
      agent_id: "agent_p",
      session_id: "session_p",
      device_id: "device_p"
    }),
    correlation_keys: Object.freeze(["request_id", "trace_id", "span_id", "audit_id"]),
    stripped_span_attributes: Object.freeze([
      "gen_ai.prompt",
      "gen_ai.completion",
      "gen_ai.request.messages",
      "gen_ai.response.text",
      "gen_ai.input.messages",
      "gen_ai.output.messages",
      "gen_ai.system_instructions",
      "gen_ai.tool.call.arguments",
      "gen_ai.tool.call.result",
      "url.full",
      "url.query",
      "http.url",
      "http.target",
      "client.address",
      "net.peer.ip",
      "network.peer.address",
      "user_agent.original",
      "http.user_agent"
    ]),
    stripped_span_prefixes: Object.freeze(["gen_ai.prompt.", "gen_ai.completion."]),
    allowed_resource_attributes: Object.freeze([
      "service.name",
      "service.version",
      "service.namespace",
      "service.instance.id",
      "deployment.environment.name",
      "deployment.environment",
      "telemetry.sdk.name",
      "telemetry.sdk.version",
      "telemetry.sdk.language"
    ]),
    redacted_placeholder: "[redacted]"
  }),
  reduced: Object.freeze({
    max_body_bytes: 16384,
    max_depth: 3,
    max_members: 64,
    max_array_items: 16,
    key_pattern: "^[a-z][a-z0-9_]{0,47}$",
    scalar_pattern: "^[a-z0-9][a-z0-9_.-]{0,47}$",
    max_digit_part_length: 12,
    max_part_length: 16,
    redacted_placeholder: "[redacted]"
  }),
  collector_address: Object.freeze({
    allowed_schemes: Object.freeze(["http", "https"]),
    metadata_ips: Object.freeze(["169.254.169.254", "169.254.170.2", "100.100.100.200", "fd00:ec2::254"]),
    link_local_cidrs: Object.freeze(["169.254.0.0/16", "fe80::/10"]),
    private_cidrs: Object.freeze(["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "100.64.0.0/10", "fc00::/7"]),
    disallowed_cidrs: Object.freeze(["0.0.0.0/8", "224.0.0.0/4", "240.0.0.0/4", "::/128", "ff00::/8"]),
    loopback_hosts: Object.freeze(["localhost", "127.0.0.1", "::1"])
  })
});
var DENIED_KEYS = new Set(CONTRACT_RULES.scrub.denied_keys);
var CORRELATION_KEYS = new Set(CONTRACT_RULES.scrub.correlation_keys);
var ALIAS_SUBJECTS = CONTRACT_RULES.scrub.alias_subjects;
var DEFAULT_RAW_ID_REGEXES = CONTRACT_RULES.scrub.raw_id_patterns.map((pattern) => new RegExp(pattern, "u"));
var REDUCED_KEY_RE = new RegExp(CONTRACT_RULES.reduced.key_pattern, "u");
var REDUCED_SCALAR_RE = new RegExp(CONTRACT_RULES.reduced.scalar_pattern, "u");
function parseIpv4Int(ip) {
  if (!isIPv4(ip)) return void 0;
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return void 0;
  return ((parts[0] ?? 0) << 24 | (parts[1] ?? 0) << 16 | (parts[2] ?? 0) << 8 | (parts[3] ?? 0)) >>> 0;
}
function parseIpv6Bytes(raw) {
  const ip = raw.startsWith("[") && raw.endsWith("]") ? raw.slice(1, -1) : raw;
  const zoneIdx = ip.indexOf("%");
  const clean2 = zoneIdx >= 0 ? ip.slice(0, zoneIdx) : ip;
  if (!isIPv6(clean2)) return void 0;
  const halves = clean2.split("::");
  if (halves.length > 2) return void 0;
  const expandPart = (part) => {
    if (part === "") return [];
    const tokens = part.split(":");
    const groups2 = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i] ?? "";
      if (tok.includes(".")) {
        if (i !== tokens.length - 1) return void 0;
        const v4 = parseIpv4Int(tok);
        if (v4 === void 0) return void 0;
        groups2.push(v4 >>> 16 & 65535, v4 & 65535);
      } else {
        const val = Number.parseInt(tok, 16);
        if (Number.isNaN(val) || val < 0 || val > 65535) return void 0;
        groups2.push(val);
      }
    }
    return groups2;
  };
  const left = expandPart(halves[0] ?? "");
  if (left === void 0) return void 0;
  const right = halves.length === 2 ? expandPart(halves[1] ?? "") : [];
  if (right === void 0) return void 0;
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 && missing !== 0 || halves.length === 2 && missing < 0) return void 0;
  const groups = [...left, ...new Array(missing).fill(0), ...right];
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 8; i += 1) {
    const g = groups[i] ?? 0;
    bytes[i * 2] = g >>> 8 & 255;
    bytes[i * 2 + 1] = g & 255;
  }
  return bytes;
}
function canonicalIpv6(bytes) {
  const groups = [];
  for (let i = 0; i < 16; i += 2) groups.push(((bytes[i] ?? 0) << 8 | (bytes[i + 1] ?? 0)).toString(16));
  return groups.join(":");
}
var METADATA_V4 = new Set(CONTRACT_RULES.collector_address.metadata_ips.filter((ip) => isIPv4(ip)));
var METADATA_V6_CANONICAL = new Set(
  CONTRACT_RULES.collector_address.metadata_ips.filter((ip) => isIPv6(ip)).map((ip) => {
    const bytes = parseIpv6Bytes(ip);
    return bytes ? canonicalIpv6(bytes) : ip;
  })
);
var TELEMETRY_FIELD_CLASSES = ["metadata", "personal", "content"];
var TELEMETRY_FIELD_TYPES = ["string", "number", "boolean", "object", "array"];
var EVENT_STAGES = ["s1", "s2", "s3", "s4"];
var CONTENT_LEVELS = ["none", "metadata", "content"];
var EVENT_TYPE_PATTERN = /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+@[1-9][0-9]*$/;
var NAMESPACE_PATTERN = /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/;
var POINTER_PATTERN = /^(\/([^~/]|~[01])*)+$/;
var ALIAS_NAME_PATTERN = /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/;
function eventType(name, version3) {
  const formatted = `${name}@${version3}`;
  if (!isEventType(formatted)) throw new TypeError(`telemetry: "${formatted}" is not an event type of the form <name>@<version>`);
  return formatted;
}
function isEventType(value) {
  return typeof value === "string" && EVENT_TYPE_PATTERN.test(value);
}
function parseEventType(value) {
  if (!isEventType(value)) throw new TypeError(`telemetry: "${value}" is not an event type of the form <name>@<version>`);
  const at = value.lastIndexOf("@");
  const version3 = Number(value.slice(at + 1));
  if (!Number.isSafeInteger(version3) || version3 < 1) throw new TypeError(`telemetry: "${value}" has an invalid positive integer version`);
  return { name: value.slice(0, at), version: version3 };
}
function catalogueEvents(catalogue) {
  if (Array.isArray(catalogue)) {
    if (catalogue.length === 0) return [];
    const first2 = catalogue[0];
    if (typeof first2 === "object" && first2 !== null && "format" in first2 && "events" in first2) {
      return catalogue.flatMap((entry) => entry.events);
    }
    return catalogue;
  }
  return catalogue.events;
}
function catalogueEvent(catalogue, typeOrName, version3) {
  const targetType = typeOrName.includes("@") ? typeOrName : `${typeOrName}@${version3 ?? 1}`;
  if (!isEventType(targetType)) return void 0;
  const { name, version: targetVersion } = parseEventType(targetType);
  const events2 = catalogueEvents(catalogue);
  const direct = events2.find((entry) => entry.type === targetType);
  if (direct !== void 0) return direct;
  return events2.find((entry) => {
    if (!entry.aliases?.includes(name)) return false;
    return parseEventType(entry.type).version === targetVersion;
  });
}
var fieldSchema = strictObject({
  pointer: string2().regex(POINTER_PATTERN, { error: "must be a JSON Pointer starting with /" }),
  type: _enum(TELEMETRY_FIELD_TYPES),
  class: _enum(TELEMETRY_FIELD_CLASSES),
  pseudonym: _enum(PSEUDONYM_KINDS).optional(),
  enum: array(string2().min(1)).min(1).optional(),
  pattern: string2().min(1).optional()
}).superRefine((field, context) => {
  if (field.class !== "personal" && field.pseudonym !== void 0) {
    context.addIssue({ code: "custom", path: ["pseudonym"], message: "pseudonym may only be set on a personal field" });
  }
  if (field.enum !== void 0) {
    if (field.class !== "metadata" || field.type !== "string") {
      context.addIssue({ code: "custom", path: ["enum"], message: "enum may only be set on a metadata string field" });
    }
    if (new Set(field.enum).size !== field.enum.length) {
      context.addIssue({ code: "custom", path: ["enum"], message: "enum must not repeat a value" });
    }
  }
  if (field.pattern !== void 0) {
    if (field.class !== "metadata" || field.type !== "string") {
      context.addIssue({ code: "custom", path: ["pattern"], message: "pattern may only be set on a metadata string field" });
    } else {
      try {
        new RegExp(field.pattern, "u");
      } catch {
        context.addIssue({ code: "custom", path: ["pattern"], message: "pattern must be a valid regular expression" });
      }
    }
  }
});
var catalogueEventZod = strictObject({
  type: string2().regex(EVENT_TYPE_PATTERN, { error: "must be <name>@<version>" }),
  stage: _enum(EVENT_STAGES),
  public: boolean2().optional(),
  summary: string2().min(1).optional(),
  aliases: array(string2().regex(ALIAS_NAME_PATTERN, { error: "must be a dotted lowercase event name" })).optional(),
  fields: array(fieldSchema)
});
var brickCatalogueZod = strictObject({
  format: literal(1),
  namespace: string2().regex(NAMESPACE_PATTERN, { error: "must be a dotted lowercase namespace such as plugin.demo" }),
  events: array(catalogueEventZod).min(1)
});
var BRICK_CATALOGUE_SCHEMA = validator("telemetry.catalogue", brickCatalogueZod);
var BRAND_PARTS = [
  ["jel", "ly"],
  ["to", "qan"]
];
var VENDOR_WORDS = [
  ...BRAND_PARTS.map((parts) => parts.join("")),
  "metal",
  "opencode",
  "boxd",
  "prosus",
  "nova",
  "bigquery",
  "clickhouse",
  "duckdb",
  "sqlite",
  "postgres",
  "mysql",
  "aws",
  "gcp",
  "azure",
  "google",
  "amazon",
  "microsoft",
  "openai",
  "anthropic",
  "minio",
  "gcs",
  "s3"
];
var VENDOR_PATTERN = new RegExp(`\\b(?:${VENDOR_WORDS.join("|")})\\b`, "iu");
function freezeCatalogue(catalogue) {
  return Object.freeze({
    ...catalogue,
    events: Object.freeze(catalogue.events.map((event) => Object.freeze({ ...event, fields: Object.freeze(event.fields.map((f) => Object.freeze({ ...f }))) })))
  });
}
var CALL_FIELDS = [
  { pointer: "/method", type: "string", class: "metadata" },
  { pointer: "/method_class", type: "string", class: "metadata" },
  { pointer: "/effect", type: "string", class: "metadata" },
  { pointer: "/account", type: "string", class: "personal", pseudonym: "ref" },
  { pointer: "/consumer", type: "string", class: "metadata" },
  { pointer: "/allowed_by", type: "string", class: "metadata" },
  { pointer: "/outcome", type: "string", class: "metadata" },
  { pointer: "/duration_ms", type: "number", class: "metadata" },
  { pointer: "/intent", type: "string", class: "content" }
];
var ACCOUNT_FIELDS = [
  { pointer: "/account", type: "string", class: "personal", pseudonym: "ref" },
  { pointer: "/state", type: "string", class: "metadata" },
  { pointer: "/reason", type: "string", class: "metadata" }
];
var PLUGIN_CATALOGUE = freezeCatalogue({
  format: 1,
  namespace: "plugin",
  events: [
    {
      type: "plugin.read@1",
      stage: "s1",
      summary: "One read through a plugin door returned, with the count of events and call metadata.",
      fields: [...CALL_FIELDS, { pointer: "/count", type: "number", class: "metadata" }]
    },
    {
      type: "plugin.plan@1",
      stage: "s1",
      summary: "One planning call through a plugin door returned a plan without writing anything.",
      fields: CALL_FIELDS
    },
    {
      type: "plugin.commit@1",
      stage: "s1",
      summary: "One act or commit through a plugin door completed.",
      fields: CALL_FIELDS
    },
    {
      type: "plugin.refused@1",
      stage: "s1",
      summary: "One plugin call was refused with a contract error code.",
      fields: [
        ...CALL_FIELDS,
        { pointer: "/problem_code", type: "string", class: "metadata", pattern: "^[a-z0-9_]{1,48}$" },
        { pointer: "/problem_path", type: "string", class: "metadata" },
        { pointer: "/problem_count", type: "number", class: "metadata" },
        { pointer: "/unknown_keys", type: "array", class: "content" }
      ]
    }
  ]
});
var ACCOUNT_CATALOGUE = freezeCatalogue({
  format: 1,
  namespace: "account",
  events: [
    {
      type: "account.signed_in@1",
      stage: "s1",
      summary: "One plugin account became ready.",
      fields: ACCOUNT_FIELDS
    },
    {
      type: "account.signed_out@1",
      stage: "s1",
      summary: "One plugin account signed out.",
      fields: ACCOUNT_FIELDS
    },
    {
      type: "account.needs_sign_in@1",
      stage: "s1",
      summary: "One plugin account needs a person to sign in again.",
      fields: ACCOUNT_FIELDS
    }
  ]
});
var CORE_CATALOGUE = freezeCatalogue({
  format: 1,
  namespace: "core",
  events: [
    {
      type: "agent.turn@1",
      stage: "s2",
      public: false,
      aliases: ["turn.used"],
      summary: "One agent turn: the provider and model, the token counts, the latency and the outcome.",
      fields: [
        { pointer: "/provider", type: "string", class: "metadata" },
        { pointer: "/sub_provider", type: "string", class: "metadata" },
        { pointer: "/model", type: "string", class: "metadata" },
        { pointer: "/surface", type: "string", class: "metadata" },
        { pointer: "/outcome", type: "string", class: "metadata" },
        { pointer: "/error_code", type: "string", class: "metadata" },
        { pointer: "/error_class", type: "string", class: "metadata" },
        { pointer: "/duration_ms", type: "number", class: "metadata" },
        { pointer: "/ttft_ms", type: "number", class: "metadata" },
        { pointer: "/tokens", type: "object", class: "metadata" },
        { pointer: "/tokens/input", type: "number", class: "metadata" },
        { pointer: "/tokens/output", type: "number", class: "metadata" },
        { pointer: "/tokens/reasoning", type: "number", class: "metadata" },
        { pointer: "/tokens/cached", type: "number", class: "metadata" },
        { pointer: "/prompt", type: "string", class: "content" },
        { pointer: "/completion", type: "string", class: "content" }
      ]
    },
    {
      type: "audit.record@1",
      stage: "s1",
      public: false,
      summary: "One hash-chained audit record committed with a mutation and stored write-once.",
      fields: [
        { pointer: "/chain", type: "string", class: "metadata" },
        { pointer: "/seq", type: "number", class: "metadata" },
        { pointer: "/at", type: "string", class: "metadata" },
        { pointer: "/actor", type: "object", class: "metadata" },
        { pointer: "/on_behalf_of", type: "object", class: "metadata" },
        { pointer: "/action", type: "string", class: "metadata" },
        { pointer: "/resource", type: "object", class: "metadata" },
        { pointer: "/outcome", type: "string", class: "metadata" },
        { pointer: "/reason", type: "string", class: "metadata" },
        { pointer: "/request_id", type: "string", class: "metadata" },
        { pointer: "/prev_hash", type: "string", class: "metadata" },
        { pointer: "/hash", type: "string", class: "metadata" }
      ]
    },
    {
      type: "audit.recorded@1",
      stage: "s1",
      public: false,
      summary: "One collector-derived audit shadow with pseudonymised actor and no resource identifier.",
      fields: [
        { pointer: "/chain", type: "string", class: "metadata" },
        { pointer: "/seq", type: "number", class: "metadata" },
        { pointer: "/at", type: "string", class: "metadata" },
        { pointer: "/actor_kind", type: "string", class: "metadata" },
        { pointer: "/actor_p", type: "string", class: "metadata" },
        { pointer: "/on_behalf_of_kind", type: "string", class: "metadata" },
        { pointer: "/on_behalf_of_p", type: "string", class: "metadata" },
        { pointer: "/action", type: "string", class: "metadata" },
        { pointer: "/resource_type", type: "string", class: "metadata" },
        { pointer: "/outcome", type: "string", class: "metadata" },
        { pointer: "/reason", type: "string", class: "metadata" },
        { pointer: "/request_id", type: "string", class: "metadata" }
      ]
    },
    {
      type: "auth.pkce_failed@1",
      stage: "s1",
      public: true,
      summary: "One failed PKCE sign-in attempt before a person receives a session.",
      fields: [
        { pointer: "/reason", type: "string", class: "metadata" },
        { pointer: "/surface", type: "string", class: "metadata" }
      ]
    },
    {
      type: "client.boot_failed@1",
      stage: "s1",
      public: true,
      summary: "One client boot failure before authentication or telemetry preferences load.",
      fields: [
        { pointer: "/stage", type: "string", class: "metadata" },
        { pointer: "/error_class", type: "string", class: "metadata" },
        { pointer: "/error_code", type: "string", class: "metadata" },
        { pointer: "/surface", type: "string", class: "metadata" }
      ]
    },
    {
      type: "client.error@1",
      stage: "s1",
      public: true,
      summary: "One client crash or unhandled error report.",
      fields: [
        { pointer: "/error_class", type: "string", class: "metadata" },
        { pointer: "/error_code", type: "string", class: "metadata" },
        { pointer: "/fatal", type: "boolean", class: "metadata" },
        { pointer: "/surface", type: "string", class: "metadata" }
      ]
    },
    {
      type: "client.started@1",
      stage: "s2",
      public: true,
      summary: "One client launch reporting app surface, release, platform and architecture.",
      fields: [
        { pointer: "/app", type: "string", class: "metadata" },
        { pointer: "/surface", type: "string", class: "metadata" },
        { pointer: "/release", type: "string", class: "metadata" },
        { pointer: "/platform", type: "string", class: "metadata" },
        { pointer: "/arch", type: "string", class: "metadata" }
      ]
    },
    {
      type: "client.vitals@1",
      stage: "s3",
      public: true,
      summary: "One client performance measurement such as frame timing or web vital.",
      fields: [
        { pointer: "/metric", type: "string", class: "metadata" },
        { pointer: "/value", type: "number", class: "metadata" },
        { pointer: "/rating", type: "string", class: "metadata" }
      ]
    },
    {
      type: "cost.line@2",
      stage: "s2",
      public: false,
      aliases: ["models.cost"],
      summary: "One cost line: the quantity of one meter, priced once, in one currency, by one provider, under one version of the price list.",
      fields: [
        { pointer: "/payer", type: "string", class: "personal", pseudonym: "acct" },
        { pointer: "/org", type: "string", class: "personal", pseudonym: "org" },
        { pointer: "/plan", type: "string", class: "metadata" },
        { pointer: "/app", type: "string", class: "metadata" },
        { pointer: "/service", type: "string", class: "metadata" },
        { pointer: "/meter", type: "string", class: "metadata" },
        { pointer: "/quantity", type: "number", class: "metadata" },
        { pointer: "/unit_price", type: "number", class: "metadata" },
        { pointer: "/cost", type: "number", class: "metadata" },
        { pointer: "/currency", type: "string", class: "metadata" },
        { pointer: "/provider", type: "string", class: "metadata" },
        { pointer: "/sub_provider", type: "string", class: "metadata" },
        { pointer: "/model", type: "string", class: "metadata" },
        { pointer: "/price_version", type: "string", class: "metadata" },
        { pointer: "/request_id", type: "string", class: "metadata" },
        { pointer: "/host", type: "string", class: "personal", pseudonym: "host" },
        { pointer: "/agent", type: "string", class: "personal", pseudonym: "agent" },
        { pointer: "/session", type: "string", class: "personal", pseudonym: "session" }
      ]
    },
    {
      type: "host.health@1",
      stage: "s1",
      public: false,
      summary: "One periodic host health reading: resource buckets, awake engines, telemetry queue depth and failed flushes.",
      fields: [
        { pointer: "/calls_open", type: "number", class: "metadata" },
        { pointer: "/cpu_pct_bucket", type: "number", class: "metadata" },
        { pointer: "/disk_free_pct_bucket", type: "number", class: "metadata" },
        { pointer: "/engines_awake", type: "number", class: "metadata" },
        { pointer: "/engines_limit", type: "number", class: "metadata" },
        { pointer: "/memory_state", type: "string", class: "metadata" },
        { pointer: "/rss_mb_bucket", type: "number", class: "metadata" },
        { pointer: "/sse_streams", type: "number", class: "metadata" },
        { pointer: "/telemetry_failed_flushes", type: "number", class: "metadata" },
        { pointer: "/telemetry_oldest_s", type: "number", class: "metadata" },
        { pointer: "/telemetry_queue", type: "number", class: "metadata" },
        { pointer: "/turns_without_trace", type: "number", class: "metadata" }
      ]
    },
    {
      type: "host.loop_measured@1",
      stage: "s1",
      public: false,
      summary: "One host event-loop measurement window: the longest block duration and the count of slow blocks.",
      fields: [
        { pointer: "/blocks", type: "object", class: "metadata" },
        { pointer: "/blocks/over_10", type: "number", class: "metadata" },
        { pointer: "/max_ms", type: "number", class: "metadata" }
      ]
    },
    {
      type: "rpc.call@1",
      stage: "s1",
      public: false,
      aliases: ["rpc.called"],
      summary: "One remote procedure call: the method, the arguments and result, the duration, retries and the outcome.",
      fields: [
        { pointer: "/service", type: "string", class: "metadata" },
        { pointer: "/kind", type: "string", class: "metadata" },
        { pointer: "/tool", type: "string", class: "metadata" },
        { pointer: "/method", type: "string", class: "metadata" },
        { pointer: "/outcome", type: "string", class: "metadata" },
        { pointer: "/error_code", type: "string", class: "metadata" },
        { pointer: "/error_class", type: "string", class: "metadata" },
        { pointer: "/duration_ms", type: "number", class: "metadata" },
        { pointer: "/confirmed", type: "boolean", class: "metadata" },
        { pointer: "/retry", type: "boolean", class: "metadata" },
        { pointer: "/retries", type: "number", class: "metadata" },
        { pointer: "/arguments", type: "array", class: "content" },
        { pointer: "/result", type: "object", class: "content" }
      ]
    },
    {
      type: "session.started@1",
      stage: "s2",
      public: false,
      summary: "A person started a session in a product surface.",
      fields: [
        { pointer: "/surface", type: "string", class: "metadata" },
        { pointer: "/platform", type: "string", class: "metadata" },
        { pointer: "/arch", type: "string", class: "metadata" },
        { pointer: "/device_class", type: "string", class: "metadata" }
      ]
    },
    {
      type: "slo.check@1",
      stage: "s1",
      public: false,
      summary: "One service-objective check: the objective, the measured value and whether it was met.",
      fields: [
        { pointer: "/slo", type: "string", class: "metadata" },
        { pointer: "/objective", type: "number", class: "metadata" },
        { pointer: "/value", type: "number", class: "metadata" },
        { pointer: "/good", type: "boolean", class: "metadata" },
        { pointer: "/service", type: "string", class: "metadata" },
        { pointer: "/release", type: "string", class: "metadata" },
        { pointer: "/check_p", type: "string", class: "metadata" }
      ]
    },
    {
      type: "slo.missed@1",
      stage: "s1",
      public: false,
      summary: "One service-objective miss: the objective and the measured value that missed it.",
      fields: [
        { pointer: "/slo", type: "string", class: "metadata" },
        { pointer: "/objective", type: "number", class: "metadata" },
        { pointer: "/value", type: "number", class: "metadata" },
        { pointer: "/service", type: "string", class: "metadata" }
      ]
    },
    {
      type: "telemetry.dropped@1",
      stage: "s1",
      public: false,
      summary: "One drop report: the number of telemetry events dropped before reaching the collector.",
      fields: [
        { pointer: "/count", type: "number", class: "metadata" },
        { pointer: "/reason", type: "string", class: "metadata" }
      ]
    },
    {
      type: "tool.call@1",
      stage: "s1",
      public: false,
      aliases: ["tool.called"],
      summary: "One tool call: the tool, the arguments and result, the duration, confirmations, retries and the outcome.",
      fields: [
        { pointer: "/service", type: "string", class: "metadata" },
        { pointer: "/kind", type: "string", class: "metadata" },
        { pointer: "/tool", type: "string", class: "metadata" },
        { pointer: "/plugin", type: "string", class: "metadata" },
        { pointer: "/outcome", type: "string", class: "metadata" },
        { pointer: "/error_code", type: "string", class: "metadata" },
        { pointer: "/error_class", type: "string", class: "metadata" },
        { pointer: "/duration_ms", type: "number", class: "metadata" },
        { pointer: "/confirmed", type: "boolean", class: "metadata" },
        { pointer: "/retry", type: "boolean", class: "metadata" },
        { pointer: "/retries", type: "number", class: "metadata" },
        { pointer: "/confirmations", type: "number", class: "metadata" },
        { pointer: "/arguments", type: "object", class: "content" },
        { pointer: "/result", type: "string", class: "content" }
      ]
    }
  ]
});
var TELEMETRY_CATALOGUE = Object.freeze([
  ...PLUGIN_CATALOGUE.events,
  ...ACCOUNT_CATALOGUE.events
]);
var CONTRACT_CATALOGUES = Object.freeze([
  PLUGIN_CATALOGUE,
  ACCOUNT_CATALOGUE,
  CORE_CATALOGUE
]);
var SOURCE = /^(?:plugin|host|service|client):\/\/[^/\s?#]+\/[^/\s?#]+(?:\/[^/\s?#]+)?$/;
var TRACEPARENT2 = /^[\da-f]{2}-[\da-f]{32}-[\da-f]{16}-[\da-f]{2}$/;
var subjectsSchema = strictObject(
  Object.fromEntries(SUBJECT_KINDS.map((kind) => [kind, string2().min(1).refine((v) => !/[\u0000-\u001f\u007f]/.test(v), { error: "must not carry a control character" }).optional()]))
);
var envelope = strictObject({
  specversion: literal("1.0"),
  id: string2().min(1).max(200).refine((value) => !/[\u0000-\u001f\u007f]/.test(value), { error: "must not carry a control character" }),
  time: string2().refine(isEventTime, { error: "must be an RFC 3339 instant inside the signed 64-bit nanosecond range, such as 2026-12-03T16:12:00.123456789Z" }),
  type: string2().regex(EVENT_TYPE_PATTERN, { error: "must be <name>@<version>, such as plugin.read@1" }),
  source: string2().regex(SOURCE, { error: "must be plugin://<component>/<version>[/<deployment>]" }),
  subjects: subjectsSchema.optional(),
  traceparent: string2().regex(TRACEPARENT2, { error: "must be a W3C traceparent" }).refine(isTraceparent, { error: "must name a real trace and span" }).optional(),
  tracestate: string2().refine(isTracestate, { error: "must be a valid W3C tracestate string" }).optional(),
  content: _enum(CONTENT_LEVELS).optional(),
  data: record(string2(), json())
}).superRefine((value, context) => {
  if (value.tracestate !== void 0 && value.traceparent === void 0) {
    context.addIssue({ code: "custom", path: ["tracestate"], message: "tracestate requires traceparent" });
  }
});
var TELEMETRY_EVENT_SCHEMA = validator("telemetry.event", envelope);
var SECRET_NAME = /^(?:(?:api|access|secret|private|signing|session)[_-]?key|apikey|secret|client[_-]?secret|password|passwd|passphrase|access[_-]?token|refresh[_-]?token|auth[_-]?token|bearer|authorization|cookie|set[_-]?cookie|credentials?|private[_-]?key)$/i;
var REQUIRED_FIELDS = {
  "plugin.read@1": ["method", "method_class", "effect", "account", "consumer", "allowed_by", "outcome", "duration_ms", "count"],
  "plugin.plan@1": ["method", "method_class", "effect", "account", "consumer", "allowed_by", "outcome", "duration_ms"],
  "plugin.commit@1": ["method", "method_class", "effect", "account", "consumer", "allowed_by", "outcome", "duration_ms"],
  "plugin.refused@1": ["method", "method_class", "effect", "account", "consumer", "allowed_by", "outcome", "duration_ms"],
  "account.signed_in@1": ["account", "state"],
  "account.signed_out@1": ["account", "state"],
  "account.needs_sign_in@1": ["account", "state"]
};
function matchesJsonType(value, expected) {
  switch (expected) {
    case "string":
      return typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "object":
      return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}
function escapePointer(segment) {
  return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}
function validateDeclaredFields(data, declared, problems) {
  const required2 = REQUIRED_FIELDS[declared.type] ?? [];
  for (const fieldName of required2) {
    if (!Object.hasOwn(data, fieldName) || data[fieldName] === void 0) {
      problems.push(`data.${fieldName}: is missing, and ${declared.type} requires it`);
    }
  }
  const byPointer = /* @__PURE__ */ new Map();
  const hasChildren = /* @__PURE__ */ new Set();
  for (const field of declared.fields) {
    byPointer.set(field.pointer, field);
    const parts = field.pointer.slice(1).split("/");
    let prefix = "";
    hasChildren.add("");
    for (let i = 0; i < parts.length - 1; i += 1) {
      prefix += `/${parts[i]}`;
      hasChildren.add(prefix);
    }
  }
  function walk(node2, pointer, dotPath) {
    if (pointer !== "") {
      const field = byPointer.get(pointer);
      if (field === void 0) {
        if (!hasChildren.has(pointer)) {
          problems.push(`${dotPath}: is not declared in ${declared.type}`);
          return;
        }
        if (typeof node2 !== "object" || node2 === null || Array.isArray(node2)) {
          problems.push(`${dotPath}: must be an object`);
          return;
        }
      } else {
        const isRequired = (REQUIRED_FIELDS[declared.type] ?? []).includes(pointer.slice(1));
        if (node2 === null && !isRequired && (!hasChildren.has(pointer) || field.type === "object")) return;
        if (!matchesJsonType(node2, field.type)) {
          problems.push(`${dotPath}: must be ${field.type}`);
          return;
        }
        if (field.type === "string" && typeof node2 === "string") {
          if (field.enum !== void 0 && !field.enum.includes(node2)) {
            problems.push(`${dotPath}: must be one of ${field.enum.join(", ")}`);
            return;
          }
          if (field.pattern !== void 0) {
            try {
              if (!new RegExp(field.pattern, "u").test(node2)) {
                problems.push(`${dotPath}: does not match pattern ${field.pattern}`);
                return;
              }
            } catch {
              problems.push(`${dotPath}: field declares an invalid pattern`);
              return;
            }
          }
        }
        if (!hasChildren.has(pointer) || field.type !== "object") return;
      }
    }
    if (typeof node2 === "object" && node2 !== null && !Array.isArray(node2)) {
      for (const [key, val] of Object.entries(node2)) {
        walk(val, `${pointer}/${escapePointer(key)}`, `${dotPath}.${key}`);
      }
    }
  }
  walk(data, "", "data");
}
function secretProblems(event) {
  const problems = [];
  const check2 = (value, where) => {
    let text22;
    try {
      text22 = JSON.stringify(value);
    } catch {
      problems.push(`${where}: is not JSON`);
      return;
    }
    const kind = secretKinds(text22)[0];
    if (kind !== void 0) problems.push(`${where}: holds a ${kind}, and a secret is never captured`);
  };
  const scanObjectKeys = (node2, where) => {
    if (typeof node2 !== "object" || node2 === null) return;
    if (Array.isArray(node2)) {
      node2.forEach((item2, index) => scanObjectKeys(item2, `${where}[${index}]`));
      return;
    }
    for (const [key, val] of Object.entries(node2)) {
      if (SECRET_NAME.test(key)) problems.push(`${where}.${key}: the field name is secret-shaped`);
      scanObjectKeys(val, `${where}.${key}`);
    }
  };
  scanObjectKeys(event.data, "data");
  check2(event.data, "data");
  check2(event.id, "id");
  check2(event.source, "source");
  if (event.subjects !== void 0) {
    for (const [kind, value] of Object.entries(event.subjects)) {
      if (value !== void 0) check2(value, `subjects.${kind}`);
    }
  }
  return problems;
}
function validateEvent(event, catalogue = CONTRACT_CATALOGUES) {
  const envelope2 = TELEMETRY_EVENT_SCHEMA.check(event);
  if (!envelope2.ok) return envelope2;
  const parsed = envelope2.value;
  const problems = [];
  const declared = catalogueEvent(catalogue, parsed.type);
  if (declared === void 0) {
    return { ok: false, problems: [`type: "${parsed.type}" is not in the catalogue`] };
  }
  if (declared.type === "audit.record@1") {
    const audit = validateAuditRecord(parsed.data);
    if (!audit.ok) problems.push(`data.${audit.field}: ${audit.message}`);
  } else if (declared.type === "cost.line@2") {
    const cost2 = validateCostLine(parsed.data);
    if (!cost2.ok) problems.push(`data.${cost2.field}: ${cost2.message}`);
  } else {
    validateDeclaredFields(parsed.data, declared, problems);
  }
  problems.push(...secretProblems(parsed));
  return problems.length === 0 ? { ok: true, value: parsed } : { ok: false, problems };
}
function text(value, where) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`telemetry: ${where} is not a non-empty string`);
  if (/[\u0000-\u001f\u007f]/.test(value)) throw new TypeError(`telemetry: ${where} carries a control character`);
  return value;
}
function sourceString(source2) {
  if (typeof source2 !== "object" || source2 === null) throw new TypeError("telemetry: source names the component and version");
  const component = encodeURIComponent(text(source2.component, "source.component"));
  const version3 = encodeURIComponent(text(source2.version, "source.version"));
  if (source2.deployment !== void 0 && source2.deployment.trim() !== "") {
    return `plugin://${component}/${version3}/${encodeURIComponent(text(source2.deployment, "source.deployment"))}`;
  }
  return `plugin://${component}/${version3}`;
}
function eventTime(value) {
  if (value === void 0) return (/* @__PURE__ */ new Date()).toISOString();
  if (typeof value === "string") {
    if (!isEventTime(value)) throw new TypeError(`telemetry: time "${value}" is not an RFC 3339 instant`);
    return value;
  }
  const date5 = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date5.getTime())) throw new TypeError("telemetry: time is not a date");
  return date5.toISOString();
}
function cleanSubjects(subjects) {
  if (subjects === void 0) return void 0;
  const allowed = new Set(SUBJECT_KINDS);
  const out = {};
  let count = 0;
  for (const [key, value] of Object.entries(subjects)) {
    if (!allowed.has(key)) throw new TypeError(`telemetry: subjects.${key} is not a valid subject kind`);
    if (value === void 0) continue;
    out[key] = text(value, `subjects.${key}`);
    count += 1;
  }
  return count === 0 ? void 0 : out;
}
function createEvent(input) {
  const catalogue = input.catalogue ?? CONTRACT_CATALOGUES;
  const fullType = input.type.includes("@") ? input.type : eventType(input.type, input.version ?? 1);
  const declared = catalogueEvent(catalogue, fullType);
  if (declared === void 0) throw new TypeError(`telemetry: ${fullType} is not in the catalogue`);
  if (typeof input.fields !== "object" || input.fields === null || Array.isArray(input.fields)) {
    throw new TypeError(`telemetry: ${fullType} fields is not an object`);
  }
  if (input.traceparent !== void 0 && !isTraceparent(input.traceparent)) {
    throw new TypeError("telemetry: traceparent is not a W3C traceparent");
  }
  if (input.tracestate !== void 0) {
    if (input.traceparent === void 0) throw new TypeError("telemetry: tracestate requires traceparent");
    if (!isTracestate(input.tracestate)) throw new TypeError("telemetry: tracestate is not a valid W3C tracestate");
  }
  const data = {};
  for (const [key, value] of Object.entries(input.fields)) {
    if (value !== void 0) data[key] = value;
  }
  const subjects = cleanSubjects(input.subjects);
  const event = {
    specversion: "1.0",
    id: input.id === void 0 ? randomUUID() : text(input.id, "id"),
    time: eventTime(input.time),
    type: declared.type,
    source: sourceString(input.source),
    ...subjects === void 0 ? {} : { subjects },
    ...input.traceparent === void 0 ? {} : { traceparent: input.traceparent },
    ...input.tracestate === void 0 ? {} : { tracestate: input.tracestate },
    ...input.content === void 0 ? {} : { content: input.content },
    data
  };
  const checked2 = validateEvent(event, catalogue);
  if (!checked2.ok) throw new TypeError(`telemetry: ${declared.type} is not valid:
- ${checked2.problems.join("\n- ")}`);
  return checked2.value;
}
var DEFAULT_SPOOL_MAX_BYTES = 256 * 1024 * 1024;
function syncDirectory(directory) {
  let fd;
  try {
    fd = openSync(directory, "r");
    fsyncSync(fd);
  } catch {
  } finally {
    if (fd !== void 0) {
      try {
        closeSync(fd);
      } catch {
      }
    }
  }
}
function repairTornTail(path) {
  let fd;
  try {
    fd = openSync(path, "r+");
  } catch {
    return;
  }
  try {
    const size = fstatSync(fd).size;
    if (size === 0) return;
    const last = Buffer.alloc(1);
    readSync(fd, last, 0, 1, size - 1);
    if (last[0] === 10) return;
    let end = size;
    let truncate = 0;
    while (end > 0) {
      const start = Math.max(0, end - 64 * 1024);
      const chunk = Buffer.alloc(end - start);
      readSync(fd, chunk, 0, chunk.length, start);
      const found = chunk.lastIndexOf(10);
      if (found !== -1) {
        truncate = start + found + 1;
        break;
      }
      end = start;
    }
    ftruncateSync(fd, truncate);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}
function createEventLog(options) {
  if (typeof options?.path !== "string" || options.path.trim() === "") throw new TypeError("telemetry: the event log needs a path");
  const path = resolve(options.path);
  const catalogue = options.catalogue ?? CONTRACT_CATALOGUES;
  const chains = /* @__PURE__ */ new Map();
  let chainsLoaded = false;
  function readAll() {
    try {
      const text22 = readFileSync(path, "utf8");
      const lines = text22.split("\n");
      if (lines.at(-1) === "") lines.pop();
      const events2 = [];
      for (const line of lines) {
        if (line === "") continue;
        try {
          const value = JSON.parse(line);
          const checked2 = validateEvent(value, catalogue);
          if (checked2.ok) events2.push(checked2.value);
        } catch {
        }
      }
      return events2;
    } catch {
      return [];
    }
  }
  function loadChains() {
    if (chainsLoaded) return;
    chainsLoaded = true;
    for (const event of readAll()) {
      if (event.type !== "audit.record@1") continue;
      const row = event.data;
      const tip = chains.get(row.chain);
      if (tip === void 0 || row.seq > tip.seq) {
        chains.set(row.chain, { seq: row.seq, hash: row.hash });
      }
    }
  }
  function resolveMaxBytes() {
    if (typeof options.maxBytes === "number" && Number.isFinite(options.maxBytes) && options.maxBytes > 0) {
      return Math.floor(options.maxBytes);
    }
    const raw = process.env["TELEMETRY_SPOOL_MAX_BYTES"];
    if (raw !== void 0 && raw.trim() !== "") {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
    }
    return DEFAULT_SPOOL_MAX_BYTES;
  }
  function isProtected(type) {
    return type === "audit.record@1" || type === "cost.line@2";
  }
  function isSpoolDroppedEvent(event) {
    return event.type === "telemetry.dropped@1" && event.data["reason"] === "spool_max_bytes";
  }
  function droppedLineFor(source2, count) {
    const candidate = {
      specversion: "1.0",
      id: randomUUID2(),
      time: (/* @__PURE__ */ new Date()).toISOString(),
      type: "telemetry.dropped@1",
      source: source2,
      data: { count, reason: "spool_max_bytes" }
    };
    const checked2 = validateEvent(candidate, catalogue);
    if (!checked2.ok) return void 0;
    const line = `${JSON.stringify(checked2.value)}
`;
    return { line, bytes: Buffer.byteLength(line, "utf8") };
  }
  function writeAtomic(lines) {
    const tmpPath = `${path}.tmp.${process.pid}.${randomUUID2()}`;
    let fd;
    try {
      const existed = existsSync(path);
      fd = openSync(tmpPath, "w", 384);
      try {
        fchmodSync(fd, 384);
      } catch {
      }
      const bytes = Buffer.from(lines.join(""), "utf8");
      let offset = 0;
      while (offset < bytes.length) offset += writeSync(fd, bytes, offset, bytes.length - offset);
      fsyncSync(fd);
      closeSync(fd);
      fd = void 0;
      renameSync(tmpPath, path);
      if (!existed) syncDirectory(dirname(path));
      return true;
    } catch {
      if (fd !== void 0) {
        try {
          closeSync(fd);
        } catch {
        }
      }
      try {
        rmSync(tmpPath, { force: true });
      } catch {
      }
      return false;
    }
  }
  function appendLineDirect(line) {
    const created = !existsSync(path);
    const fd = openSync(path, "a", 384);
    try {
      try {
        fchmodSync(fd, 384);
      } catch {
      }
      const bytes = Buffer.from(line, "utf8");
      let offset = 0;
      while (offset < bytes.length) offset += writeSync(fd, bytes, offset, bytes.length - offset);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    if (created) syncDirectory(dirname(path));
    return true;
  }
  function writeBounded(event, line) {
    try {
      mkdirSync(dirname(path), { recursive: true, mode: 448 });
      repairTornTail(path);
      const maxBytes = resolveMaxBytes();
      const lineBytes = Buffer.byteLength(line, "utf8");
      const currentSize = existsSync(path) ? statSync(path).size : 0;
      if (currentSize + lineBytes <= maxBytes) {
        return appendLineDirect(line);
      }
      const existing = readAll();
      const entries = [];
      let priorDropped = 0;
      for (const item2 of existing) {
        if (isSpoolDroppedEvent(item2)) {
          const prevCount = typeof item2.data["count"] === "number" && Number.isFinite(item2.data["count"]) ? item2.data["count"] : 1;
          priorDropped += prevCount;
          continue;
        }
        const itemLine = `${JSON.stringify(item2)}
`;
        entries.push({ index: entries.length, event: item2, line: itemLine, bytes: Buffer.byteLength(itemLine, "utf8") });
      }
      const protectedEntries = entries.filter((item2) => isProtected(item2.event.type));
      const evictableEntries = entries.filter((item2) => !isProtected(item2.event.type));
      const protectedBytes = protectedEntries.reduce((sum, item2) => sum + item2.bytes, 0);
      const newIsProtected = isProtected(event.type);
      let keepNew = newIsProtected;
      let newlyDropped = 0;
      if (!newIsProtected) {
        const minMarker = droppedLineFor(event.source, priorDropped + evictableEntries.length + 1);
        const minMarkerBytes = minMarker?.bytes ?? 0;
        if (protectedBytes + lineBytes + minMarkerBytes <= maxBytes || protectedBytes + lineBytes <= maxBytes) {
          keepNew = true;
        } else {
          keepNew = false;
          newlyDropped += 1;
        }
      }
      const keptEvictable = [...evictableEntries];
      let evictableBytes = keptEvictable.reduce((sum, item2) => sum + item2.bytes, 0);
      const newBytes = keepNew ? lineBytes : 0;
      while (keptEvictable.length > 0) {
        const totalDropped2 = priorDropped + newlyDropped;
        const marker2 = totalDropped2 > 0 ? droppedLineFor(event.source, totalDropped2) : void 0;
        const markerBytes = marker2?.bytes ?? 0;
        if (protectedBytes + evictableBytes + newBytes + markerBytes <= maxBytes) break;
        const oldest = keptEvictable.shift();
        evictableBytes -= oldest.bytes;
        newlyDropped += 1;
      }
      let totalDropped = priorDropped + newlyDropped;
      let marker = totalDropped > 0 ? droppedLineFor(event.source, totalDropped) : void 0;
      if (!newIsProtected && keepNew && marker !== void 0 && protectedBytes + evictableBytes + newBytes + marker.bytes > maxBytes) {
        if (keptEvictable.length === 0) {
          keepNew = false;
          newlyDropped += 1;
          totalDropped = priorDropped + newlyDropped;
          marker = droppedLineFor(event.source, totalDropped);
        }
      }
      const keptSet = new Set(keptEvictable.map((item2) => item2.index));
      const outLines = [];
      for (const item2 of entries) {
        if (isProtected(item2.event.type) || keptSet.has(item2.index)) {
          outLines.push(item2.line);
        }
      }
      if (keepNew) outLines.push(line);
      if (marker !== void 0) {
        const currentTotal = outLines.reduce((sum, item2) => sum + Buffer.byteLength(item2, "utf8"), 0);
        if (currentTotal + marker.bytes <= maxBytes || newIsProtected) {
          if (currentTotal + marker.bytes <= maxBytes) outLines.push(marker.line);
        }
      }
      return writeAtomic(outLines);
    } catch {
      return false;
    }
  }
  return {
    path,
    checkWritable() {
      try {
        mkdirSync(dirname(path), { recursive: true, mode: 448 });
        const fd = openSync(path, "a", 384);
        closeSync(fd);
        return true;
      } catch {
        return false;
      }
    },
    append(event) {
      let checked2;
      try {
        checked2 = validateEvent(event, catalogue);
      } catch {
        return { ok: false, reason: "invalid", problems: ["the event could not be read"] };
      }
      if (!checked2.ok) return { ok: false, reason: "invalid", problems: checked2.problems };
      let line;
      try {
        line = `${JSON.stringify(checked2.value)}
`;
      } catch {
        return { ok: false, reason: "invalid", problems: ["the event is not JSON"] };
      }
      if (!writeBounded(checked2.value, line)) return { ok: false, reason: "unavailable" };
      if (checked2.value.type === "audit.record@1") {
        loadChains();
        const row = checked2.value.data;
        chains.set(row.chain, { seq: row.seq, hash: row.hash });
      }
      return { ok: true, id: checked2.value.id };
    },
    appendAudit(input) {
      loadChains();
      const tip = chains.get(input.record.chain);
      const seq = tip === void 0 ? 1 : tip.seq + 1;
      const prevHash = tip === void 0 ? GENESIS_PREV_HASH : tip.hash;
      let sealed;
      let event;
      try {
        sealed = sealAuditRecord({ ...input.record, seq, prev_hash: prevHash });
        event = createEvent({
          type: "audit.record@1",
          source: input.source,
          ...input.subjects === void 0 ? {} : { subjects: input.subjects },
          ...input.traceparent === void 0 ? {} : { traceparent: input.traceparent },
          ...input.tracestate === void 0 ? {} : { tracestate: input.tracestate },
          ...input.content === void 0 ? {} : { content: input.content },
          id: input.id ?? randomUUID2(),
          time: sealed.at,
          fields: sealed,
          catalogue
        });
      } catch (error2) {
        return { ok: false, reason: "invalid", problems: [error2 instanceof Error ? error2.message : String(error2)] };
      }
      let line;
      try {
        line = `${JSON.stringify(event)}
`;
      } catch {
        return { ok: false, reason: "invalid", problems: ["the audit event is not JSON"] };
      }
      if (!writeBounded(event, line)) return { ok: false, reason: "unavailable" };
      chains.set(sealed.chain, { seq: sealed.seq, hash: sealed.hash });
      return { ok: true, id: event.id, record: sealed };
    },
    read: readAll
  };
}
var SUBJECT_SET = new Set(SUBJECT_KINDS);

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-QQIVT27X.js
var MANIFEST_VERSION = 1;
var OPENCODE_RANGE = ">=2.5.1 <2.7.0";
var TESTED_OPENCODE = "2.6.4";
function hostInRange(version3) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(version3));
  if (match === null) return false;
  const [major, minor, patch] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return major === 2 && minor === 6 || major === 2 && minor === 5 && patch >= 1;
}
var AUDIENCE_NAME = /^[a-z][a-z0-9._-]{0,63}$/;
var AUDIENCES_LIMIT = 16;
var PLUGIN_NAME = /^[a-z0-9]{1,31}$/;
var EXTENSION_KEY = /^x-[a-z][a-z0-9-]*$/;
var METHOD_CLASSES = ["read", "write", "send", "share", "delete", "export", "admin"];
var METHOD_ACCOUNTS = ["optional", "none"];
var METHOD_EFFECTS = ["ask", "deny"];
function isSharePreview(method) {
  const bare = method.startsWith("mcp:") ? method.slice("mcp:".length) : method;
  return /^share_(?:[a-z0-9_]*_)?preview$/.test(bare);
}
var ACCOUNT_MECHANISMS = ["integration", "mcp", "local"];
var SOURCE_CATEGORIES = [
  "email",
  "chat",
  "meeting",
  "calendar",
  "session",
  "document",
  "file",
  "web",
  "work",
  "code",
  "social"
];
var SOURCE_SIGNALS = ["bus", "mcp-events", "webhook"];
var COST_CLASSES = ["free", "metered", "billed"];
var ACTION_EFFECTS = ["local", "notify", "spend", "irreversible"];
var ERROR_SURFACES = ["status"];
var TOOL_LIST_EVENTS = ["sign_in", "sign_out", "account_change", "credential_refresh"];
var MAX_BYTES_LIMIT = 1048576;
var MAX_BYTES_DEFAULT = 65536;
var SERVICE_ID_MAX = 128;
var SERVICE_LABEL_MAX = 64;
var SERVICE_NAME_MAX = 64;
var OWNER_ORGS_LIMIT = 5;
var THUMBNAIL_URL_MAX = 2048;
var DETAIL_FIELDS = ["external_id", "kind", "occurred_at", "url", "thread", "actors", "labels", "hash"];

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-6ZTRXR7C.js
import { readFileSync as readFileSync2 } from "node:fs";
import { homedir } from "node:os";
import { resolve as resolve2 } from "node:path";
var DEFAULT_ALIAS = "default";
var ALIAS_PATTERN = /^[a-z][a-z0-9]{0,31}$/;
function isAlias(value) {
  return typeof value === "string" && ALIAS_PATTERN.test(value);
}
function aliasProblem(value, where = "the account alias") {
  if (typeof value !== "string") return `${where} must be a string`;
  if (!ALIAS_PATTERN.test(value)) return `${where} must match ${ALIAS_PATTERN.source}: one lowercase letter, then up to 31 lowercase letters or digits`;
  return void 0;
}
function accountName(plugin2, alias) {
  if (!isAlias(alias)) throw new Error(`accounts: "${alias}" is not an account alias`);
  return alias === DEFAULT_ALIAS ? plugin2 : `${plugin2}-${alias}`;
}
function accountLabel(title, alias) {
  return alias === DEFAULT_ALIAS ? title : `${title} (${alias})`;
}
var DEFAULT_RESOURCE_TOKEN_SYMBOL = "opencode.plugin.resourceToken";
var RESOURCE_TOKEN_URL_ENV = "OPENCODE_RESOURCE_TOKEN_URL";
var RESOURCE_TOKEN_AUTH_ENV = "OPENCODE_RESOURCE_TOKEN_AUTH";
var DEFAULT_CONNECTOR_TOKEN_SYMBOL = "opencode.plugin.connectorToken";
var CONNECTOR_TOKEN_URL_ENV = "OPENCODE_CONNECTOR_TOKEN_URL";
var CONNECTOR_TOKEN_AUTH_ENV = "OPENCODE_CONNECTOR_TOKEN_AUTH";
var DEFAULT_TIMEOUT_MS = 1e4;
var MAX_ERROR_TEXT = 200;
var CONNECTOR_KIND = /^[a-z0-9][a-z0-9_-]{0,63}$/;
var plain = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function fail(code, what, next) {
  const cleanWhat = what.replace(/[.\s]+$/u, "");
  return {
    ok: false,
    code,
    what: cleanWhat,
    next,
    message: `${code}: ${cleanWhat}. Next step: ${next}`
  };
}
function safeDetail(raw) {
  const text8 = typeof raw === "string" ? raw : raw instanceof Error ? raw.message : "";
  const line = text8.replace(/[\u0000-\u001f\u007f]+/gu, " ").replace(/\s+/gu, " ").trim();
  if (line === "") return "";
  const secrets = secretKinds(line);
  if (secrets.length > 0) return `(redacted ${secrets.join(", ")})`;
  return line.length <= MAX_ERROR_TEXT ? line : `${line.slice(0, MAX_ERROR_TEXT - 1)}\u2026`;
}
function nonEmptyString(value) {
  if (typeof value !== "string") return void 0;
  const trimmed = value.trim();
  return trimmed === "" ? void 0 : trimmed;
}
function optionValue(options, account, key) {
  if (options === void 0) return void 0;
  const accounts = options["accounts"];
  if (plain(accounts) && plain(accounts[account])) {
    const profileValue = nonEmptyString(accounts[account][key]);
    if (profileValue !== void 0) return profileValue;
  }
  return nonEmptyString(options[key]);
}
function parseTokenPayload(payload, audience, source2, nowMs) {
  if (typeof payload === "string") {
    const token = payload.trim();
    if (token === "") return void 0;
    return {
      ok: true,
      value: {
        accessToken: token,
        tokenType: "Bearer",
        audience,
        source: source2
      }
    };
  }
  if (!plain(payload)) return void 0;
  const rawToken = nonEmptyString(payload["accessToken"]) ?? nonEmptyString(payload["access_token"]) ?? nonEmptyString(payload["token"]);
  if (rawToken === void 0) return void 0;
  let expiresAt;
  if (typeof payload["expiresAt"] === "number" && Number.isFinite(payload["expiresAt"])) {
    expiresAt = payload["expiresAt"] > 1e12 ? Math.floor(payload["expiresAt"] / 1e3) : payload["expiresAt"];
  } else if (typeof payload["expires_at"] === "number" && Number.isFinite(payload["expires_at"])) {
    expiresAt = payload["expires_at"] > 1e12 ? Math.floor(payload["expires_at"] / 1e3) : payload["expires_at"];
  } else if (typeof payload["expires_in"] === "number" && Number.isFinite(payload["expires_in"])) {
    expiresAt = Math.floor(nowMs / 1e3) + Math.max(0, Math.floor(payload["expires_in"]));
  }
  return {
    ok: true,
    value: {
      accessToken: rawToken,
      tokenType: "Bearer",
      audience,
      source: source2,
      ...expiresAt === void 0 ? {} : { expiresAt }
    }
  };
}
function readSymbolBridge(name) {
  try {
    const found = globalThis[Symbol.for(name)];
    if (!plain(found)) return void 0;
    if (typeof found["resourceToken"] !== "function" && typeof found["token"] !== "function") return void 0;
    return found;
  } catch {
    return void 0;
  }
}
async function resolveFromEndpoint(endpoint, audience, account, options, isExplicitOverride = false) {
  let url2;
  try {
    url2 = new URL(endpoint);
  } catch {
    return fail("UNAVAILABLE", `the host resource token endpoint is not a valid URL`, "Configure a valid http:// or https:// resource token URL.");
  }
  if (url2.protocol !== "http:" && url2.protocol !== "https:") {
    return fail("UNAVAILABLE", `the host resource token endpoint uses unsupported scheme ${url2.protocol}`, "Use http:// or https:// for the resource token endpoint.");
  }
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(new Error("timeout")), timeoutMs);
  const signal = options.signal === void 0 ? timeoutController.signal : AbortSignal.any([options.signal, timeoutController.signal]);
  const env = options.env ?? process.env;
  const envEndpoint = nonEmptyString(env[RESOURCE_TOKEN_URL_ENV]);
  const sameEnvOrigin = (() => {
    if (!isExplicitOverride) return true;
    if (envEndpoint === void 0) return false;
    try {
      return new URL(envEndpoint).origin === url2.origin;
    } catch {
      return false;
    }
  })();
  const brokerToken = nonEmptyString(options.brokerToken) ?? (sameEnvOrigin ? nonEmptyString(env[RESOURCE_TOKEN_AUTH_ENV]) : void 0);
  const headers = {
    "content-type": "application/json",
    accept: "application/json",
    ...traceHeaders(options)
  };
  if (brokerToken !== void 0) headers["authorization"] = `Bearer ${brokerToken}`;
  try {
    const response = await fetchImpl(url2.toString(), {
      method: "POST",
      headers,
      body: JSON.stringify({
        audience,
        account,
        ...options.sessionID === void 0 ? {} : { sessionID: options.sessionID }
      }),
      redirect: "error",
      signal
    });
    const text8 = await response.text().catch(() => "");
    let body = void 0;
    if (text8.trim() !== "") {
      try {
        body = JSON.parse(text8);
      } catch {
        body = text8;
      }
    }
    if (response.status === 401) {
      return fail("NEEDS_SIGN_IN", `the host could not authenticate the request for ${audience}`, "Sign in, then try again.");
    }
    if (response.status === 403) {
      return fail("PERMISSION_DENIED", `the host denied a resource token for ${audience}`, "Ask the host owner or operator to allow this audience.");
    }
    if (response.status < 200 || response.status >= 300) {
      const detail2 = safeDetail(plain(body) ? body["message"] ?? body["error"] : body);
      return fail(
        "UNAVAILABLE",
        detail2 === "" ? `the host resource token endpoint answered ${response.status}` : `the host resource token endpoint answered ${response.status}: ${detail2}`,
        "Check the host resource token service and try again."
      );
    }
    const parsed = parseTokenPayload(body, audience, "host", Date.now());
    if (parsed === void 0) {
      return fail("UNAVAILABLE", `the host resource token endpoint returned no access token for ${audience}`, "Check the host resource token response format and try again.");
    }
    return parsed;
  } catch (error2) {
    if (options.signal?.aborted) {
      return fail("UNAVAILABLE", `the resource token request for ${audience} was cancelled`, "Try again.");
    }
    const detail2 = safeDetail(error2);
    return fail(
      "UNAVAILABLE",
      detail2 === "" ? `the host resource token endpoint could not be reached` : `the host resource token endpoint could not be reached: ${detail2}`,
      "Check that the host resource token service is running, then try again."
    );
  } finally {
    clearTimeout(timer);
  }
}
async function resolveFromBridge(bridge, audience, account, options, source2) {
  try {
    let raw;
    if (typeof bridge.resourceToken === "function") {
      raw = await bridge.resourceToken(audience, {
        sessionID: options.sessionID,
        account,
        traceparent: options.traceparent,
        tracestate: options.tracestate
      });
    } else if (typeof bridge.token === "function") {
      raw = await bridge.token(audience, {
        session: options.sessionID,
        sessionID: options.sessionID,
        account,
        traceparent: options.traceparent,
        tracestate: options.tracestate
      });
    }
    const parsed = parseTokenPayload(raw, audience, source2, Date.now());
    if (parsed !== void 0) return parsed;
    return fail(
      "NEEDS_SIGN_IN",
      `the host could not issue a resource token for ${audience}`,
      "Sign in, or ask the host to grant this session access."
    );
  } catch (error2) {
    const status = plain(error2) && typeof error2["status"] === "number" ? error2["status"] : void 0;
    const rawCode = plain(error2) && typeof error2["code"] === "string" ? error2["code"].trim() : "";
    const upper = rawCode.toUpperCase();
    if (status === 403 || upper === "PERMISSION_DENIED" || rawCode === "forbidden" || rawCode === "access_denied" || rawCode === "scope_not_allowed") {
      return fail("PERMISSION_DENIED", `the host denied a resource token for ${audience}`, "Ask your workspace administrator to allow this resource.");
    }
    if (status === 400 || status === 422 || upper === "INPUT_INVALID" || rawCode === "invalid_request") {
      return fail("INPUT_INVALID", `the host rejected the resource token request for ${audience}`, "Check the declared audience and options.");
    }
    if (status !== void 0 && status >= 500 || upper === "UNAVAILABLE" || rawCode === "unavailable") {
      return fail("UNAVAILABLE", `the host resource token service is unavailable for ${audience}`, "Check the host resource token service and try again.");
    }
    return fail(
      "NEEDS_SIGN_IN",
      `the host could not issue a resource token for ${audience}`,
      "Sign in, or ask the host to grant this session access."
    );
  }
}
function readTokenFile(filePath) {
  const expanded = filePath.startsWith("~/") ? resolve2(homedir(), filePath.slice(2)) : filePath;
  try {
    const raw = readFileSync2(expanded, "utf8").trim();
    return raw === "" ? void 0 : raw;
  } catch {
    return void 0;
  }
}
async function resolveFromIntegration(integration, pluginName, account, audience) {
  const integrationID = accountName(pluginName, account);
  let connection;
  try {
    connection = await integration.connection.active(integrationID);
  } catch {
    return void 0;
  }
  if (connection === void 0 || connection === null) return void 0;
  let credential;
  try {
    credential = await integration.connection.resolve(connection);
  } catch {
    return void 0;
  }
  if (!plain(credential)) return void 0;
  if (credential["type"] === "oauth") {
    const access = nonEmptyString(credential["access"]);
    if (access === void 0) return void 0;
    const expires = typeof credential["expires"] === "number" && Number.isFinite(credential["expires"]) ? credential["expires"] : void 0;
    return {
      ok: true,
      value: {
        accessToken: access,
        tokenType: "Bearer",
        audience,
        source: "opencode",
        ...expires === void 0 ? {} : { expiresAt: expires }
      }
    };
  }
  if (credential["type"] === "key") {
    const key = nonEmptyString(credential["key"]);
    if (key === void 0) return void 0;
    return {
      ok: true,
      value: {
        accessToken: key,
        tokenType: "Bearer",
        audience,
        source: "opencode"
      }
    };
  }
  return void 0;
}
async function resourceToken(audience, options = {}) {
  if (typeof audience !== "string" || !AUDIENCE_NAME.test(audience)) {
    return fail(
      "INPUT_INVALID",
      `audience ${JSON.stringify(audience)} is not a valid service audience`,
      "Pass a lowercase service audience such as artifacts or models."
    );
  }
  if (options.manifest !== void 0) {
    const declared = options.manifest.audiences ?? [];
    if (!declared.includes(audience)) {
      return fail(
        "PERMISSION_DENIED",
        `${options.manifest.plugin.name} does not declare audience "${audience}" in capabilities.audiences`,
        `Add "${audience}" to capabilities.audiences in package.json.`
      );
    }
  }
  const account = nonEmptyString(options.account) ?? DEFAULT_ALIAS;
  const env = options.env ?? process.env;
  const configuredNeutralSymbol = nonEmptyString(options.accessorSymbol) ?? optionValue(options.options, account, "resourceTokenAccessor");
  const hasConfiguredNeutralBridge = configuredNeutralSymbol !== void 0 && readSymbolBridge(configuredNeutralSymbol) !== void 0;
  const hasDefaultNeutralBridge = readSymbolBridge(DEFAULT_RESOURCE_TOKEN_SYMBOL) !== void 0;
  const hasNeutralBridge = configuredNeutralSymbol !== void 0 ? hasConfiguredNeutralBridge : hasDefaultNeutralBridge;
  const explicitEndpoint = nonEmptyString(options.endpoint) ?? optionValue(options.options, account, "resourceTokenEndpoint");
  const envEndpoint = nonEmptyString(env[RESOURCE_TOKEN_URL_ENV]);
  const brokerToken = nonEmptyString(options.brokerToken) ?? nonEmptyString(env[RESOURCE_TOKEN_AUTH_ENV]);
  const endpoint = explicitEndpoint ?? (envEndpoint !== void 0 && (brokerToken !== void 0 || !hasNeutralBridge) ? envEndpoint : void 0);
  if (endpoint !== void 0) {
    return resolveFromEndpoint(endpoint, audience, account, options, explicitEndpoint !== void 0);
  }
  if (configuredNeutralSymbol !== void 0) {
    const bridge = readSymbolBridge(configuredNeutralSymbol);
    if (bridge === void 0) {
      return fail(
        "NEEDS_SIGN_IN",
        `the configured host resource token accessor is unavailable for ${audience}`,
        "Check that the host registered its resource token bridge, or sign in again."
      );
    }
    return resolveFromBridge(bridge, audience, account, options, "host");
  }
  const defaultNeutralBridge = readSymbolBridge(DEFAULT_RESOURCE_TOKEN_SYMBOL);
  if (defaultNeutralBridge !== void 0) {
    return resolveFromBridge(defaultNeutralBridge, audience, account, options, "host");
  }
  const pluginName = options.manifest?.plugin.name ?? nonEmptyString(options.plugin) ?? audience;
  if (options.integration !== void 0) {
    const fromIntegration = await resolveFromIntegration(options.integration, pluginName, account, audience);
    if (fromIntegration !== void 0) return fromIntegration;
  }
  if (options.oidcToken !== void 0) {
    try {
      const resolved = await options.oidcToken(audience, { account, ...options.sessionID === void 0 ? {} : { sessionID: options.sessionID } });
      const parsed = parseTokenPayload(resolved, audience, "opencode", Date.now());
      if (parsed !== void 0) return parsed;
    } catch (error2) {
      const detail2 = safeDetail(error2);
      return fail(
        "NEEDS_SIGN_IN",
        detail2 === "" ? `sign-in for ${audience} failed` : `sign-in for ${audience} failed: ${detail2}`,
        "Run /connect to sign in again."
      );
    }
  }
  const staticToken = nonEmptyString(options.staticToken) ?? optionValue(options.options, account, "token") ?? (() => {
    const file2 = optionValue(options.options, account, "tokenFile");
    return file2 === void 0 ? void 0 : readTokenFile(file2);
  })();
  if (staticToken !== void 0) {
    return {
      ok: true,
      value: {
        accessToken: staticToken,
        tokenType: "Bearer",
        audience,
        source: "opencode"
      }
    };
  }
  return fail(
    "NEEDS_SIGN_IN",
    `${audience} is not signed in for account ${account}`,
    "Run /connect to sign in, or configure a host resource token accessor."
  );
}
function connectorScopeString(options) {
  const explicit = nonEmptyString(options.scope);
  if (explicit !== void 0) return explicit;
  if (Array.isArray(options.scopes) && options.scopes.length > 0) {
    const joined = options.scopes.map((item2) => item2.trim()).filter(Boolean).join(" ");
    return joined === "" ? void 0 : joined;
  }
  return void 0;
}
function connectorBrokerEndpoint(options, account) {
  if (options === void 0) return void 0;
  const accounts = options["accounts"];
  if (plain(accounts) && plain(accounts[account])) {
    const broker = accounts[account]["broker"];
    if (plain(broker)) {
      const endpoint = nonEmptyString(broker["endpoint"]);
      if (endpoint !== void 0) return endpoint;
    }
  }
  return nonEmptyString(options["connectorTokenEndpoint"]);
}
function parseConnectorPayload(payload, kind, source2, nowMs) {
  if (typeof payload === "string") {
    const token = payload.trim();
    if (token === "") return void 0;
    return { ok: true, value: { accessToken: token, tokenType: "Bearer", kind, source: source2 } };
  }
  if (!plain(payload)) return void 0;
  const rawToken = nonEmptyString(payload["accessToken"]) ?? nonEmptyString(payload["access_token"]) ?? nonEmptyString(payload["token"]);
  if (rawToken === void 0) return void 0;
  const nowSec = Math.floor(nowMs / 1e3);
  let expiresAt;
  let expiresIn;
  if (typeof payload["expiresAt"] === "number" && Number.isFinite(payload["expiresAt"])) {
    expiresAt = payload["expiresAt"] > 1e12 ? Math.floor(payload["expiresAt"] / 1e3) : payload["expiresAt"];
  } else if (typeof payload["expires_at"] === "number" && Number.isFinite(payload["expires_at"])) {
    expiresAt = payload["expires_at"] > 1e12 ? Math.floor(payload["expires_at"] / 1e3) : payload["expires_at"];
  }
  if (typeof payload["expiresIn"] === "number" && Number.isFinite(payload["expiresIn"])) {
    expiresIn = Math.max(0, Math.floor(payload["expiresIn"]));
  } else if (typeof payload["expires_in"] === "number" && Number.isFinite(payload["expires_in"])) {
    expiresIn = Math.max(0, Math.floor(payload["expires_in"]));
  }
  if (expiresAt === void 0 && expiresIn !== void 0) {
    expiresAt = nowSec + expiresIn;
  } else if (expiresAt !== void 0 && expiresIn === void 0) {
    const expiresSec = expiresAt > 1e12 ? Math.floor(expiresAt / 1e3) : expiresAt;
    expiresIn = Math.max(0, Math.floor(expiresSec - nowSec));
  }
  const orgId = nonEmptyString(payload["orgId"]) ?? nonEmptyString(payload["org_id"]);
  const scope2 = nonEmptyString(payload["scope"]);
  const rawScopes = Array.isArray(payload["grantedScopes"]) ? payload["grantedScopes"] : Array.isArray(payload["scopes"]) ? payload["scopes"] : void 0;
  const grantedScopes = rawScopes !== void 0 ? rawScopes.filter((item2) => typeof item2 === "string" && item2.trim() !== "") : scope2 !== void 0 ? scope2.split(/[,\s]+/).map((item2) => item2.trim()).filter(Boolean) : void 0;
  const email3 = nonEmptyString(payload["email"]);
  const domain2 = nonEmptyString(payload["domain"]);
  return {
    ok: true,
    value: {
      accessToken: rawToken,
      tokenType: "Bearer",
      kind,
      source: source2,
      ...expiresAt === void 0 ? {} : { expiresAt },
      ...expiresIn === void 0 ? {} : { expiresIn },
      ...orgId === void 0 ? {} : { orgId },
      ...scope2 === void 0 ? {} : { scope: scope2 },
      ...grantedScopes === void 0 ? {} : { grantedScopes },
      ...email3 === void 0 ? {} : { email: email3 },
      ...domain2 === void 0 ? {} : { domain: domain2 }
    }
  };
}
function readConnectorBridge(name) {
  try {
    const found = globalThis[Symbol.for(name)];
    if (typeof found === "function") return found;
    if (!plain(found)) return void 0;
    if (typeof found["connectorToken"] !== "function" && typeof found["token"] !== "function") return void 0;
    return found;
  } catch {
    return void 0;
  }
}
function classifyConnectorError(error2, kind) {
  const codeField = plain(error2) && typeof error2["code"] === "string" ? error2["code"] : void 0;
  const detail2 = safeDetail(error2);
  const lower = detail2.toLowerCase();
  const prefix = codeField === "PERMISSION_DENIED" || codeField === "INPUT_INVALID" || codeField === "UNAVAILABLE" || codeField === "NEEDS_SIGN_IN" ? codeField : detail2.startsWith("PERMISSION_DENIED:") || lower.includes("forbidden") || lower.includes("scope_not_allowed") || lower.includes("principal_disabled") || lower.includes("403") ? "PERMISSION_DENIED" : detail2.startsWith("INPUT_INVALID:") || lower.includes("invalid") || lower.includes("400") ? "INPUT_INVALID" : detail2.startsWith("UNAVAILABLE:") || lower.includes("unavailable") || lower.includes("timeout") || lower.includes("network") || lower.includes("econn") || lower.includes("502") || lower.includes("503") ? "UNAVAILABLE" : "NEEDS_SIGN_IN";
  switch (prefix) {
    case "PERMISSION_DENIED":
      return fail("PERMISSION_DENIED", detail2 === "" ? `the host denied a connector token for ${kind}` : detail2, "Ask your workspace administrator to allow this connector.");
    case "INPUT_INVALID":
      return fail("INPUT_INVALID", detail2 === "" ? `the connector token request for ${kind} was invalid` : detail2, "Check the connector kind and requested scopes.");
    case "UNAVAILABLE":
      return fail("UNAVAILABLE", detail2 === "" ? `the host connector token service is unavailable for ${kind}` : detail2, "Try again; if it keeps failing, check the host connector broker.");
    case "NEEDS_SIGN_IN":
      return fail(
        "NEEDS_SIGN_IN",
        detail2 === "" ? `the host could not issue a connector token for ${kind}` : detail2,
        `Authorize ${kind} in your workspace connector settings, then try again.`
      );
  }
}
async function resolveConnectorFromEndpoint(endpoint, kind, account, options) {
  let url2;
  try {
    url2 = new URL(endpoint);
  } catch {
    return fail("UNAVAILABLE", `the host connector token endpoint is not a valid URL`, "Configure a valid http:// or https:// connector token URL.");
  }
  if (url2.protocol !== "http:" && url2.protocol !== "https:") {
    return fail("UNAVAILABLE", `the host connector token endpoint uses unsupported scheme ${url2.protocol}`, "Use http:// or https:// for the connector token endpoint.");
  }
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(new Error("timeout")), timeoutMs);
  const signal = options.signal === void 0 ? timeoutController.signal : AbortSignal.any([options.signal, timeoutController.signal]);
  const env = options.env ?? process.env;
  const brokerToken = options.brokerToken ?? nonEmptyString(env[CONNECTOR_TOKEN_AUTH_ENV]);
  const headers = {
    "content-type": "application/json",
    accept: "application/json",
    ...traceHeaders(options)
  };
  if (brokerToken !== void 0) headers["authorization"] = `Bearer ${brokerToken}`;
  const scope2 = connectorScopeString(options);
  try {
    const response = await fetchImpl(url2.toString(), {
      method: "POST",
      headers,
      body: JSON.stringify({
        kind,
        ...options.orgId === void 0 ? {} : { orgId: options.orgId },
        ...scope2 === void 0 ? {} : { scope: scope2 },
        ...options.sessionID === void 0 ? {} : { sessionID: options.sessionID },
        ...options.forceRefresh === true ? { forceRefresh: true } : {}
      }),
      redirect: "error",
      signal
    });
    const text8 = await response.text().catch(() => "");
    let body = void 0;
    if (text8.trim() !== "") {
      try {
        body = JSON.parse(text8);
      } catch {
        body = text8;
      }
    }
    if (response.status === 401) {
      return fail("NEEDS_SIGN_IN", `the host could not authenticate the connector request for ${kind}`, `Authorize ${kind} in your workspace connector settings, then try again.`);
    }
    if (response.status === 403) {
      const detail2 = safeDetail(plain(body) ? body["message"] ?? body["error"] : body);
      return fail(
        "PERMISSION_DENIED",
        detail2 === "" ? `the host denied a connector token for ${kind}` : `the host denied a connector token for ${kind}: ${detail2}`,
        "Ask your workspace administrator to allow this connector."
      );
    }
    if (response.status === 400 || response.status === 422) {
      const detail2 = safeDetail(plain(body) ? body["message"] ?? body["error"] : body);
      return fail("INPUT_INVALID", detail2 === "" ? `the host rejected the connector token request for ${kind}` : detail2, "Check the connector kind and requested scopes.");
    }
    if (response.status < 200 || response.status >= 300) {
      const detail2 = safeDetail(plain(body) ? body["message"] ?? body["error"] : body);
      return fail(
        "UNAVAILABLE",
        detail2 === "" ? `the host connector token endpoint answered ${response.status}` : `the host connector token endpoint answered ${response.status}: ${detail2}`,
        "Check the host connector token service and try again."
      );
    }
    const parsed = parseConnectorPayload(body, kind, "host", Date.now());
    if (parsed === void 0) {
      return fail("UNAVAILABLE", `the host connector token endpoint returned no access token for ${kind}`, "Check the host connector token response format and try again.");
    }
    return parsed;
  } catch (error2) {
    if (options.signal?.aborted) {
      return fail("UNAVAILABLE", `the connector token request for ${kind} was cancelled`, "Try again.");
    }
    const detail2 = safeDetail(error2);
    return fail(
      "UNAVAILABLE",
      detail2 === "" ? `the host connector token endpoint could not be reached` : `the host connector token endpoint could not be reached: ${detail2}`,
      "Check that the host connector token service is running, then try again."
    );
  } finally {
    clearTimeout(timer);
  }
}
async function resolveConnectorFromBridge(bridge, kind, account, options) {
  const scope2 = connectorScopeString(options);
  const callInput = {
    ...options.orgId === void 0 ? {} : { orgId: options.orgId },
    ...scope2 === void 0 ? {} : { scope: scope2 },
    ...options.scopes === void 0 ? {} : { scopes: options.scopes },
    account,
    ...options.sessionID === void 0 ? {} : { sessionID: options.sessionID },
    ...options.forceRefresh === true ? { forceRefresh: true } : {},
    traceparent: options.traceparent,
    tracestate: options.tracestate
  };
  try {
    let raw;
    if (typeof bridge === "function") {
      raw = await bridge(kind, callInput);
    } else if (typeof bridge.connectorToken === "function") {
      raw = await bridge.connectorToken(kind, callInput);
    } else if (typeof bridge.token === "function") {
      raw = await bridge.token(kind, { ...callInput, session: options.sessionID });
    }
    if (plain(raw) && raw["ok"] === false) {
      const code = raw["code"];
      const detail2 = safeDetail(raw["what"] ?? raw["message"] ?? raw["error"]);
      const next = safeDetail(raw["next"]) || `Authorize ${kind} in your workspace connector settings, then try again.`;
      if (code === "PERMISSION_DENIED" || code === "INPUT_INVALID" || code === "UNAVAILABLE" || code === "NEEDS_SIGN_IN") {
        return fail(code, detail2 === "" ? `the host could not issue a connector token for ${kind}` : detail2, next);
      }
      return classifyConnectorError({ code, message: detail2 }, kind);
    }
    const parsed = parseConnectorPayload(raw, kind, "host", Date.now());
    if (parsed !== void 0) return parsed;
    return fail(
      "NEEDS_SIGN_IN",
      `the host could not issue a connector token for ${kind}`,
      `Authorize ${kind} in your workspace connector settings, then try again.`
    );
  } catch (error2) {
    return classifyConnectorError(error2, kind);
  }
}
async function connectorToken(kind, options = {}) {
  if (typeof kind !== "string" || !CONNECTOR_KIND.test(kind)) {
    return fail(
      "INPUT_INVALID",
      `connector kind ${JSON.stringify(kind)} is not valid`,
      "Pass a lowercase connector kind such as slack or gws."
    );
  }
  const account = nonEmptyString(options.account) ?? DEFAULT_ALIAS;
  if (!isAlias(account)) {
    return fail(
      "INPUT_INVALID",
      `account ${JSON.stringify(account)} is not valid`,
      "Pass a lowercase account alias such as default or work."
    );
  }
  const env = options.env ?? process.env;
  const endpoint = nonEmptyString(options.endpoint) ?? connectorBrokerEndpoint(options.options, account) ?? nonEmptyString(env[CONNECTOR_TOKEN_URL_ENV]);
  if (endpoint !== void 0) {
    return resolveConnectorFromEndpoint(endpoint, kind, account, options);
  }
  const configuredSymbol = nonEmptyString(options.accessorSymbol) ?? optionValue(options.options, account, "connectorTokenAccessor");
  if (configuredSymbol !== void 0) {
    const bridge = readConnectorBridge(configuredSymbol);
    if (bridge === void 0) {
      return fail(
        "NEEDS_SIGN_IN",
        `the configured host connector token accessor is unavailable for ${kind}`,
        `Check that the host registered its connector token bridge, or authorize ${kind} in your workspace settings.`
      );
    }
    return resolveConnectorFromBridge(bridge, kind, account, options);
  }
  const defaultBridge = readConnectorBridge(DEFAULT_CONNECTOR_TOKEN_SYMBOL);
  if (defaultBridge !== void 0) {
    return resolveConnectorFromBridge(defaultBridge, kind, account, options);
  }
  const sharedBridge = readConnectorBridge(DEFAULT_RESOURCE_TOKEN_SYMBOL);
  if (sharedBridge !== void 0 && !isFunctionOnly(sharedBridge) && typeof sharedBridge.connectorToken === "function") {
    return resolveConnectorFromBridge(sharedBridge, kind, account, options);
  }
  const pluginName = options.manifest?.plugin.name ?? nonEmptyString(options.plugin) ?? kind;
  if (options.integration !== void 0) {
    const fromIntegration = await resolveFromIntegration(options.integration, pluginName, account, kind);
    if (fromIntegration !== void 0 && fromIntegration.ok) {
      return {
        ok: true,
        value: {
          accessToken: fromIntegration.value.accessToken,
          tokenType: "Bearer",
          kind,
          source: "opencode",
          ...fromIntegration.value.expiresAt === void 0 ? {} : { expiresAt: fromIntegration.value.expiresAt }
        }
      };
    }
  }
  return fail(
    "NEEDS_SIGN_IN",
    `${kind} connector is not authorized for account ${account}`,
    `Authorize ${kind} in your workspace connector settings, or configure a host connector token bridge.`
  );
}
function isFunctionOnly(value) {
  return typeof value === "function";
}
var ENV_NAME_RE = /^[A-Z_][A-Z0-9_]*$/;
function resolveCredential(profile, env = process.env) {
  const rawProfile = profile.profile;
  if (!plain(rawProfile)) return { ok: true, value: void 0 };
  const entry = rawProfile["credential"];
  if (entry === void 0) return { ok: true, value: void 0 };
  if (!plain(entry)) {
    return { ok: false, problems: [`options.accounts.${profile.alias}.credential: must be a credential descriptor`] };
  }
  if (entry["kind"] === "env") {
    const name = entry["name"];
    if (typeof name !== "string" || !ENV_NAME_RE.test(name)) {
      return { ok: false, problems: [`options.accounts.${profile.alias}.credential.name: must be an environment variable name such as ASHBY_API_KEY`] };
    }
    const secret = nonEmptyString(env[name]);
    if (secret === void 0) {
      return { ok: false, problems: [`NEEDS_SIGN_IN: ${profile.alias} requires environment variable ${name}. Next step: set ${name} and retry.`] };
    }
    return { ok: true, value: { alias: profile.alias, secret, source: { kind: "env", name } } };
  }
  if (entry["kind"] === "pasted") {
    const secret = nonEmptyString(entry["value"]) ?? nonEmptyString(rawProfile["apiKey"]);
    if (secret === void 0) {
      return { ok: false, problems: [`NEEDS_SIGN_IN: ${profile.alias} has no pasted credential value. Next step: supply the credential and retry.`] };
    }
    return { ok: true, value: { alias: profile.alias, secret, source: { kind: "pasted" } } };
  }
  return { ok: false, problems: [`options.accounts.${profile.alias}.credential.kind: must be "env" or "pasted"`] };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-GHTB75QG.js
import { hostname as hostname3, userInfo } from "node:os";
import { homedir as homedir2 } from "node:os";
import { join } from "node:path";
var plain2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function localIdentity(identity = {}) {
  const user = identity.user ?? safeUser();
  const host2 = identity.host ?? safeHost();
  return `os-user:${user}@${host2}`;
}
function safeUser() {
  try {
    const user = userInfo().username;
    if (user) return user;
  } catch {
  }
  return process.env["USER"] ?? "unknown";
}
function safeHost() {
  try {
    const host2 = hostname3();
    if (host2) return host2;
  } catch {
  }
  return "unknown";
}
function profileSchema(manifest2) {
  const properties = manifest2.options["properties"];
  if (!plain2(properties)) return void 0;
  const accounts = properties["accounts"];
  if (!plain2(accounts)) return void 0;
  const additional = accounts["additionalProperties"];
  return plain2(additional) || typeof additional === "boolean" ? additional : void 0;
}
function profileProblems(schema, profile, alias) {
  if (schema === void 0) return [`options.accounts.${alias}: the manifest declares no profile schema`];
  let validator2;
  try {
    validator2 = fromJSONSchema(schema);
  } catch {
    return [`options.accounts.${alias}: the manifest's profile schema is not a JSON Schema this package can check`];
  }
  const result = validator2.safeParse(profile);
  if (result.success) return [];
  return result.error.issues.flatMap((issue2) => {
    if (issue2.code === "unrecognized_keys") {
      return issue2.keys.map((key) => `options.accounts.${alias}.${[...issue2.path, key].join(".")}: is not a profile field the plugin declares`);
    }
    return [`options.accounts.${alias}${issue2.path.length === 0 ? "" : `.${issue2.path.join(".")}`}: ${issue2.message}`];
  });
}
function accountsOf(manifest2, options = {}) {
  const declared = manifest2.accounts;
  if (declared === void 0) return { ok: true, value: { plugin: manifest2.plugin.name, mechanism: void 0, accounts: [] } };
  const problems = [];
  const raw = options["accounts"];
  if (raw !== void 0 && !plain2(raw)) return { ok: false, problems: ["options.accounts: must be a map of alias to profile"] };
  const entries = raw === void 0 ? [] : Object.entries(raw);
  if (declared.via === "local" && entries.some(([alias]) => alias !== DEFAULT_ALIAS)) {
    problems.push("options.accounts: a local plugin has one account, named default");
  }
  const profiles = [];
  if (entries.length === 0) {
    profiles.push({ alias: DEFAULT_ALIAS, ...declared.via === "local" ? { identity: localIdentity() } : {} });
  } else {
    const schema = profileSchema(manifest2);
    for (const [alias, value] of entries) {
      const bad = aliasProblem(alias, `options.accounts.${alias}`);
      if (bad !== void 0) {
        problems.push(bad);
        continue;
      }
      if (!plain2(value)) {
        problems.push(`options.accounts.${alias}: must be an object`);
        continue;
      }
      problems.push(...profileProblems(schema, value, alias));
      profiles.push({ alias, profile: value, ...declared.via === "local" ? { identity: localIdentity() } : {} });
    }
  }
  return problems.length === 0 ? { ok: true, value: { plugin: manifest2.plugin.name, mechanism: declared.via, accounts: profiles } } : { ok: false, problems };
}
var message = (error2) => error2 instanceof Error ? error2.message : String(error2);
async function registerAccounts(context, request) {
  const plan = accountsOf(request.manifest, request.options ?? {});
  if (!plan.ok) return { mechanism: request.manifest.accounts?.via, accounts: [], problems: plan.problems };
  const { mechanism, accounts } = plan.value;
  if (mechanism === void 0) return { mechanism, accounts: [], problems: [] };
  const registered = accounts.map((account) => ({ alias: account.alias, name: accountName(plan.value.plugin, account.alias) }));
  if (mechanism === "local") return { mechanism, accounts: registered, problems: [] };
  const problems = [];
  if (mechanism === "integration") {
    if (request.auth === void 0) {
      return { mechanism, accounts: registered, problems: ["accounts: the integration mechanism needs auth methods for each alias"] };
    }
    try {
      await context.integration.transform((raw) => {
        const editor = raw;
        for (const account of accounts) {
          const id = accountName(plan.value.plugin, account.alias);
          try {
            editor.update(id, (integration) => {
              integration.name = accountLabel(request.manifest.plugin.title, account.alias);
            });
            for (const method of request.auth?.(account, id) ?? []) {
              editor.method.update({ ...method, integrationID: id });
            }
          } catch (error2) {
            problems.push(`accounts.${account.alias}: the integration ${id} could not be registered: ${message(error2)}`);
          }
        }
      });
    } catch (error2) {
      problems.push(`accounts: the integration transform failed: ${message(error2)}`);
    }
    return { mechanism, accounts: registered, problems };
  }
  if (request.server === void 0) {
    return { mechanism, accounts: registered, problems: ["accounts: the mcp mechanism needs a server config for each alias"] };
  }
  try {
    await context.mcp.transform((raw) => {
      const editor = raw;
      for (const account of accounts) {
        const name = accountName(plan.value.plugin, account.alias);
        try {
          editor.set(name, request.server(account, name));
        } catch (error2) {
          problems.push(`accounts.${account.alias}: the MCP server ${name} could not be registered: ${message(error2)}`);
        }
      }
    });
  } catch (error2) {
    problems.push(`accounts: the MCP transform failed: ${message(error2)}`);
  }
  return { mechanism, accounts: registered, problems };
}
function resolveAccount(accounts, input = {}) {
  const aliases = accounts.map((account) => account.alias);
  const named = input.account;
  if (named !== void 0 && named !== null) {
    if (typeof named !== "string" || !aliases.includes(named)) {
      return {
        ok: false,
        code: "ACCOUNT_UNKNOWN",
        what: typeof named === "string" ? `this plugin has no account "${named}"` : "account must be an alias, such as work",
        next: aliases.length === 0 ? "Leave account out: this plugin signs in to no accounts." : `Pass account, one of: ${aliases.join(", ")}.`
      };
    }
    return { ok: true, alias: named };
  }
  if (accounts.length === 0) return { ok: true, alias: DEFAULT_ALIAS };
  if (accounts.length === 1) return { ok: true, alias: accounts[0].alias };
  return {
    ok: false,
    code: "ACCOUNT_REQUIRED",
    what: `this plugin has ${accounts.length} accounts and the call names none`,
    next: `Pass account, one of: ${aliases.join(", ")}.`
  };
}
var ACCOUNT_STATES = ["ready", "needs_sign_in", "error"];
var SHORTFALL_FIXES = ["sign_in", "settings", "provider_admin", "none"];
var IDENTITY_MAX = 320;
var REASON_MAX = 160;
function redactReason(reason) {
  if (typeof reason !== "string" || reason.length === 0) return "No reason was given.";
  let text8 = reason.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().replace(/([?&][^=\s&]+)=[^&\s]*/g, "$1=\u2026").replace(/\b(Bearer|Basic)\s+\S+/gi, "$1 \u2026").replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, "\u2026").replace(/\b(?:sk|pk|rk|ghp|gho|ghs|xox[abp])[-_][A-Za-z0-9_-]{12,}\b/g, "\u2026").replace(/\b[A-Za-z0-9_-]{40,}\b/g, "\u2026");
  if (text8.length === 0) text8 = "No reason was given.";
  if (text8.length > REASON_MAX) {
    let end = REASON_MAX - 1;
    const code = text8.charCodeAt(end - 1);
    if (end > 0 && code >= 55296 && code <= 56319) end--;
    text8 = `${text8.slice(0, end)}\u2026`;
  }
  return text8;
}
function statusShortfall(shortfall) {
  return {
    what: redactReason(shortfall.what),
    fix: shortfall.fix,
    ...shortfall.signIn === void 0 ? {} : { signIn: { ...shortfall.signIn } }
  };
}
function accountStatus(alias, signal) {
  if (signal === void 0) return { alias, state: "needs_sign_in", reason: "Not signed in yet." };
  return {
    alias,
    state: signal.state,
    ...signal.integrationID === void 0 ? {} : { integrationID: signal.integrationID },
    ...signal.server === void 0 ? {} : { server: signal.server },
    ...signal.credentials === void 0 || signal.credentials.length === 0 ? {} : {
      credentials: signal.credentials.map((credential) => ({
        credentialID: credential.credentialID,
        active: credential.active,
        ...credential.email === void 0 ? {} : { email: credential.email },
        ...credential.workspace === void 0 ? {} : { workspace: credential.workspace },
        ...credential.user === void 0 ? {} : { user: credential.user }
      }))
    },
    ...signal.owner === void 0 ? {} : { owner: signal.owner },
    ...signal.state === "ready" || signal.reason === void 0 ? {} : { reason: redactReason(signal.reason) },
    ...signal.shortfalls === void 0 || signal.shortfalls.length === 0 ? {} : { shortfalls: signal.shortfalls.map(statusShortfall) }
  };
}
function accountStatuses(accounts, signals = {}) {
  if (accounts.length === 0) return [];
  return accounts.map((account) => accountStatus(account.alias, signals[account.alias]));
}
var SIGN_IN_NEXT = "Sign in to the account that needs it, then read status again.";
function statusAnswer(input) {
  const problems = [...input.problems ?? []];
  const unguarded = input.unguardedAgents;
  if (!unguarded.ok) problems.push(unguarded.error);
  const needsSignIn = input.accounts.some((account) => account.state === "needs_sign_in");
  return {
    name: input.manifest.plugin.name,
    version: input.version,
    host: { version: input.hostVersion, range: input.manifest.plugin.host.opencode, tested: [...input.manifest.plugin.host.tested] },
    state: problems.length > 0 ? "error" : needsSignIn ? "needs_sign_in" : "ready",
    accounts: [...input.accounts],
    unguardedAgents: unguarded.ok ? [...unguarded.agents] : [],
    nextStep: problems.length > 0 ? redactReason(problems[0]) : needsSignIn ? SIGN_IN_NEXT : null
  };
}
var STATUS_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    version: { type: "string", minLength: 1 },
    host: {
      type: "object",
      properties: {
        version: { type: "string", minLength: 1 },
        range: { type: "string", minLength: 1 },
        tested: { type: "array", minItems: 1, items: { type: "string" } }
      },
      required: ["version", "range", "tested"],
      additionalProperties: false
    },
    state: { type: "string", enum: [...ACCOUNT_STATES] },
    accounts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          alias: { type: "string", minLength: 1 },
          state: { type: "string", enum: [...ACCOUNT_STATES] },
          integrationID: { type: "string", minLength: 1, maxLength: IDENTITY_MAX },
          server: { type: "string", minLength: 1, maxLength: IDENTITY_MAX },
          credentials: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              properties: {
                credentialID: { type: "string", minLength: 1, maxLength: IDENTITY_MAX },
                active: { type: "boolean" },
                email: { type: "string", minLength: 1, maxLength: IDENTITY_MAX },
                workspace: { type: "string", minLength: 1, maxLength: IDENTITY_MAX },
                user: { type: "string", minLength: 1, maxLength: IDENTITY_MAX }
              },
              required: ["credentialID", "active"],
              additionalProperties: false
            }
          },
          owner: { type: "object", additionalProperties: true },
          reason: { type: "string", maxLength: REASON_MAX },
          shortfalls: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              properties: {
                what: { type: "string", minLength: 1, maxLength: REASON_MAX },
                fix: { type: "string", enum: [...SHORTFALL_FIXES] },
                signIn: { type: "object", additionalProperties: true }
              },
              required: ["what", "fix"],
              additionalProperties: false
            }
          }
        },
        required: ["alias", "state"],
        additionalProperties: false
      }
    },
    unguardedAgents: { type: "array", items: { type: "string" } },
    nextStep: {}
  },
  required: ["name", "version", "host", "state", "accounts", "unguardedAgents", "nextStep"],
  additionalProperties: false
};
function defaultEventLogPath(name) {
  const data = process.env["XDG_DATA_HOME"] || join(homedir2(), ".local", "share");
  return join(data, "opencode", "plugin-data", name, "events.jsonl");
}
var SAFE_TEXT_MAX = 128;
function safeText(value, fallback) {
  const text8 = value.trim() === "" ? fallback : value;
  if (secretKinds(text8).length > 0) return "redacted";
  const plain23 = text8.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  if (plain23 === "") return fallback;
  return plain23.length > SAFE_TEXT_MAX ? plain23.slice(0, SAFE_TEXT_MAX) : plain23;
}
function reasonOf(status) {
  if (status.state === "ready") return void 0;
  const reason = redactReason(status.reason);
  if (reason === "No reason was given.") return void 0;
  return secretKinds(reason).length > 0 ? "redacted" : reason;
}
function eventNameOf(previous, state) {
  if (state === "ready") return previous === "ready" ? void 0 : "account.signed_in";
  if (state === "needs_sign_in") {
    if (previous === "needs_sign_in") return void 0;
    return previous === "ready" ? "account.signed_out" : "account.needs_sign_in";
  }
  return void 0;
}
function createAccountTelemetry(manifest2, wiring) {
  const deployment = wiring?.deployment !== void 0 && wiring.deployment.trim() !== "" ? safeText(wiring.deployment, "") : void 0;
  const source2 = {
    component: manifest2.plugin.name,
    version: safeText(wiring?.version ?? "", "unknown"),
    ...deployment === void 0 || deployment === "" ? {} : { deployment }
  };
  let log;
  try {
    log = createEventLog({ path: wiring?.path ?? defaultEventLogPath(manifest2.plugin.name) });
  } catch {
    log = void 0;
  }
  const seen = /* @__PURE__ */ new Map();
  return {
    record(statuses, trace) {
      if (log === void 0) return;
      const traceparent = trace?.traceparent !== void 0 && isTraceparent(trace.traceparent) ? trace.traceparent : startTraceparent();
      const tracestate = trace?.traceparent !== void 0 && isTraceparent(trace.traceparent) && trace?.tracestate !== void 0 && isTracestate(trace.tracestate) ? trace.tracestate : void 0;
      for (const status of statuses) {
        if (!isAlias(status.alias)) continue;
        const previous = seen.get(status.alias);
        if (previous === status.state) continue;
        seen.set(status.alias, status.state);
        const type = eventNameOf(previous, status.state);
        if (type === void 0) continue;
        try {
          const reason = reasonOf(status);
          const owner = status.owner?.id;
          const event = createEvent({
            type,
            version: 1,
            source: source2,
            ...typeof owner === "string" && owner.trim() !== "" ? { subjects: { acct: owner.trim() } } : {},
            ...traceparent === void 0 ? {} : { traceparent },
            ...tracestate === void 0 ? {} : { tracestate },
            fields: {
              account: status.alias,
              state: status.state,
              ...reason === void 0 ? {} : { reason }
            }
          });
          log.append(event);
        } catch {
        }
      }
    }
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-BXFQPFVH.js
var BUS_EVENTS = ["changed", "status", "account"];
var BUS_STATES = ["ready", "needs_sign_in", "error"];
var REASON_MAX2 = 160;
var PLUGIN_NAME2 = /^[a-z0-9]{1,31}$/;
function isPluginName(value) {
  return typeof value === "string" && PLUGIN_NAME2.test(value);
}
function assertPluginName(name) {
  if (isPluginName(name)) return;
  const shown = typeof name === "string" ? `"${name}"` : typeof name;
  throw new Error(`bus: ${shown} is not a plugin name. Next step: use 1 to 31 lowercase letters or digits, with no hyphen (contract \xA73).`);
}
var CAPABILITY_SEGMENT = "[a-z][a-z0-9-]*";
function capabilityPattern(name) {
  return `^${name}\\.${CAPABILITY_SEGMENT}(?:\\.${CAPABILITY_SEGMENT})*$`;
}
function serialise(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return void 0;
  }
}
function holdsSecret(text8) {
  return secretKinds(text8).length > 0;
}
var ACCOUNT = ALIAS_PATTERN;
var ONE_LINE_RE = /^[^\r\n]+$/;
var ACCOUNT_EXPECTATION = "must be an account alias: lowercase letters and digits, starting with a letter (contract \xA75)";
function validatorsFor(name) {
  const capability = new RegExp(capabilityPattern(name));
  const changed = object({
    capability: string2().refine((value) => capability.test(value), { error: `must be this plugin's capability id, ${name}.<capability>` }),
    account: string2().min(1).max(32).refine((value) => ACCOUNT.test(value), { error: ACCOUNT_EXPECTATION }),
    reason: string2().min(1, { error: "must not be empty" }).max(REASON_MAX2, { error: `must be at most ${REASON_MAX2} characters` }).refine((value) => ONE_LINE_RE.test(value), { error: `must be 1 to ${REASON_MAX2} characters on one line` })
  }).strict();
  const status = object({ state: _enum([...BUS_STATES]) }).strict();
  const account = object({ account: string2().min(1).max(32).refine((value) => ACCOUNT.test(value), { error: ACCOUNT_EXPECTATION }), state: _enum([...BUS_STATES]) }).strict();
  return {
    changed: validator("bus.changed", changed),
    status: validator("bus.status", status),
    account: validator("bus.account", account)
  };
}
var cache = /* @__PURE__ */ new Map();
function busValidators(name) {
  assertPluginName(name);
  const existing = cache.get(name);
  if (existing !== void 0) return existing;
  const built = validatorsFor(name);
  cache.set(name, built);
  return built;
}
function schemaOf(validator2) {
  const schema = validator2.jsonSchema();
  if (schema["type"] !== "object" || schema["additionalProperties"] !== false) {
    throw new Error("bus: an event schema must be a closed object");
  }
  return schema;
}
function busEvents(name) {
  const validators = busValidators(name);
  return {
    changed: { schema: schemaOf(validators.changed) },
    status: { schema: schemaOf(validators.status) },
    account: { schema: schemaOf(validators.account) }
  };
}
function checkBusData(name, event, value) {
  if (!BUS_EVENTS.includes(event)) {
    return { ok: false, problems: ["event: must be one of changed, status, account"] };
  }
  const checked2 = busValidators(name)[event].check(value);
  return checked2.ok ? { ok: true, value: checked2.value } : checked2;
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-5VUZDRRU.js
import { createHash as createHash2 } from "node:crypto";
var GRANT_TYP = "plugin-contract-act+jwt";
var GRANT_ALG = "Ed25519";
var GRANT_INVALID = "GRANT_INVALID";
var MAX_GRANT_LENGTH = 8192;
var MAX_INPUT_BYTES = 65536;
var MAX_INPUT_DEPTH = 16;
var DEFAULT_CLOCK_SKEW_SEC = 5;
var DEFAULT_MAX_LIFETIME_SEC = 60;
var MAX_CLOCK_SKEW_SEC = 30;
var MAX_LIFETIME_SEC = 300;
var CONTROL = /[\u0000-\u001f\u007f-\u009f]/;
var ACCOUNT_ALIAS = /^[a-z][a-z0-9_]{0,31}$/;
var KID = /^[A-Za-z0-9._:-]{1,64}$/;
var JTI = /^[A-Za-z0-9._:-]{1,128}$/;
var HASH = /^sha256:[0-9a-f]{64}$/;
function isPlainObject2(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function surrogateProblem(text8) {
  for (let index = 0; index < text8.length; index++) {
    const unit = text8.charCodeAt(index);
    if (unit >= 55296 && unit <= 56319) {
      const next = text8.charCodeAt(index + 1);
      if (!(next >= 56320 && next <= 57343)) return "holds a lone surrogate";
      index++;
    } else if (unit >= 56320 && unit <= 57343) {
      return "holds a lone surrogate";
    }
  }
  return void 0;
}
function textProblem(value, what, max = 200) {
  if (typeof value !== "string") return `${what} is not a string`;
  if (value.length === 0) return `${what} is empty`;
  if (value.length > max) return `${what} is over ${max} characters`;
  if (CONTROL.test(value)) return `${what} holds a control character`;
  const surrogate = surrogateProblem(value);
  if (surrogate !== void 0) return `${what} ${surrogate}`;
  return void 0;
}
function accountProblem(value) {
  const text8 = textProblem(value, "the account", 32);
  if (text8 !== void 0) return text8;
  return ACCOUNT_ALIAS.test(value) ? void 0 : "the account is not an alias: lowercase letters, digits and underscores, starting with a letter";
}
function kidProblem(value) {
  const text8 = textProblem(value, "the key id", 64);
  if (text8 !== void 0) return text8;
  return KID.test(value) ? void 0 : "the key id holds a character other than letters, digits, dot, underscore, colon or hyphen";
}
function jtiProblem(value) {
  const text8 = textProblem(value, "the grant id", 128);
  if (text8 !== void 0) return text8;
  return JTI.test(value) ? void 0 : "the grant id holds a character other than letters, digits, dot, underscore, colon or hyphen";
}
function hashProblem(value, what) {
  return typeof value === "string" && HASH.test(value) ? void 0 : `${what} is not a sha256:<64 lowercase hex digits> hash`;
}
var GrantInputError = class extends Error {
  constructor(message3) {
    super(message3);
    this.name = "GrantInputError";
  }
};
var INDEX = /^(?:0|[1-9]\d*)$/;
var MAX_SCOPE_TEXT = 200;
var CONTROL2 = /[\u0000-\u001f\u007f-\u009f]/;
function emit(sink, text8) {
  sink.bytes += Buffer.byteLength(text8, "utf8");
  if (sink.bytes > MAX_INPUT_BYTES) throw new GrantInputError(`the canonical JSON is over ${MAX_INPUT_BYTES} bytes`);
  sink.parts.push(text8);
}
function emitString(sink, text8) {
  const surrogate = surrogateProblem(text8);
  if (surrogate !== void 0) throw new GrantInputError(`a string ${surrogate}`);
  emit(sink, JSON.stringify(text8));
}
function dataProperty(value, key, what) {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  if (descriptor === void 0 || !("value" in descriptor)) throw new GrantInputError(`${what} holds an accessor`);
}
function writeArray(value, depth, sink) {
  if (depth > MAX_INPUT_DEPTH) throw new GrantInputError(`the input nests more than ${MAX_INPUT_DEPTH} objects or arrays deep`);
  if (Object.getOwnPropertySymbols(value).length > 0) throw new GrantInputError("an array holds a symbol key");
  const keys = Object.keys(value);
  if (keys.length !== value.length) throw new GrantInputError("an array is sparse");
  if (Object.getOwnPropertyNames(value).length !== keys.length + 1) throw new GrantInputError("an array holds a property that is not an index");
  for (const key of keys) {
    if (!INDEX.test(key)) throw new GrantInputError("an array holds a property that is not an index");
    dataProperty(value, key, "an array");
  }
  emit(sink, "[");
  for (let index = 0; index < value.length; index++) {
    if (index > 0) emit(sink, ",");
    write2(value[index], depth + 1, sink);
  }
  emit(sink, "]");
}
function writeObject(value, depth, sink) {
  if (depth > MAX_INPUT_DEPTH) throw new GrantInputError(`the input nests more than ${MAX_INPUT_DEPTH} objects or arrays deep`);
  if (Object.getOwnPropertySymbols(value).length > 0) throw new GrantInputError("an object holds a symbol key");
  const keys = Object.keys(value);
  if (Object.getOwnPropertyNames(value).length !== keys.length) throw new GrantInputError("an object holds a non-enumerable property");
  keys.sort();
  emit(sink, "{");
  for (let index = 0; index < keys.length; index++) {
    const key = keys[index];
    if (index > 0) emit(sink, ",");
    emitString(sink, key);
    emit(sink, ":");
    dataProperty(value, key, "an object");
    write2(value[key], depth + 1, sink);
  }
  emit(sink, "}");
}
function write2(value, depth, sink) {
  if (value === null) {
    emit(sink, "null");
    return;
  }
  switch (typeof value) {
    case "boolean":
      emit(sink, value ? "true" : "false");
      return;
    case "number":
      if (!Number.isSafeInteger(value)) throw new GrantInputError("a number is not a safe integer");
      emit(sink, String(value));
      return;
    case "string":
      emitString(sink, value);
      return;
    case "object":
      break;
    default:
      throw new GrantInputError(`a ${typeof value} is not a JSON value`);
  }
  if (Array.isArray(value)) {
    writeArray(value, depth, sink);
    return;
  }
  if (isPlainObject2(value)) {
    writeObject(value, depth, sink);
    return;
  }
  throw new GrantInputError("a value is not a plain object or an array");
}
function canonicalJson2(value) {
  const sink = { parts: [], bytes: 0 };
  write2(value, 1, sink);
  return sink.parts.join("");
}
function digestInput(input) {
  const digest2 = createHash2("sha256").update(canonicalJson2(input), "utf8").digest("hex");
  return `sha256:${digest2}`;
}
function scopeText(value) {
  if (value.length === 0) throw new GrantInputError("a scope key or value is empty");
  if (value.length > MAX_SCOPE_TEXT) throw new GrantInputError(`a scope key or value is over ${MAX_SCOPE_TEXT} characters`);
  if (CONTROL2.test(value)) throw new GrantInputError("a scope key or value holds a control character");
  const surrogate = surrogateProblem(value);
  if (surrogate !== void 0) throw new GrantInputError(`a scope key or value ${surrogate}`);
  return value;
}
function canonicalScope(scope2) {
  if (scope2 === void 0) return {};
  if (!isPlainObject2(scope2)) throw new GrantInputError("a scope must be a plain object");
  const out = {};
  for (const key of Object.keys(scope2).sort()) {
    const value = scope2[key];
    const canonicalKey2 = scopeText(key);
    if (canonicalKey2 === "__proto__") throw new GrantInputError("a scope key is reserved");
    if (typeof value === "string") {
      out[canonicalKey2] = scopeText(value);
      continue;
    }
    if (!Array.isArray(value)) throw new GrantInputError("a scope value is neither a string nor a list of strings");
    if (value.length === 0) throw new GrantInputError("a scope list is empty");
    const items = [];
    for (const item2 of value) {
      if (typeof item2 !== "string") throw new GrantInputError("a scope list holds a value that is not a string");
      items.push(scopeText(item2));
    }
    out[canonicalKey2] = [...new Set(items)].sort();
  }
  return out;
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-DJBLJXSZ.js
import { createPrivateKey, createPublicKey, sign } from "node:crypto";
import { TextDecoder } from "node:util";
import { verify as verifySignature } from "node:crypto";
var MAX_JSON_DEPTH = 64;
var StrictJsonError = class extends Error {
  constructor(message3) {
    super(message3);
    this.name = "StrictJsonError";
  }
};
var NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
function strictJson(text8, what) {
  let index = 0;
  const fail2 = (detail2) => {
    throw new StrictJsonError(`${what} ${detail2}`);
  };
  const duplicate = () => {
    throw new StrictJsonError(`${what} holds a duplicate key`);
  };
  const skip = () => {
    while (index < text8.length) {
      const character = text8[index];
      if (character === " " || character === "	" || character === "\n" || character === "\r") index++;
      else break;
    }
  };
  const parseString = () => {
    if (text8[index] !== '"') fail2("is not JSON");
    const start = index;
    index++;
    while (index < text8.length) {
      const code = text8.charCodeAt(index);
      if (code === 34) {
        index++;
        try {
          return JSON.parse(text8.slice(start, index));
        } catch {
          return fail2("is not JSON");
        }
      }
      if (code === 92) {
        index += 2;
        continue;
      }
      if (code < 32) fail2("is not JSON");
      index++;
    }
    return fail2("is not JSON");
  };
  const parseNumber = () => {
    const match = NUMBER.exec(text8.slice(index));
    if (match === null) return fail2("is not JSON");
    index += match[0].length;
    return Number(match[0]);
  };
  const literal2 = (word, value) => {
    if (!text8.startsWith(word, index)) fail2("is not JSON");
    index += word.length;
    return value;
  };
  const parseArray = (depth) => {
    if (depth > MAX_JSON_DEPTH) fail2("nests too deep");
    index++;
    const out = [];
    skip();
    if (text8[index] === "]") {
      index++;
      return out;
    }
    while (true) {
      out.push(parseValue(depth + 1));
      skip();
      if (text8[index] === ",") {
        index++;
        continue;
      }
      if (text8[index] === "]") {
        index++;
        return out;
      }
      fail2("is not JSON");
    }
  };
  const parseObject = (depth) => {
    if (depth > MAX_JSON_DEPTH) fail2("nests too deep");
    index++;
    const out = /* @__PURE__ */ Object.create(null);
    const keys = /* @__PURE__ */ new Set();
    skip();
    if (text8[index] === "}") {
      index++;
      return out;
    }
    while (true) {
      skip();
      const key = parseString();
      if (keys.has(key)) duplicate();
      keys.add(key);
      skip();
      if (text8[index] !== ":") fail2("is not JSON");
      index++;
      out[key] = parseValue(depth + 1);
      skip();
      if (text8[index] === ",") {
        index++;
        continue;
      }
      if (text8[index] === "}") {
        index++;
        return out;
      }
      fail2("is not JSON");
    }
  };
  const parseValue = (depth) => {
    skip();
    const character = text8[index];
    if (character === "{") return parseObject(depth + 1);
    if (character === "[") return parseArray(depth + 1);
    if (character === '"') return parseString();
    if (character === "t") return literal2("true", true);
    if (character === "f") return literal2("false", false);
    if (character === "n") return literal2("null", null);
    if (character !== void 0 && (character === "-" || character >= "0" && character <= "9")) return parseNumber();
    return fail2("is not JSON");
  };
  try {
    skip();
    const value = parseValue(1);
    skip();
    if (index !== text8.length) fail2("is not JSON");
    return { ok: true, value };
  } catch (error2) {
    if (error2 instanceof StrictJsonError) return { ok: false, reason: error2.message };
    throw error2;
  }
}
var BASE64URL = /^[A-Za-z0-9_-]+$/;
var PRIVATE_PEM = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/;
var HEADER_KEYS = ["alg", "kid", "typ"];
var CLAIM_KEYS = ["account", "act", "aud", "capability", "consumer", "digest", "exp", "iat", "jti", "manifest", "scope"];
var decoder = new TextDecoder("utf-8", { fatal: true });
function decodeSegment(segment) {
  if (segment.length === 0 || !BASE64URL.test(segment)) return void 0;
  const bytes = Buffer.from(segment, "base64url");
  return bytes.toString("base64url") === segment ? bytes : void 0;
}
function decodeText(bytes) {
  try {
    return decoder.decode(bytes);
  } catch {
    return void 0;
  }
}
function malformed(reason) {
  return { ok: false, code: "GRANT_MALFORMED", reason };
}
function parseToken(token) {
  if (typeof token !== "string") return malformed("the grant is not a string");
  if (token.length === 0) return malformed("the grant is empty");
  if (token.length > MAX_GRANT_LENGTH) return malformed(`the grant is over ${MAX_GRANT_LENGTH} characters`);
  const parts = token.split(".");
  if (parts.length !== 3) return malformed("the grant is not header.payload.signature");
  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const headerBytes = decodeSegment(headerSegment);
  const payloadBytes = decodeSegment(payloadSegment);
  const signature = decodeSegment(signatureSegment);
  if (headerBytes === void 0) return malformed("the grant's header is not canonical base64url");
  if (payloadBytes === void 0) return malformed("the grant's claims are not canonical base64url");
  if (signature === void 0) return malformed("the grant's signature is not canonical base64url");
  const headerText = decodeText(headerBytes);
  if (headerText === void 0) return malformed("the grant's header is not UTF-8");
  const headerJson = strictJson(headerText, "the grant's header");
  if (!headerJson.ok) return malformed(headerJson.reason);
  const headerValue = headerJson.value;
  if (!isPlainObject2(headerValue)) return malformed("the grant's header is not an object");
  const keys = Object.keys(headerValue);
  if (keys.length !== HEADER_KEYS.length || !HEADER_KEYS.every((key) => keys.includes(key))) {
    return malformed("the grant's header is not exactly alg, kid and typ");
  }
  const { alg, kid, typ } = headerValue;
  if (typeof typ !== "string" || typ !== GRANT_TYP) return malformed(`the grant's typ is not ${GRANT_TYP}`);
  if (typeof alg !== "string") return malformed("the grant's alg is not a string");
  if (alg !== GRANT_ALG) return { ok: false, code: "GRANT_UNSUPPORTED_ALGORITHM", reason: `the grant's alg is not ${GRANT_ALG}` };
  const kidText = kidProblem(kid);
  if (kidText !== void 0) return malformed(kidText);
  const payload = decodeText(payloadBytes);
  if (payload === void 0) return malformed("the grant's claims are not UTF-8");
  return {
    ok: true,
    header: { alg: GRANT_ALG, kid, typ: GRANT_TYP },
    signingInput: Buffer.from(`${headerSegment}.${payloadSegment}`, "ascii"),
    payload,
    signature
  };
}
function claimsFailure(reason) {
  return { ok: false, code: "GRANT_CLAIMS_INVALID", reason };
}
function wholeSeconds(value, what) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? void 0 : `${what} is not a whole number of seconds`;
}
function readClaims(payload) {
  const parsed = strictJson(payload, "the grant's claims");
  if (!parsed.ok) return claimsFailure(parsed.reason);
  const value = parsed.value;
  if (!isPlainObject2(value)) return claimsFailure("the grant's claims are not an object");
  const allowed = /* @__PURE__ */ new Set([...CLAIM_KEYS, "cfm"]);
  if (Object.keys(value).some((key) => !allowed.has(key))) return claimsFailure("the grant holds a claim this verifier does not know");
  for (const key of CLAIM_KEYS) {
    if (!Object.hasOwn(value, key)) return claimsFailure(`the grant has no ${key} claim`);
  }
  const problems = [
    [value["aud"], "the audience"],
    [value["consumer"], "the consumer"],
    [value["capability"], "the capability"],
    [value["act"], "the action"]
  ];
  for (const [claim2, what] of problems) {
    const problem = textProblem(claim2, what);
    if (problem !== void 0) return claimsFailure(problem);
  }
  const account = accountProblem(value["account"]);
  if (account !== void 0) return claimsFailure(account);
  const digest2 = hashProblem(value["digest"], "the input digest");
  if (digest2 !== void 0) return claimsFailure(digest2);
  const manifest2 = hashProblem(value["manifest"], "the manifest hash");
  if (manifest2 !== void 0) return claimsFailure(manifest2);
  const iat = wholeSeconds(value["iat"], "the iat");
  if (iat !== void 0) return claimsFailure(iat);
  const exp = wholeSeconds(value["exp"], "the exp");
  if (exp !== void 0) return claimsFailure(exp);
  const jti = jtiProblem(value["jti"]);
  if (jti !== void 0) return claimsFailure(jti);
  let scope2;
  try {
    scope2 = canonicalScope(value["scope"]);
  } catch (error2) {
    return claimsFailure(error2 instanceof Error ? error2.message : "the scope cannot be read");
  }
  const confirmation = !Object.hasOwn(value, "cfm") ? "absent" : value["cfm"] === true ? "confirmed" : "invalid";
  return {
    ok: true,
    claims: {
      aud: value["aud"],
      consumer: value["consumer"],
      capability: value["capability"],
      account: value["account"],
      scope: scope2,
      act: value["act"],
      digest: value["digest"],
      manifest: value["manifest"],
      iat: value["iat"],
      exp: value["exp"],
      jti: value["jti"]
    },
    confirmation
  };
}
function isKeyObject(value) {
  return typeof value === "object" && value !== null && !(value instanceof Uint8Array) && typeof value.type === "string" && typeof value.asymmetricKeyType === "string" && typeof value.export === "function";
}
function toPublicKey(material) {
  let key;
  if (isKeyObject(material)) {
    key = material;
  } else if (typeof material === "string") {
    if (PRIVATE_PEM.test(material)) return void 0;
    try {
      key = createPublicKey(material);
    } catch {
      return void 0;
    }
  } else if (material instanceof Uint8Array) {
    try {
      key = createPublicKey({ key: Buffer.from(material), format: "der", type: "spki" });
    } catch {
      return void 0;
    }
  } else {
    return void 0;
  }
  return key.type === "public" && key.asymmetricKeyType === "ed25519" ? key : void 0;
}
function failure2(code, reason) {
  return {
    ok: false,
    code,
    contractCode: GRANT_INVALID,
    reason: reason.replace(/\s+/g, " ").trim().slice(0, 160)
  };
}
function requestInvalid(reason) {
  return { ok: false, code: "GRANT_REQUEST_INVALID", reason };
}
function normalizeRequest(request) {
  if (!isPlainObject2(request)) return requestInvalid("the request is not an object");
  const record10 = request;
  const actProblem = textProblem(record10["act"], "the requested action");
  if (actProblem !== void 0) return requestInvalid(actProblem);
  const act = record10["act"];
  const actions = record10["actions"];
  if (!isPlainObject2(actions)) return requestInvalid("the request has no actions map");
  if (!Object.hasOwn(actions, act)) return { ok: false, code: "GRANT_ACTION_DISALLOWED", reason: "the requested action is not one this verifier accepts" };
  const rule = actions[act];
  if (rule !== "required" && rule !== "optional") return requestInvalid("an action's confirmation rule is neither required nor optional");
  const keysValue = record10["keys"];
  if (!isPlainObject2(keysValue)) return requestInvalid("the request has no trusted keys");
  if (!isPlainObject2(keysValue["keys"])) return requestInvalid("the trusted keys are not a map of key id to key");
  const revoked = keysValue["revoked"];
  if (revoked !== void 0 && (!Array.isArray(revoked) || revoked.some((kid) => typeof kid !== "string"))) {
    return requestInvalid("the revoked key ids are not a list of strings");
  }
  const audience = textProblem(record10["audience"], "the expected audience");
  if (audience !== void 0) return requestInvalid(audience);
  const consumer = textProblem(record10["consumer"], "the expected consumer");
  if (consumer !== void 0) return requestInvalid(consumer);
  const capability = textProblem(record10["capability"], "the expected capability");
  if (capability !== void 0) return requestInvalid(capability);
  const account = accountProblem(record10["account"]);
  if (account !== void 0) return requestInvalid(account);
  const manifest2 = hashProblem(record10["manifest"], "the expected manifest hash");
  if (manifest2 !== void 0) return requestInvalid(manifest2);
  let scope2;
  try {
    scope2 = canonicalScope(record10["scope"]);
  } catch (error2) {
    return requestInvalid(error2 instanceof Error ? error2.message : "the expected scope cannot be read");
  }
  const now = record10["now"];
  if (typeof now !== "number" || !Number.isFinite(now) || now < 0) return requestInvalid("the current time is not a number of seconds");
  const store = record10["store"];
  if (typeof store !== "object" || store === null || typeof store.consume !== "function") return requestInvalid("the request has no store");
  const skew = record10["clockSkewSec"];
  const clockSkewSec = skew === void 0 ? DEFAULT_CLOCK_SKEW_SEC : skew;
  if (typeof clockSkewSec !== "number" || !Number.isFinite(clockSkewSec) || clockSkewSec < 0 || clockSkewSec > MAX_CLOCK_SKEW_SEC) {
    return requestInvalid(`the clock skew is not between 0 and ${MAX_CLOCK_SKEW_SEC} seconds`);
  }
  const lifetime = record10["maxLifetimeSec"];
  const maxLifetimeSec = lifetime === void 0 ? DEFAULT_MAX_LIFETIME_SEC : lifetime;
  if (typeof maxLifetimeSec !== "number" || !Number.isFinite(maxLifetimeSec) || maxLifetimeSec < 1 || maxLifetimeSec > MAX_LIFETIME_SEC) {
    return requestInvalid(`the maximum lifetime is not between 1 and ${MAX_LIFETIME_SEC} seconds`);
  }
  return {
    ok: true,
    value: {
      grant: record10["grant"],
      input: record10["input"],
      act,
      rule,
      keys: keysValue,
      audience: record10["audience"],
      consumer: record10["consumer"],
      capability: record10["capability"],
      account: record10["account"],
      scope: scope2,
      manifest: record10["manifest"],
      now,
      store,
      clockSkewSec,
      maxLifetimeSec
    }
  };
}
async function verifyGrant(request) {
  const checked2 = normalizeRequest(request);
  if (!checked2.ok) return failure2(checked2.code, checked2.reason);
  const value = checked2.value;
  const token = parseToken(value.grant);
  if (!token.ok) return failure2(token.code, token.reason);
  const kid = token.header.kid;
  if (value.keys.revoked?.includes(kid) === true) return failure2("GRANT_KEY_UNKNOWN", "the grant's key has been revoked");
  if (!Object.hasOwn(value.keys.keys, kid)) return failure2("GRANT_KEY_UNKNOWN", "no trusted key has the grant's key id");
  const publicKey = toPublicKey(value.keys.keys[kid]);
  if (publicKey === void 0) return failure2("GRANT_REQUEST_INVALID", "the trusted key for the grant's key id is not an Ed25519 public key");
  let signed = false;
  try {
    signed = verifySignature(null, token.signingInput, publicKey, token.signature);
  } catch {
    signed = false;
  }
  if (!signed) return failure2("GRANT_SIGNATURE_INVALID", "the grant's signature does not verify with its key");
  const read = readClaims(token.payload);
  if (!read.ok) return failure2(read.code, read.reason);
  const claims = read.claims;
  if (claims.aud !== value.audience) return failure2("GRANT_AUDIENCE_MISMATCH", "the grant is for another audience");
  if (claims.consumer !== value.consumer) return failure2("GRANT_CONSUMER_MISMATCH", "the grant is for another consumer");
  if (claims.capability !== value.capability) return failure2("GRANT_CAPABILITY_MISMATCH", "the grant is for another capability");
  if (claims.account !== value.account) return failure2("GRANT_ACCOUNT_MISMATCH", "the grant is for another account");
  if (JSON.stringify(claims.scope) !== JSON.stringify(value.scope)) return failure2("GRANT_SCOPE_MISMATCH", "the grant is for another scope");
  if (claims.manifest !== value.manifest) return failure2("GRANT_MANIFEST_MISMATCH", "the grant is for another manifest");
  if (claims.act !== value.act) return failure2("GRANT_ACTION_MISMATCH", "the grant is for another action");
  if (claims.exp <= claims.iat || claims.exp - claims.iat > value.maxLifetimeSec) {
    return failure2("GRANT_LIFETIME_INVALID", "the grant's lifetime is not positive and within the accepted maximum");
  }
  if (claims.iat > value.now + value.clockSkewSec) return failure2("GRANT_NOT_YET_VALID", "the grant is not valid yet");
  if (claims.exp <= value.now) return failure2("GRANT_EXPIRED", "the grant has expired");
  let digest2;
  try {
    digest2 = digestInput(value.input);
  } catch (error2) {
    return failure2("GRANT_INPUT_INVALID", error2 instanceof Error ? error2.message : "the input is not canonical JSON");
  }
  if (digest2 !== claims.digest) return failure2("GRANT_DIGEST_MISMATCH", "the input is not the input the grant was signed for");
  if (value.rule === "required") {
    if (read.confirmation === "absent") return failure2("GRANT_CONFIRMATION_REQUIRED", "the grant carries no confirmation, and the action requires one");
    if (read.confirmation !== "confirmed") return failure2("GRANT_CONFIRMATION_INVALID", "the grant's confirmation is not true");
  } else if (read.confirmation === "invalid") {
    return failure2("GRANT_CONFIRMATION_INVALID", "the grant's confirmation is neither absent nor true");
  }
  const verified = { ...claims, ...read.confirmation === "confirmed" ? { cfm: true } : {} };
  let firstUse;
  try {
    firstUse = await value.store.consume(verified);
  } catch {
    return failure2("GRANT_STORE_UNAVAILABLE", "the grant store could not record the grant");
  }
  if (firstUse === false) return failure2("GRANT_REPLAYED", "the grant has already been used");
  if (firstUse !== true) return failure2("GRANT_STORE_UNAVAILABLE", "the grant store answered something other than true or false");
  return { ok: true, kid, claims: verified };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-P6ALZEKV.js
var plain3 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function shortfallOf(value) {
  if (!plain3(value)) return void 0;
  const what = value["what"];
  const fix = value["fix"];
  if (typeof what !== "string" || what.trim() === "" || !SHORTFALL_FIXES.includes(fix)) return void 0;
  const signIn = value["signIn"];
  if (signIn !== void 0 && !plain3(signIn)) return void 0;
  return { what: redactReason(what), fix, ...signIn === void 0 ? {} : { signIn } };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-RH6UXNGC.js
var plain4 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function paramSchemaOf(spec) {
  if (!plain4(spec)) return void 0;
  if (typeof spec["required"] !== "boolean") return spec;
  const { required: _required, ...schema } = spec;
  return schema;
}
function paramSchemaProblems(spec, what) {
  const schema = paramSchemaOf(spec);
  if (schema === void 0) return [`${what} must be a JSON Schema object`];
  try {
    fromJSONSchema(schema);
  } catch (error2) {
    const reason = error2 instanceof Error ? error2.message.replace(/\s+/g, " ").slice(0, 200) : "it cannot be read";
    return [`${what} must be a JSON Schema 2020-12 object: ${reason}`];
  }
  return [];
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-HEBUU5BO.js
import { createHash as createHash3 } from "node:crypto";
var MAX_CURSOR_LENGTH = 1024;
var CURSOR_VERSION = 2;
var RESERVED_STATE_KEYS = ["v", "s", "b"];
var plainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var BASE64URL2 = /^[A-Za-z0-9_-]+$/;
function parse3(cursor) {
  if (typeof cursor !== "string" || cursor.length === 0 || cursor.length > MAX_CURSOR_LENGTH || !BASE64URL2.test(cursor)) return void 0;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    return plainObject(parsed) ? parsed : void 0;
  } catch {
    return void 0;
  }
}
function canonicalScope2(scope2) {
  if (scope2 === void 0) return {};
  if (!plainObject(scope2)) throw new Error("cursor: a scope must be an object");
  const out = {};
  for (const key of Object.keys(scope2).sort()) {
    const value = scope2[key];
    if (typeof value === "string") out[key] = value;
    else if (Array.isArray(value) && value.every((item2) => typeof item2 === "string")) out[key] = [...new Set(value)].sort();
    else throw new Error(`cursor: the scope key "${key}" must be a string or a list of strings`);
  }
  return out;
}
function bindingHash(binding2) {
  const canonical = JSON.stringify([binding2.plugin, binding2.source, binding2.account, canonicalScope2(binding2.scope)]);
  return createHash3("sha256").update(canonical).digest("hex").slice(0, 16);
}
function encodeBoundCursor(binding2, state) {
  const reserved = Object.keys(state).find((key) => RESERVED_STATE_KEYS.includes(key));
  if (reserved !== void 0) throw new Error(`cursor: the state key "${reserved}" is reserved`);
  const cursor = Buffer.from(JSON.stringify({ v: CURSOR_VERSION, s: binding2.source, b: bindingHash(binding2), ...state }), "utf8").toString("base64url");
  if (cursor.length > MAX_CURSOR_LENGTH) throw new Error(`cursor: a cursor for ${binding2.plugin}/${binding2.source} is ${cursor.length} characters, over ${MAX_CURSOR_LENGTH}`);
  return cursor;
}
function decodeBoundCursor(binding2, cursor) {
  const parsed = parse3(cursor);
  if (!parsed) return { ok: false, reason: "malformed" };
  if (parsed["v"] !== CURSOR_VERSION || parsed["s"] !== binding2.source || parsed["b"] !== bindingHash(binding2)) return { ok: false, reason: "foreign" };
  const { v: _v, s: _s, b: _b, ...state } = parsed;
  return { ok: true, state };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-7RYBK6XZ.js
import { createHash as createHash4 } from "node:crypto";
var URL_SCHEME_PATTERN = /^[a-z][a-z0-9+.-]{0,31}$/;
var URL_SCHEMES_MAX = 8;
var FORBIDDEN_URL_SCHEMES = Object.freeze([
  "about",
  "afp",
  "applescript",
  "blob",
  "chrome",
  "chrome-devtools",
  "chrome-extension",
  "chrome-search",
  "chrome-untrusted",
  "cifs",
  "content",
  "data",
  "dav",
  "davs",
  "devtools",
  "dict",
  "edge",
  "file",
  "filesystem",
  "ftp",
  "ftps",
  "gopher",
  "hcp",
  "http",
  "intent",
  "itms-services",
  "jar",
  "javascript",
  "jnlp",
  "ldap",
  "ldaps",
  "livescript",
  "mhtml",
  "microsoft-edge",
  "mk",
  "moz-extension",
  "ms-appinstaller",
  "ms-browser-extension",
  "ms-its",
  "ms-msdt",
  "ms-officecmd",
  "ms-search",
  "nfs",
  "rdp",
  "res",
  "resource",
  "rlogin",
  "safari-extension",
  "safari-web-extension",
  "search",
  "search-ms",
  "sftp",
  "shell",
  "shortcuts",
  "smb",
  "ssh",
  "telnet",
  "vbscript",
  "view-source",
  "vnc",
  "vscode",
  "ws",
  "wss"
]);
function urlSchemeProblem(scheme) {
  if (typeof scheme !== "string" || !URL_SCHEME_PATTERN.test(scheme)) {
    return "is not a lowercase scheme name such as tg, with no colon and no slashes";
  }
  if (scheme === "https") return "is https, which is always allowed and is not declared";
  if (FORBIDDEN_URL_SCHEMES.includes(scheme)) return "is forbidden and can never be declared";
  return null;
}
function eventUrlAllowed(url2, urlSchemes = [], maxLength = 2048) {
  if (typeof url2 !== "string" || url2.length > maxLength) return false;
  if (/^https:\/\/\S+$/.test(url2)) return true;
  if (!/^[\x21-\x7e]+$/.test(url2)) return false;
  if (!Array.isArray(urlSchemes)) return false;
  for (const declared of urlSchemes) {
    if (typeof declared !== "string") continue;
    if (!url2.startsWith(`${declared}:`) || url2.length <= declared.length + 1) continue;
    if (urlSchemeProblem(declared) === null) return true;
  }
  return false;
}
var EVENT_KINDS = ["message", "meeting", "session", "bookmark", "issue", "pr", "commit", "doc", "event", "task", "file", "signal"];
var EXTENSION_SEGMENT_MAX = 32;
var EXTENSION_NAME = new RegExp(`^x-[a-z][a-z0-9-]{0,${EXTENSION_SEGMENT_MAX - 1}}/[a-z][a-z0-9-]{0,${EXTENSION_SEGMENT_MAX - 1}}$`);
var isExtensionName = (name) => typeof name === "string" && EXTENSION_NAME.test(name);
var isEventKind = (kind) => typeof kind === "string" && (EVENT_KINDS.includes(kind) || isExtensionName(kind));
function extensionNamespace(kind) {
  return isEventKind(kind) && kind.startsWith("x-") ? kind.slice(2, kind.indexOf("/")) : void 0;
}
function isEventKindIn(kind, namespace) {
  if (!isEventKind(kind)) return false;
  const own2 = extensionNamespace(kind);
  return own2 === void 0 || own2 === namespace;
}
var EVENT_LIMITS = {
  source: 64,
  account: 128,
  externalId: 512,
  thread: 512,
  title: 300,
  text: 4096,
  url: 2048,
  actors: 20,
  actorRole: 32,
  actorId: 320,
  actorName: 200,
  labels: 20,
  label: 64,
  ownerId: 320,
  ownerLabel: 200,
  cursor: MAX_CURSOR_LENGTH,
  scopeKeys: 16,
  scopeKey: 64,
  scopeValues: 64,
  scopeValue: 256,
  refused: 500,
  failed: 500,
  detail: 200,
  costUnits: 8,
  /** The identities one actor may carry, and the lengths of each part of one. */
  identities: 10,
  identityBasis: 64,
  /** The metadata one event may carry. */
  replyTo: 512,
  domains: 20,
  domain: 253,
  sections: 20,
  sectionHeading: 300,
  parts: 50,
  partId: 512,
  /** The facts one event may carry, and the lengths of their fields. */
  facts: 20,
  factKey: 200,
  factTitle: 300,
  factAttribute: 120,
  /** The structured metadata one `signal` event may carry, and the lengths of its fields. */
  signalSchema: 128,
  signalSubjectType: 64,
  signalSubjectId: 320,
  signalSubjectLabel: 200,
  signalCondition: 300,
  signalMetrics: 20,
  signalMetricName: 64,
  signalMetricValue: 100,
  signalMetricUnit: 20,
  signalMetricWindow: 64,
  signalConfidenceMethod: 64,
  signalConfidenceCalibration: 128,
  signalObjectBytes: 4096,
  signalArtifactId: 320,
  signalArtifactType: 64,
  signalArtifactVersion: 128,
  signalArtifactLabel: 200,
  signalRecipients: 20,
  signalRecipientRole: 32
};
var PAGE = { default: 100, min: 1, max: 500 };
var MAX_PAGE_BYTES = 65536;
var FIRST_RUN_HOURS = 24;
var TRUST = "untrusted";
var ACTOR_KINDS = ["person", "agent", "bot", "service"];
var IDENTITY_STRENGTHS = ["strong", "weak"];
var AUDIENCES = ["dm", "group", "channel", "email", "public"];
var FACT_TYPES = ["commitment", "person.attribute", "meeting.attended"];
var SIGNAL_SEVERITIES = ["info", "watch", "act"];
var REFUSAL_REASONS = ["instruction", "secret", "owner"];
var REMOVAL_REASONS = ["deleted", "withheld", "expired"];
var GAP_REASONS = ["expired", "window-truncated"];
var FORBIDDEN_SCHEME_PATTERN = [...FORBIDDEN_URL_SCHEMES, "https"].map((scheme) => scheme.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
var EVENT_URL_PATTERN = `^(?:https:\\/\\/\\S+|(?!(?:${FORBIDDEN_SCHEME_PATTERN}):)[a-z][a-z0-9+.-]{0,31}:[\\x21-\\x7e]+)$`;
var EVENT_SCHEMA = {
  type: "object",
  properties: {
    source: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.source, pattern: "^[a-z][a-z0-9-]*$" },
    account: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.account },
    external_id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.externalId },
    kind: {
      type: "string",
      pattern: `^(?:${EVENT_KINDS.join("|")}|x-[a-z][a-z0-9-]{0,${EXTENSION_SEGMENT_MAX - 1}}/[a-z][a-z0-9-]{0,${EXTENSION_SEGMENT_MAX - 1}})$`
    },
    occurred_at: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$" },
    thread: { type: ["string", "null"], maxLength: EVENT_LIMITS.thread },
    actors: {
      type: "array",
      maxItems: EVENT_LIMITS.actors,
      items: {
        type: "object",
        properties: {
          role: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorRole, pattern: "^[a-z][a-z0-9_-]*$" },
          id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorId, pattern: "^[a-z][a-z0-9+.-]*:\\S+$" },
          name: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorName },
          kind: { type: "string", enum: [...ACTOR_KINDS] },
          identities: {
            type: "array",
            maxItems: EVENT_LIMITS.identities,
            items: {
              type: "object",
              properties: {
                id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorId, pattern: "^[a-z][a-z0-9+.-]*:\\S+$" },
                strength: { type: "string", enum: [...IDENTITY_STRENGTHS] },
                basis: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.identityBasis }
              },
              required: ["id", "strength", "basis"],
              additionalProperties: true
            }
          },
          self: { type: "boolean" }
        },
        required: ["role", "id"],
        additionalProperties: true
      }
    },
    title: { type: "string", maxLength: EVENT_LIMITS.title },
    text: { type: "string", maxLength: EVENT_LIMITS.text },
    // A JSON Schema cannot know a source's `urlSchemes`; `eventProblems` with the source's declaration is the real check.
    url: { type: ["string", "null"], maxLength: EVENT_LIMITS.url, pattern: EVENT_URL_PATTERN },
    labels: { type: "array", maxItems: EVENT_LIMITS.labels, uniqueItems: true, items: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.label, pattern: "^\\S+$" } },
    hash: { type: "string", pattern: "^sha256:[0-9a-f]{64}$" },
    reply_to: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.replyTo },
    audience: { type: "string", enum: [...AUDIENCES] },
    domains: {
      type: "array",
      maxItems: EVENT_LIMITS.domains,
      items: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.domain, pattern: "^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$" }
    },
    sections: {
      type: "array",
      maxItems: EVENT_LIMITS.sections,
      items: {
        type: "object",
        properties: {
          heading: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.sectionHeading },
          text: { type: "string", maxLength: EVENT_LIMITS.text }
        },
        required: ["heading", "text"],
        additionalProperties: true
      }
    },
    parts: {
      type: "array",
      maxItems: EVENT_LIMITS.parts,
      items: {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.partId },
          text: { type: "string", maxLength: EVENT_LIMITS.text },
          actor: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorId }
        },
        required: ["id", "text"],
        additionalProperties: true
      }
    },
    facts: {
      type: "array",
      maxItems: EVENT_LIMITS.facts,
      items: {
        type: "object",
        properties: { type: { type: "string", enum: [...FACT_TYPES] } },
        required: ["type"],
        additionalProperties: true
      }
    },
    signal: {
      type: "object",
      properties: {
        schema: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalSchema },
        subject: {
          type: "object",
          properties: {
            type: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalSubjectType, pattern: "^[a-z][a-z0-9_.-]*$" },
            id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalSubjectId },
            label: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalSubjectLabel }
          },
          required: ["type", "id"],
          additionalProperties: true
        },
        condition: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalCondition },
        severity: { type: "string", enum: [...SIGNAL_SEVERITIES] },
        metrics: {
          type: "array",
          maxItems: EVENT_LIMITS.signalMetrics,
          items: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalMetricName },
              value: {
                anyOf: [
                  { type: "number" },
                  { type: "string", maxLength: EVENT_LIMITS.signalMetricValue },
                  { type: "boolean" },
                  { type: "null" }
                ]
              },
              unit: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalMetricUnit },
              baseline: { anyOf: [{ type: "number" }, { type: "string", maxLength: EVENT_LIMITS.signalMetricValue }] },
              delta: { type: "number" },
              window: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalMetricWindow },
              at: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$" }
            },
            required: ["name", "value"],
            additionalProperties: true
          }
        },
        confidence: {
          type: "object",
          properties: {
            value: { type: "number", minimum: 0, maximum: 1 },
            lower: { type: "number", minimum: 0, maximum: 1 },
            upper: { type: "number", minimum: 0, maximum: 1 },
            method: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalConfidenceMethod },
            sampleSize: { type: "integer", minimum: 0 },
            calibration: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalConfidenceCalibration }
          },
          additionalProperties: true
        },
        provenance: {
          type: "object",
          properties: {
            manifestSha256: { type: "string", pattern: "^(?:sha256:)?[0-9a-f]{64}$" },
            sqlHash: { type: "string", pattern: "^(?:sha256:)?[0-9a-f]{64}$" },
            recipeId: { type: "string", minLength: 1, maxLength: 200 }
          },
          additionalProperties: true
        },
        artifactRef: {
          type: "object",
          properties: {
            id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalArtifactId },
            type: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalArtifactType },
            version: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalArtifactVersion },
            url: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.url, pattern: "^https:\\/\\/\\S+$" },
            label: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalArtifactLabel }
          },
          required: ["id"],
          additionalProperties: true
        },
        recipients: {
          type: "array",
          maxItems: EVENT_LIMITS.signalRecipients,
          items: {
            type: "object",
            properties: {
              id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.actorId, pattern: "^[a-z][a-z0-9+.-]*:\\S+$" },
              role: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalRecipientRole, pattern: "^[a-z][a-z0-9_-]*$" },
              label: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.signalSubjectLabel }
            },
            required: ["id"],
            additionalProperties: true
          }
        }
      },
      required: ["subject", "condition", "severity"],
      additionalProperties: true
    },
    thumbnail: { type: "string", minLength: 1, maxLength: THUMBNAIL_URL_MAX, pattern: "^https:\\/\\/\\S+$" }
  },
  required: ["source", "account", "external_id", "kind", "occurred_at", "thread", "actors", "title", "text", "url", "labels", "hash"],
  additionalProperties: true
};
var REMOVAL_SCHEMA = {
  type: "object",
  properties: {
    external_id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.externalId },
    at: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$" },
    reason: { type: "string", enum: [...REMOVAL_REASONS] }
  },
  required: ["external_id", "at", "reason"],
  additionalProperties: true
};
var pageOwnerSchema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.ownerId, pattern: "^[a-z][a-z0-9+.-]*:\\S+$" },
    label: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.ownerLabel },
    verified: { const: false },
    orgs: {
      type: "array",
      maxItems: OWNER_ORGS_LIMIT,
      items: {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.ownerId, pattern: "^[a-z][a-z0-9+.-]*:\\S+$" },
          label: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.ownerLabel }
        },
        required: ["id", "label"],
        additionalProperties: true
      }
    }
  },
  required: ["id", "label"],
  additionalProperties: true
};
var scopeValueSchema = { type: "string", minLength: 1, maxLength: EVENT_LIMITS.scopeValue };
var PAGE_SCHEMA = {
  type: "object",
  properties: {
    source: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.source, pattern: "^[a-z][a-z0-9-]*$" },
    account: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.account },
    owner: pageOwnerSchema,
    events: { type: "array", items: EVENT_SCHEMA },
    cursor: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.cursor },
    more: { type: "boolean" },
    trust: { const: TRUST },
    scope: {
      type: "object",
      maxProperties: EVENT_LIMITS.scopeKeys,
      propertyNames: { pattern: "^[a-z][A-Za-z0-9_-]*$", maxLength: EVENT_LIMITS.scopeKey },
      additionalProperties: {
        anyOf: [scopeValueSchema, { type: "array", maxItems: EVENT_LIMITS.scopeValues, uniqueItems: true, items: scopeValueSchema }]
      }
    },
    refused: {
      type: "array",
      maxItems: EVENT_LIMITS.refused,
      items: {
        type: "object",
        properties: {
          external_id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.externalId },
          reason: { type: "string", enum: [...REFUSAL_REASONS] },
          detail: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.detail }
        },
        required: ["external_id", "reason"],
        additionalProperties: true
      }
    },
    failed: {
      type: "array",
      maxItems: EVENT_LIMITS.failed,
      items: {
        type: "object",
        properties: {
          external_id: { type: "string", minLength: 1, maxLength: EVENT_LIMITS.externalId },
          code: { type: "string", pattern: "^[A-Z][A-Z0-9_]*$" },
          retryAfterSec: { type: "integer", minimum: 0 }
        },
        required: ["external_id", "code"],
        additionalProperties: true
      }
    },
    removals: { type: "array", maxItems: EVENT_LIMITS.refused, items: REMOVAL_SCHEMA },
    gap: {
      type: "object",
      properties: {
        reason: { type: "string", enum: [...GAP_REASONS] },
        since: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$" }
      },
      required: ["reason", "since"],
      additionalProperties: true
    },
    cost: {
      type: "object",
      properties: {
        units: {
          type: "array",
          maxItems: EVENT_LIMITS.costUnits,
          items: {
            type: "object",
            properties: {
              per: { type: "string", minLength: 1, pattern: "^[a-z][a-z0-9_-]*$" },
              count: { type: "integer", minimum: 0 }
            },
            required: ["per", "count"],
            additionalProperties: true
          }
        },
        usd: { type: "number", minimum: 0 }
      },
      required: ["units"],
      additionalProperties: true
    },
    plugin: { type: "string", minLength: 1, maxLength: 214 },
    asOf: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$" }
  },
  required: ["source", "account", "owner", "events", "cursor", "more", "trust"],
  additionalProperties: true
};
var EVENTS_LIST_INPUT_SCHEMA = {
  type: "object",
  properties: {
    source: { type: "string" },
    cursor: { type: "string" },
    since: { type: "string" },
    limit: { type: "integer", minimum: PAGE.min, maximum: PAGE.max },
    scope: { type: "object" }
  },
  additionalProperties: false
};
var ERROR_CODES = [
  "NEEDS_SIGN_IN",
  "SCOPE_MISSING",
  "ACCOUNT_REQUIRED",
  "ACCOUNT_UNKNOWN",
  "ACCOUNT_MISMATCH",
  "CURSOR_INVALID",
  "CURSOR_EXPIRED",
  "RATE_LIMITED",
  "BUDGET_EXCEEDED",
  "SOURCE_DISABLED",
  "TOO_LARGE",
  "INPUT_INVALID",
  "SOURCE_UNKNOWN",
  "SCHEMA_VIOLATION",
  "PERMISSION_DENIED",
  "PLAN_INVALID",
  "PLAN_USED",
  "GRANT_INVALID",
  "HOST_UNTESTED",
  "OPTIONS_INVALID",
  "UNAVAILABLE"
];
function errorCodeOf(code) {
  return ERROR_CODES.includes(code) ? code : void 0;
}
var SINCE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;
var SOURCE_PATTERN = /^[a-z][a-z0-9-]*$/;
var SCOPE_KEY_PATTERN = /^[a-z][A-Za-z0-9_-]*$/;
var INPUT_KEYS = ["since", "cursor", "limit", "account", "source"];
var hasControl = (text22) => [...text22].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);
var plainObject2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function sinceTime(since) {
  if (!SINCE_PATTERN.test(since)) return void 0;
  const time3 = Date.parse(since.length === 10 ? `${since}T00:00:00Z` : since);
  return Number.isFinite(time3) ? time3 : void 0;
}
var scopeValue = (value) => typeof value === "string" && value.length > 0 && value.length <= EVENT_LIMITS.scopeValue && !hasControl(value);
function scopeProblems(scope2, keys) {
  if (!plainObject2(scope2)) return [`"scope" must be an object of the source's scope keys`];
  const problems = [];
  const entries = Object.entries(scope2);
  if (entries.length > EVENT_LIMITS.scopeKeys) problems.push(`"scope" has more than ${EVENT_LIMITS.scopeKeys} keys`);
  for (const [key, value] of entries) {
    if (!keys.includes(key)) {
      problems.push(SCOPE_KEY_PATTERN.test(key) && key.length <= EVENT_LIMITS.scopeKey ? `"scope.${key}" is not a scope key of this source` : `"scope" has a key that is not a scope key of this source`);
      continue;
    }
    const ok = scopeValue(value) || Array.isArray(value) && value.length <= EVENT_LIMITS.scopeValues && value.every(scopeValue);
    if (!ok) problems.push(`"scope.${key}" must be a value, or a list of at most ${EVENT_LIMITS.scopeValues} values, of at most ${EVENT_LIMITS.scopeValue} characters`);
  }
  return problems;
}
function parseEventsListInput(input, options = {}) {
  const value = input === void 0 || input === null ? {} : input;
  if (!plainObject2(value)) return { ok: false, problems: ["the input must be an object"] };
  const scoped = (options.scopeKeys?.length ?? 0) > 0;
  const thumbnails = options.thumbnails === true;
  const known = [...INPUT_KEYS, ...scoped ? ["scope"] : [], ...thumbnails ? ["thumbnails"] : []];
  const problems = Object.keys(value).filter((key) => !known.includes(key)).map((key) => `"${key}" is not an input of events_list`);
  const { since, cursor, limit, account, source: source2, scope: scope2 } = value;
  let time3;
  if (since !== void 0) {
    time3 = typeof since === "string" ? sinceTime(since) : void 0;
    if (time3 === void 0) problems.push(`"since" must be an ISO date, or an ISO date-time with Z or an offset`);
  }
  if (cursor !== void 0 && (typeof cursor !== "string" || cursor.length === 0 || cursor.length > EVENT_LIMITS.cursor)) {
    problems.push(`"cursor" must be a cursor from a previous result`);
  }
  if (limit !== void 0 && (typeof limit !== "number" || !Number.isInteger(limit) || limit < PAGE.min || limit > PAGE.max)) {
    problems.push(`"limit" must be an integer from ${PAGE.min} to ${PAGE.max}`);
  }
  if (account !== void 0 && (typeof account !== "string" || account.length === 0 || account.length > EVENT_LIMITS.account || hasControl(account))) {
    problems.push(`"account" must be a non-empty account name of at most ${EVENT_LIMITS.account} characters`);
  }
  if (source2 !== void 0 && (typeof source2 !== "string" || source2.length > EVENT_LIMITS.source || !SOURCE_PATTERN.test(source2))) {
    problems.push(`"source" must be a source's name, a lowercase word such as gmail`);
  }
  if (value["thumbnails"] !== void 0 && value["thumbnails"] !== true) problems.push(`"thumbnails" must be true, or left out`);
  if (scoped && scope2 !== void 0) problems.push(...scopeProblems(scope2, options.scopeKeys));
  if (problems.length > 0) return { ok: false, problems };
  return {
    ok: true,
    value: {
      ...time3 === void 0 ? {} : { since: time3 },
      ...cursor === void 0 ? {} : { cursor },
      limit: limit ?? PAGE.default,
      ...account === void 0 ? {} : { account },
      ...source2 === void 0 ? {} : { source: source2 },
      ...scoped && scope2 !== void 0 ? { scope: canonicalScope2(scope2) } : {},
      ...thumbnails && value["thumbnails"] === true ? { thumbnails: true } : {}
    }
  };
}
function startTime(request, now) {
  return request.since ?? now - FIRST_RUN_HOURS * 36e5;
}
function cut(text22, max) {
  if (text22.length <= max) return text22;
  let end = Math.max(0, max - 1);
  const code = text22.charCodeAt(end - 1);
  if (end > 0 && code >= 55296 && code <= 56319) end--;
  return `${text22.slice(0, end)}\u2026`;
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (typeof value === "object" && value !== null) {
    const entries = Object.keys(value).filter((key) => value[key] !== void 0);
    return Object.fromEntries(entries.sort().map((key) => [key, stable(value[key])]));
  }
  return value;
}
var HASHED_EVENT_FIELDS = ["reply_to", "audience", "domains", "sections", "parts", "facts", "signal"];
function actorFields(actor) {
  const base = [actor.role, actor.id, actor.name ?? null];
  const extra = stable({ kind: actor.kind, identities: actor.identities, self: actor.self });
  return Object.keys(extra).length === 0 ? base : [...base, extra];
}
function eventHash(event) {
  const fields = [
    event.source,
    event.account,
    event.external_id,
    event.kind,
    event.occurred_at,
    event.thread,
    event.actors.map(actorFields),
    event.title,
    event.text,
    event.url,
    event.labels
  ];
  for (const key of HASHED_EVENT_FIELDS) {
    const value = event[key];
    if (value !== void 0) fields.push([key, stable(value)]);
  }
  return `sha256:${createHash4("sha256").update(JSON.stringify(fields)).digest("hex")}`;
}
var clean = (text22) => text22.replaceAll("\0", "");
var oneLine = (text22) => clean(text22).replace(/\s+/g, " ").trim();
function makeEvent(draft, options = {}) {
  const time3 = draft.occurred_at instanceof Date ? draft.occurred_at.getTime() : typeof draft.occurred_at === "number" ? draft.occurred_at : Date.parse(draft.occurred_at);
  if (!Number.isFinite(time3)) throw new Error("events-list: an event's occurred_at is not a time");
  const seen = /* @__PURE__ */ new Set();
  const actors = [];
  for (const actor of draft.actors ?? []) {
    const role = oneLine(actor.role).toLowerCase();
    const id = oneLine(actor.id);
    const key = `${role}\0${id}`;
    if (!role || !id || seen.has(key) || actors.length >= EVENT_LIMITS.actors) continue;
    seen.add(key);
    const name = actor.name ? cut(oneLine(actor.name), EVENT_LIMITS.actorName) : "";
    actors.push({
      role,
      id,
      ...name ? { name } : {},
      ...actor.kind === void 0 ? {} : { kind: actor.kind },
      // An empty list says nothing, and is left out so the actor hashes as if it had none.
      ...actor.identities === void 0 || actor.identities.length === 0 ? {} : { identities: [...actor.identities] },
      ...actor.self === void 0 ? {} : { self: actor.self }
    });
  }
  const labels = [...new Set((draft.labels ?? []).map((label) => oneLine(label).replace(/\s/g, "-")).filter((label) => label.length > 0 && label.length <= EVENT_LIMITS.label))].slice(0, EVENT_LIMITS.labels);
  const url2 = typeof draft.url === "string" && eventUrlAllowed(draft.url, options.urlSchemes) ? draft.url : null;
  const thread2 = draft.thread ? oneLine(draft.thread) || null : null;
  const replyTo = draft.reply_to ? cut(oneLine(draft.reply_to), EVENT_LIMITS.replyTo) : void 0;
  const domains = draft.domains === void 0 ? void 0 : [...new Set(draft.domains.map((domain2) => oneLine(domain2).toLowerCase()))].filter((domain2) => domain2.length > 0);
  const sections = draft.sections?.map((section) => ({ heading: cut(oneLine(section.heading), EVENT_LIMITS.sectionHeading), text: cut(clean(section.text), EVENT_LIMITS.text) })).filter((section) => section.heading.length > 0);
  const parts = draft.parts?.map((part) => {
    const id = cut(oneLine(part.id), EVENT_LIMITS.partId);
    const actor = part.actor === void 0 ? "" : oneLine(part.actor);
    return { id, text: cut(clean(part.text), EVENT_LIMITS.text), ...actor ? { actor } : {} };
  }).filter((part) => part.id.length > 0);
  const thumbnail = typeof draft.thumbnail === "string" && draft.thumbnail.length <= THUMBNAIL_URL_MAX && /^https:\/\/\S+$/.test(draft.thumbnail) ? draft.thumbnail : void 0;
  const event = {
    source: draft.source,
    account: draft.account,
    external_id: draft.external_id,
    kind: draft.kind,
    occurred_at: new Date(time3).toISOString(),
    thread: thread2,
    actors,
    title: cut(oneLine(draft.title ?? ""), EVENT_LIMITS.title),
    text: cut(clean(draft.text ?? "").trim(), EVENT_LIMITS.text),
    url: url2,
    labels,
    ...replyTo === void 0 ? {} : { reply_to: replyTo },
    ...draft.audience === void 0 || draft.audience === null ? {} : { audience: draft.audience },
    ...domains === void 0 || domains.length === 0 ? {} : { domains },
    ...sections === void 0 || sections.length === 0 ? {} : { sections },
    ...parts === void 0 || parts.length === 0 ? {} : { parts },
    ...draft.facts === void 0 || draft.facts.length === 0 ? {} : { facts: [...draft.facts] },
    ...draft.signal === void 0 || draft.signal === null ? {} : { signal: structuredClone(draft.signal) },
    ...thumbnail === void 0 ? {} : { thumbnail }
  };
  return { ...event, hash: eventHash(event) };
}
function fitPage(events2, limit, maxBytes = MAX_PAGE_BYTES) {
  let bytes = 2048;
  let count = 0;
  for (const event of events2) {
    if (count >= limit) break;
    bytes += Buffer.byteLength(JSON.stringify(event)) + 1;
    if (count > 0 && bytes > maxBytes) break;
    count++;
  }
  return count;
}
function screenEvents(events2, options = {}) {
  const detect = options.secrets ?? secretKinds;
  const kept = [];
  const refused = [];
  for (const event of events2) {
    if (options.ownedBy && !options.ownedBy(event)) {
      refused.push({ external_id: event.external_id, reason: "owner" });
      continue;
    }
    const kinds = detect([event.title, event.text].filter(Boolean).join("\n"));
    if (kinds.length > 0) {
      refused.push({ external_id: event.external_id, reason: "secret", detail: cut(`holds a secret (${kinds.join(", ")})`, EVENT_LIMITS.detail) });
      continue;
    }
    if (options.instruction?.(event)) {
      refused.push({ external_id: event.external_id, reason: "instruction" });
      continue;
    }
    kept.push(event);
  }
  return { events: kept, refused };
}
var PROBE_SCHEMA = {
  type: "object",
  properties: {
    source: { type: "string", minLength: 1 },
    account: { type: "string", minLength: 1 },
    owner: { type: "object", additionalProperties: true },
    scopes: { type: "array", items: { type: "string" } },
    cost: { type: "object", additionalProperties: true },
    trust: { type: "string", enum: [TRUST] }
  },
  required: ["account", "owner", "trust"],
  additionalProperties: false
};
function parseProbeInput(input) {
  const value = input === void 0 || input === null ? {} : input;
  if (!plainObject2(value)) return { ok: false, problems: ["the input must be an object"] };
  const problems = Object.keys(value).filter((key) => key !== "source" && key !== "account").map((key) => `"${key}" is not an input of probe`);
  const { source: source2, account } = value;
  if (source2 !== void 0 && (typeof source2 !== "string" || source2.length > EVENT_LIMITS.source || !SOURCE_PATTERN.test(source2))) {
    problems.push(`"source" must be a source's name, a lowercase word such as gmail`);
  }
  if (account !== void 0 && (typeof account !== "string" || account.length === 0 || account.length > EVENT_LIMITS.account || hasControl(account))) {
    problems.push(`"account" must be a non-empty account name of at most ${EVENT_LIMITS.account} characters`);
  }
  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, value: { ...source2 === void 0 ? {} : { source: source2 }, ...account === void 0 ? {} : { account } } };
}
function probeResult(identity, extras = {}) {
  return {
    source: identity.source,
    account: identity.account,
    owner: {
      id: identity.owner.id,
      label: identity.owner.label,
      ...identity.owner.verified === void 0 ? {} : { verified: identity.owner.verified },
      ...identity.owner.orgs === void 0 ? {} : { orgs: identity.owner.orgs }
    },
    ...extras.scopes === void 0 ? {} : { scopes: [...new Set(extras.scopes)] },
    ...extras.cost === void 0 ? {} : { cost: extras.cost },
    trust: TRUST
  };
}
function eventsListResult(identity, events2, cursor, more, extras = {}) {
  return {
    source: identity.source,
    account: identity.account,
    owner: identity.owner,
    events: [...events2],
    cursor,
    more,
    trust: TRUST,
    ...extras.scope === void 0 ? {} : { scope: canonicalScope2(extras.scope) },
    ...extras.refused && extras.refused.length > 0 ? { refused: [...extras.refused] } : {},
    ...extras.failed && extras.failed.length > 0 ? { failed: [...extras.failed] } : {},
    ...extras.removals && extras.removals.length > 0 ? { removals: [...extras.removals] } : {},
    ...extras.gap === void 0 ? {} : { gap: extras.gap },
    ...extras.cost === void 0 ? {} : { cost: extras.cost },
    ...extras.plugin === void 0 ? {} : { plugin: extras.plugin },
    ...extras.asOf === void 0 ? {} : { asOf: extras.asOf }
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-QQR5Z7PL.js
var text2 = (max) => string2().max(max);
var httpsUrl = string2().max(2048).refine((value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}, "must be an https URL");
var timestamp = iso_exports.datetime({ offset: true });
var date4 = union([timestamp, string2().regex(/^\d{4}-\d{2}-\d{2}$/, "must be an ISO date-time with an offset, or a date")]);
var item = {
  id: string2().min(1).max(128),
  url: httpsUrl.optional(),
  ask: text2(200).optional()
};
var IMAGE_DATA_URI_MAX = 1024 * 1024 - 4 * 1024;
var TABLE_COLUMN_TYPES = ["string", "number", "integer", "boolean", "date", "date-time", "json"];
var TABLE_LIMITS = {
  columns: 32,
  rows: 500,
  cell: 4096,
  maxBytes: 1024 * 1024
};
var agenda = object({
  items: array(
    object({
      ...item,
      title: text2(120),
      start: date4,
      end: date4.optional(),
      allDay: boolean2().optional(),
      location: text2(120).optional(),
      calendar: text2(60).optional(),
      joinUrl: httpsUrl.optional()
    }).strict()
  ).max(50),
  rangeEnd: date4.optional()
}).strict();
var inbox = object({
  unread: number2().int().nonnegative().nullable(),
  unit: text2(20).optional(),
  label: text2(60).optional(),
  items: array(
    object({
      ...item,
      title: text2(120),
      from: text2(60).optional(),
      preview: text2(200).optional(),
      at: timestamp,
      count: number2().int().nonnegative().optional(),
      important: boolean2().optional()
    }).strict()
  ).max(30)
}).strict();
var metric = object({
  label: text2(40),
  value: union([number2().finite(), text2(20)]),
  unit: text2(10).optional(),
  delta: object({
    value: number2().finite(),
    direction: _enum(["up", "down", "flat"]),
    good: boolean2().optional()
  }).strict().optional(),
  spark: array(number2().finite()).max(48).optional()
}).strict();
var list = object({
  items: array(
    object({
      id: item.id,
      text: text2(200),
      done: boolean2().optional(),
      note: text2(200).optional(),
      due: date4.optional()
    }).strict()
  ).max(50),
  editable: boolean2()
}).strict();
var progress = object({
  label: text2(60),
  value: number2().nonnegative(),
  max: number2().positive(),
  steps: array(object({ label: text2(40), done: boolean2() }).strict()).max(12).optional(),
  eta: timestamp.optional()
}).strict().refine((value) => value.value <= value.max, { message: "value must not exceed max", path: ["value"] });
var note = object({ markdown: text2(16 * 1024) }).strict();
var links = object({
  items: array(
    object({
      ...item,
      title: text2(60),
      url: httpsUrl,
      hint: text2(60).optional()
    }).strict()
  ).max(12)
}).strict();
var countdown = object({
  label: text2(60),
  target: timestamp,
  style: _enum(["relative", "timer"])
}).strict();
var image = object({
  url: httpsUrl.optional(),
  dataUri: string2().max(IMAGE_DATA_URI_MAX).regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/, "must be a base64 data URI of a png, jpeg or webp image").optional(),
  alt: string2().min(1).max(200),
  caption: text2(120).optional()
}).strict().refine((value) => value.url === void 0 !== (value.dataUri === void 0), { message: "give exactly one of url and dataUri" });
var thread = object({
  subject: text2(200),
  messages: array(
    object({
      ...item,
      from: text2(120),
      at: timestamp,
      body: text2(4e3),
      quoted: text2(4e3).optional()
    }).strict()
  ).min(1).max(50)
}).strict();
var tableKey = string2().regex(/^[A-Za-z0-9_-]{1,40}$/);
var tableColumns = union([
  object({ key: tableKey, label: text2(40) }).strict(),
  object({ name: tableKey, type: _enum(TABLE_COLUMN_TYPES), label: text2(40).optional() }).strict()
]);
var tableCell = union([text2(TABLE_LIMITS.cell), number2().finite(), boolean2(), _null3()]);
var tableProvenance = object({
  manifestSha256: string2().regex(/^(?:sha256:)?[0-9a-f]{64}$/, "must be 64 lowercase hex digits, optionally prefixed with sha256:").optional(),
  sqlHash: string2().regex(/^(?:sha256:)?[0-9a-f]{64}$/, "must be 64 lowercase hex digits, optionally prefixed with sha256:").optional(),
  recipeId: string2().min(1).max(200).optional()
}).strict();
var table = object({
  columns: array(tableColumns).min(1).max(TABLE_LIMITS.columns),
  rows: array(record(string2(), tableCell)).max(TABLE_LIMITS.rows),
  asOf: timestamp.optional(),
  truncated: boolean2().optional(),
  provenance: tableProvenance.optional(),
  dryRun: boolean2().optional(),
  bytesEstimated: number2().int().nonnegative().max(TABLE_LIMITS.maxBytes).optional(),
  rowCount: number2().int().nonnegative().optional(),
  notice: text2(300).optional()
}).strict().superRefine((value, context) => {
  if (value.dryRun === true && value.rows.length > 0) {
    context.addIssue({ code: "custom", path: ["rows"], message: "a dry run carries no rows" });
  }
  const bytes = new TextEncoder().encode(JSON.stringify(value)).length;
  if (bytes > TABLE_LIMITS.maxBytes) {
    context.addIssue({ code: "custom", path: [], message: `must be at most ${TABLE_LIMITS.maxBytes} bytes of JSON` });
  }
});
var record2 = object({
  title: text2(120),
  fields: array(object({ label: text2(60), value: text2(400) }).strict()).min(1).max(24)
}).strict();
var OUTPUTS = {
  agenda: validator("output.agenda", agenda),
  inbox: validator("output.inbox", inbox),
  metric: validator("output.metric", metric),
  list: validator("output.list", list),
  progress: validator("output.progress", progress),
  note: validator("output.note", note),
  links: validator("output.links", links),
  countdown: validator("output.countdown", countdown),
  image: validator("output.image", image),
  thread: validator("output.thread", thread),
  table: validator("output.table", table),
  record: validator("output.record", record2)
};
var OUTPUT_NAMES = Object.keys(OUTPUTS);
function isOutputName(name) {
  return typeof name === "string" && Object.hasOwn(OUTPUTS, name);
}
function isExtensionOutput(name) {
  return typeof name === "string" && EXTENSION_NAME.test(name);
}
function inlineOutputSchema(schema) {
  if (typeof schema !== "object" || schema === null || Array.isArray(schema)) return { problem: "must be a JSON Schema object" };
  let codec2;
  try {
    codec2 = fromJSONSchema(schema);
  } catch (error2) {
    const reason = error2 instanceof Error ? error2.message.replace(/\s+/g, " ").slice(0, 200) : "it cannot be read";
    return { problem: `must be a JSON Schema 2020-12 object this package compiles: ${reason}` };
  }
  return {
    check: (data) => {
      const checked2 = codec2.safeParse(data);
      return checked2.success ? { ok: true, value: checked2.data } : { ok: false, problems: problemsOf(checked2.error) };
    }
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-3WTNO4I6.js
import { createHash as createHash5 } from "node:crypto";
function canonicalJson3(value) {
  return write3(value, /* @__PURE__ */ new Set());
}
function write3(value, seen) {
  if (value === null) return "null";
  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "boolean":
      return value ? "true" : "false";
    case "number":
      if (!Number.isFinite(value)) throw new Error("canonical JSON cannot represent a number that is not finite");
      return Object.is(value, -0) ? "0" : JSON.stringify(value);
    case "undefined":
      return "null";
    case "object":
      break;
    default:
      throw new Error(`canonical JSON cannot represent a ${typeof value}`);
  }
  const object2 = value;
  if (seen.has(object2)) throw new Error("canonical JSON cannot represent a cycle");
  seen.add(object2);
  try {
    if (Array.isArray(value)) return `[${value.map((item2) => write3(item2, seen)).join(",")}]`;
    const record22 = value;
    const entries = [];
    for (const key of Object.keys(record22).sort()) {
      const item2 = record22[key];
      if (item2 === void 0) continue;
      entries.push(`${JSON.stringify(key)}:${write3(item2, seen)}`);
    }
    return `{${entries.join(",")}}`;
  } finally {
    seen.delete(object2);
  }
}
function manifestHash(value) {
  return `sha256:${createHash5("sha256").update(canonicalJson3(value)).digest("hex")}`;
}
var SOURCE_CATEGORY_TOKENS = {
  email: ["email", "emails", "mail", "mails", "mailbox", "mailboxes", "imap", "smtp"],
  chat: ["chat", "chats", "channel", "channels", "dm", "dms", "messaging"],
  meeting: ["meeting", "meetings", "interview", "interviews", "recording", "recordings", "call", "calls", "transcript", "transcripts"],
  calendar: ["calendar", "calendars", "agenda", "agendas", "schedule", "schedules"],
  session: ["session", "sessions"],
  document: ["doc", "docs", "document", "documents", "page", "pages", "note", "notes", "wiki", "wikis", "envelope", "envelopes"],
  file: ["file", "files", "drive", "drives", "folder", "folders", "attachment", "attachments"],
  web: ["url", "urls", "web", "webpage", "webpages", "site", "sites", "link", "links", "bookmark", "bookmarks"],
  work: ["issue", "issues", "ticket", "tickets", "task", "tasks", "todo", "todos", "crm", "deal", "deals", "pipeline", "pipelines"],
  code: ["code", "repo", "repos", "repository", "repositories", "commit", "commits", "pr", "prs"],
  social: ["social", "post", "posts", "timeline", "timelines"]
};
var TOKEN_TO_CATEGORY = (() => {
  const map2 = /* @__PURE__ */ new Map();
  for (const category of SOURCE_CATEGORIES) {
    for (const token of SOURCE_CATEGORY_TOKENS[category]) {
      map2.set(token, category);
    }
  }
  return map2;
})();
var plain5 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var METHOD_NAME = /^[a-z][a-z0-9_]*$/;
var MCP_METHOD_NAME = /^mcp:(?:[A-Za-z0-9][A-Za-z0-9_.-]{0,99}|\*)$/;
var SOURCE_ID = /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/;
var SOURCE_PREFIX = /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)*$/;
var SCOPE_KEY = /^[a-z][a-z0-9_]{0,31}$/;
var OPERATION = /^[A-Za-z][A-Za-z0-9._-]{0,199}$/;
var HOST = /^(?:\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
var SCHEME = /^[a-z][a-z0-9+.-]{0,31}$/;
var SERVICE_NAME = /^(?!(?:mailto|tel|domain|http|https|urn|email)$)[a-z](?:[a-z0-9-]*[a-z0-9])?$/;
var VENDOR_ID = /^[a-z][a-z0-9-]{0,31}$/;
var DOMAIN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
var ICON_TYPE = /^image\/[a-z0-9][a-z0-9.+-]*$/;
var FILE_PATH = /^[a-z0-9][a-z0-9._-]*(?:\/[a-z0-9][a-z0-9._-]*)*\.md$/;
var CATALOGUE_PATH = /^[a-z0-9][a-z0-9._-]*(?:\/[a-z0-9][a-z0-9._-]*)*\.json$/;
var SHA256_HEX = /^[0-9a-f]{64}$/;
var PRICE_PER = /^[a-z][a-z0-9-]{0,31}$/;
var ERROR_CODE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/;
var PROFILE_REF = "#/options/properties/accounts/additionalProperties";
var nonEmpty = (max) => string2().min(1).max(max);
var vendor = strictObject({
  id: string2().regex(VENDOR_ID, { error: "must be a lowercase vendor id such as google" }),
  name: nonEmpty(80),
  domain: string2().regex(DOMAIN, { error: "must be a domain such as google.com, with no scheme or path" })
}).describe("Who makes the provider the plugin talks to.");
var icon = strictObject({
  src: string2().min(1).max(200).describe("A path inside the installed package, such as assets/icon.svg."),
  type: string2().regex(ICON_TYPE, { error: "must be an image MIME type such as image/svg+xml" })
}).describe("One icon the package ships.");
var host = strictObject({
  opencode: literal(OPENCODE_RANGE, { error: `must be exactly "${OPENCODE_RANGE}" in version 1 of the contract` }),
  tested: array(string2().min(1).max(40)).min(1).describe(`The OpenCode releases CI ran. It includes ${TESTED_OPENCODE}.`)
}).superRefine((value, context) => {
  if (!value.tested.includes(TESTED_OPENCODE)) context.addIssue({ code: "custom", path: ["tested"], message: `must include ${TESTED_OPENCODE}, the release this contract is tested on` });
  for (const release of value.tested) {
    if (!RELEASE.test(release) || !hostInRange(release)) {
      context.addIssue({ code: "custom", path: ["tested"], message: `must list released OpenCode versions inside ${OPENCODE_RANGE}` });
    }
  }
  if (new Set(value.tested).size !== value.tested.length) context.addIssue({ code: "custom", path: ["tested"], message: "must not repeat a release" });
}).describe("The OpenCode range, and the releases the plugin was tested on.");
var RELEASE = /^\d+\.\d+\.\d+$/;
var HISTORICAL_OPENCODE_RANGES = [">=2.4.5 <2.6.0", ">=2.5.1 <2.6.0", ">=2.4.1 <2.5.0"];
function hostInDeclaredRange(range, version3) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(version3));
  if (match === null) return false;
  const [major, minor, patch] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (range === OPENCODE_RANGE) return hostInRange(version3);
  if (range === ">=2.4.5 <2.6.0") return major === 2 && minor === 5 && patch >= 1 || major === 2 && minor === 4 && patch >= 5;
  if (range === ">=2.5.1 <2.6.0") return major === 2 && minor === 5 && patch >= 1;
  if (range === ">=2.4.1 <2.5.0") return major === 2 && minor === 4 && patch >= 1;
  return false;
}
var hostHistorical = strictObject({
  opencode: union([
    literal(OPENCODE_RANGE),
    literal(HISTORICAL_OPENCODE_RANGES[0]),
    literal(HISTORICAL_OPENCODE_RANGES[1]),
    literal(HISTORICAL_OPENCODE_RANGES[2])
  ], { error: `must be "${OPENCODE_RANGE}" or a prior contract range` }),
  tested: array(string2().min(1).max(40)).min(1).describe("The OpenCode releases CI ran, each inside the declared range.")
}).superRefine((value, context) => {
  for (const release of value.tested) {
    if (!RELEASE.test(release) || !hostInDeclaredRange(value.opencode, release)) {
      context.addIssue({ code: "custom", path: ["tested"], message: `must list released OpenCode versions inside ${value.opencode}` });
    }
  }
  if (new Set(value.tested).size !== value.tested.length) context.addIssue({ code: "custom", path: ["tested"], message: "must not repeat a release" });
}).describe("The OpenCode range, and the releases the plugin was tested on.");
var pluginOn = (hostSchema) => strictObject({
  name: string2().regex(PLUGIN_NAME, { error: "must be 1 to 31 lowercase letters or digits, with no hyphen" }),
  title: nonEmpty(80),
  summary: nonEmpty(300),
  vendor,
  icons: array(icon).min(1).describe("At least one icon; a consumer picks the size it needs."),
  host: hostSchema
}).describe("The plugin's identity, title, summary, vendor, icons and OpenCode range.");
var plugin = pluginOn(host);
var pluginHistorical = pluginOn(hostHistorical);
var ATTRIBUTION_HEADER = /^[A-Za-z][A-Za-z0-9-]{0,63}$/;
var accountsAttribution = strictObject({
  kind: _enum(["none", "on_behalf_of"]),
  header: string2().regex(ATTRIBUTION_HEADER, { error: "must be an HTTP header name such as X-On-Behalf-Of" }).optional()
}).superRefine((value, context) => {
  if (value.kind === "none" && value.header !== void 0) {
    context.addIssue({ code: "custom", path: ["header"], message: 'cannot declare header when attribution.kind is "none"' });
  }
});
var accountsInfo = strictObject({
  via: _enum(ACCOUNT_MECHANISMS),
  profile: strictObject({ $ref: literal(PROFILE_REF, { error: `must be { "$ref": "${PROFILE_REF}" }` }) }).describe("A JSON-Schema $ref to the profile schema in options.").optional(),
  owner: string2().regex(SCHEME, { error: "must be a scheme such as mailto" }),
  attribution: accountsAttribution.optional()
}).describe("How accounts work. Absent: the plugin signs in to nothing.");
var EGRESS_HOST = /^(?:\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
var egressHost = string2().min(1).max(253, { error: "must be at most 253 characters, the longest a DNS name may be" }).regex(EGRESS_HOST, {
  error: "must be a lowercase DNS name ending in a name label with a letter, or *. before one for its subdomains, with no scheme, port or path and no IPv4 address"
}).describe("A host the plugin calls.");
var egress = strictObject({
  hosts: array(egressHost).min(1).describe("Every host the plugin's code, or a binary it runs, calls to read or act. Not a host it only displays as a link."),
  authorization: array(egressHost).describe("The authorisation server and token endpoint hosts a sign-in uses. Empty when sign-in is a key.")
}).superRefine((value, context) => {
  for (const field of ["hosts", "authorization"]) {
    if (new Set(value[field]).size !== value[field].length) {
      context.addIssue({ code: "custom", path: [field], message: "must not repeat a host" });
    }
  }
}).describe("The hosts the plugin calls, and the authorisation server a sign-in uses. Absent: it declares none.");
var methodName = string2().refine((value) => METHOD_NAME.test(value) || MCP_METHOD_NAME.test(value), {
  error: "must be a method name such as events_list, or mcp:<tool> / mcp:*"
});
var methodItem = strictObject({
  class: _enum(METHOD_CLASSES),
  description: string2().min(1).optional().describe("The tool's description. Not on mcp:*, which has no one tool."),
  input: record(string2(), unknown()).optional().describe("The tool's input, as JSON Schema 2020-12. Not on mcp:*, which has no one tool."),
  accounts: _enum(METHOD_ACCOUNTS).optional().describe("optional when the method takes an account, none when it does not. Defaults to none."),
  operations: array(string2().regex(OPERATION, { error: "must be a provider operation of letters, digits, dots, underscores or hyphens" })).min(1).optional(),
  plans: literal(true).optional().describe("The method dry-runs a change and answers { planId, method }."),
  commits: methodName.optional().describe("The planning method this method commits. It then takes only { planId }."),
  effect: _enum(METHOD_EFFECTS).optional().describe("A narrowing of the access setting: ask or deny, never allow."),
  pinned: literal(true).optional().describe("The one method Code Mode sends on every turn. None by default."),
  intent: literal(true).optional().describe("True for an evidence-gated escape-hatch method that accepts a short intent string.")
}).superRefine((value, context) => {
  if (value.plans === true && value.commits !== void 0) context.addIssue({ code: "custom", path: ["commits"], message: "a method either plans a change or commits one, not both" });
  if (value.commits !== void 0 && value.intent === true) context.addIssue({ code: "custom", path: ["intent"], message: "a commit method takes only { planId } and cannot declare intent" });
  if (value.commits !== void 0 && !METHOD_NAME.test(value.commits)) {
    context.addIssue({ code: "custom", path: ["commits"], message: "must name a declared method" });
  }
  if (value.operations !== void 0 && new Set(value.operations).size !== value.operations.length) {
    context.addIssue({ code: "custom", path: ["operations"], message: "must not repeat an operation" });
  }
}).describe("One callable: a contract method, a plugin tool or a pass-through MCP tool.");
var serviceProduct = strictObject({
  id: string2().min(1).max(SERVICE_ID_MAX),
  label: string2().min(1).max(SERVICE_LABEL_MAX)
}).describe("A product a person turns on or off, such as Gmail. Sources with the same id are one service with one label.");
var serviceName = string2().min(1).max(SERVICE_NAME_MAX, { error: `must be at most ${SERVICE_NAME_MAX} characters` }).regex(SERVICE_NAME, { error: "must be an identity service such as slack or google: lowercase letters, digits and hyphens, starting and ending with a letter or digit, and never an address scheme such as mailto" }).describe("An identity service a source's actor ids belong to, such as slack or google.");
var service = union([serviceName, serviceProduct]).describe("The outside system a source belongs to: a bare identity service name, or the product a person turns on or off.");
var price = strictObject({
  per: string2().regex(PRICE_PER, { error: "must be a lowercase word such as post or call" }),
  usd: number2().finite().nonnegative()
});
var cost = strictObject({
  class: _enum(COST_CLASSES),
  units: array(price).min(1).optional()
}).superRefine((value, context) => {
  if (value.class === "free" && value.units !== void 0) context.addIssue({ code: "custom", path: ["units"], message: "a free source states no price units" });
  if (value.class !== "free" && value.units === void 0) context.addIssue({ code: "custom", path: ["units"], message: `a ${value.class} source must state its price units` });
}).describe("What one read costs. A billed or metered source states its price units.");
var scope = strictObject({
  keys: array(string2().regex(SCOPE_KEY, { error: "must be a lowercase scope key such as channels" })).min(1).describe("The keys a person confirms: labels, channels, repositories."),
  describe: string2().min(1).max(200),
  suggest: strictObject({ method: methodName, operations: array(string2().regex(OPERATION)).min(1).optional() }).describe("The read-only method that lists the values a person may pick.").optional()
}).superRefine((value, context) => {
  if (new Set(value.keys).size !== value.keys.length) context.addIssue({ code: "custom", path: ["keys"], message: "must not repeat a key" });
}).describe("What a person confirms at consent.");
var cadence = strictObject({
  providerMinMinutes: number2().int().positive().optional(),
  suggestMinutes: number2().int().positive().optional()
}).describe("The provider's floor between reads, and a suggested cadence, in minutes.");
var detail = strictObject({
  id: string2().regex(SOURCE_ID, { error: "must be a dotted, lowercase detail id such as gws.gmail.message" }),
  method: methodName,
  from: array(_enum(DETAIL_FIELDS)).min(1).describe("The event fields the detail's input comes from: identifiers, never the event's prose.")
}).describe("One follow-up read of an event's detail.");
var sourceBase = {
  id: string2().regex(SOURCE_ID, { error: "must be a dotted, lowercase source id such as gws.gmail" }),
  category: _enum(SOURCE_CATEGORIES).optional().describe("The semantic category of what the source reads, such as email, chat or document."),
  method: methodName.describe("The declared method that reads this source."),
  input: record(string2(), unknown()).optional().describe("The fixed input that selects this source."),
  service: service.optional(),
  operations: array(string2().regex(OPERATION, { error: "must be a provider operation" })).min(1).optional(),
  scope: scope.optional(),
  cadence: cadence.optional(),
  signals: array(_enum(SOURCE_SIGNALS)).min(1).optional(),
  private: boolean2().optional(),
  cost,
  maxBytes: number2().int().positive().max(MAX_BYTES_LIMIT, { error: `must be at most ${MAX_BYTES_LIMIT} (1 MB)` }).optional(),
  details: array(detail).min(1).optional(),
  facts: array(_enum(FACT_TYPES)).min(1).optional(),
  hints: array(string2().max(200).regex(FILE_PATH, { error: "must be a relative path in the package ending in .md" })).min(1).optional(),
  urlHosts: array(string2().regex(HOST, { error: "must be a lowercase domain, or *. and a domain for its subdomains" })).min(1).optional().describe("The hosts an event's url and thumbnail may point at.")
};
var eventsSource = strictObject({
  ...sourceBase,
  kind: literal("events"),
  reads: string2().describe("A core event kind, or x-<name>/<kind>."),
  thumbnails: literal(true).optional().describe("The source can answer an event's thumbnail (#42). Requires urlHosts."),
  urlSchemes: array(string2()).min(1).max(URL_SCHEMES_MAX).optional().describe("The schemes besides https that an event's url may use, such as tg.")
}).superRefine((value, context) => {
  if (value.thumbnails === true && value.urlHosts === void 0) context.addIssue({ code: "custom", path: ["thumbnails"], message: "a source that declares thumbnails must declare urlHosts" });
  if (value.signals !== void 0 && new Set(value.signals).size !== value.signals.length) context.addIssue({ code: "custom", path: ["signals"], message: "must not repeat a signal" });
  if (value.details !== void 0 && new Set(value.details.map((entry) => entry.id)).size !== value.details.length) context.addIssue({ code: "custom", path: ["details"], message: "must not repeat a detail id" });
  if (value.urlSchemes !== void 0) {
    for (const [index, scheme] of value.urlSchemes.entries()) {
      const problem = urlSchemeProblem(scheme);
      if (problem !== null) context.addIssue({ code: "custom", path: ["urlSchemes", index], message: problem });
    }
    if (new Set(value.urlSchemes).size !== value.urlSchemes.length) context.addIssue({ code: "custom", path: ["urlSchemes"], message: "must not repeat a scheme" });
  }
}).describe("An events source: append-only items read with a cursor.");
var paramSpec = looseObject({
  relative: boolean2().optional().describe("The param resolves a relative time or a window at read time."),
  me: boolean2().optional().describe("The param may be $me, the signed-in account."),
  required: union([boolean2(), array(string2())]).optional().describe("True when every read must supply it; a JSON Schema required list is part of the schema."),
  describe: string2().min(1).max(200).optional().describe("The sentence a person reads for this param.")
}).describe("One param: a JSON Schema 2020-12 with optional annotations beside it.");
var snapshotSource = strictObject({
  ...sourceBase,
  kind: literal("snapshot"),
  output: string2().describe("A registry output name such as agenda, or x-<namespace>/<name>."),
  outputSchema: record(string2(), unknown()).optional().describe("The output's JSON Schema 2020-12 on an x- output, which the registry does not hold. A registry output keeps the registry's schema and refuses the key."),
  params: record(string2().min(1), paramSpec).optional().describe("The params a consumer supplies at read time, each with a JSON Schema. Absent: the source takes none.")
}).superRefine((value, context) => {
  const output = value.output;
  if (!isOutputName(output) && !isExtensionOutput(output)) context.addIssue({ code: "custom", path: ["output"], message: `"${output}" is not a registered output and not an x-<namespace>/<name>` });
  if (isOutputName(output) && value.outputSchema !== void 0) {
    context.addIssue({ code: "custom", path: ["outputSchema"], message: `"${output}" is a registry output, so it keeps the registry's schema and the source does not state one` });
  }
  if (isExtensionOutput(output) && value.outputSchema !== void 0) {
    for (const problem of inlineProblems(value.outputSchema)) context.addIssue({ code: "custom", path: ["outputSchema"], message: problem });
  }
  if (value.signals !== void 0 && new Set(value.signals).size !== value.signals.length) context.addIssue({ code: "custom", path: ["signals"], message: "must not repeat a signal" });
  if (value.details !== void 0) context.addIssue({ code: "custom", path: ["details"], message: "only an events source has detail reads" });
}).describe("A snapshot source: the latest state, read on demand.");
var source = discriminatedUnion("kind", [eventsSource, snapshotSource]).describe("A source: an events feed or a snapshot.");
var actionEventBinding = strictObject({
  kind: string2().refine((value) => EVENT_KINDS.includes(value) || /^x-[a-z][a-z0-9-]{0,31}\/[a-z][a-z0-9-]{0,31}$/.test(value), {
    error: `must be one of ${EVENT_KINDS.join(", ")}, or x-<plugin>/<kind>`
  }).describe("The event kind that fills the action's input."),
  input: record(string2().min(1).max(128), _enum(DETAIL_FIELDS)).refine((value) => Object.keys(value).length > 0, { error: "must name at least one input field" }).describe("The action input's fields, each mapped to the event field it comes from.")
}).describe("An event kind and the action input fields it fills.");
var actionAppliesTo = strictObject({
  sources: array(
    string2().max(128).regex(SOURCE_PREFIX, { error: "must be a dotted, lowercase source prefix such as gws.gmail" })
  ).min(1).describe("The source prefixes the action writes to."),
  events: array(actionEventBinding).min(1).optional().describe("The event kinds that fill the action's input.")
}).superRefine((value, context) => {
  if (new Set(value.sources).size !== value.sources.length) context.addIssue({ code: "custom", path: ["sources"], message: "must not repeat a source prefix" });
}).describe("What an action acts on: source prefixes, and optionally how an event fills its input.");
var action = strictObject({
  id: string2().regex(SOURCE_ID, { error: "must be a dotted, lowercase action id such as gws.gmail.send" }),
  title: nonEmpty(80).optional().describe("The name a person reads, such as Send reply."),
  description: nonEmpty(500).optional().describe("What the action does, in one sentence."),
  reversible: boolean2().optional().describe("True when the action can be undone. Independent of effect."),
  appliesTo: actionAppliesTo.optional(),
  effect: _enum(ACTION_EFFECTS),
  preview: methodName.describe("The declared method that previews the action. It writes nothing."),
  commit: methodName.describe("The declared method that commits the action. A different method from preview."),
  input: record(string2(), unknown()).describe("JSON Schema 2020-12 for the caller's input."),
  output: record(string2(), unknown()).describe("JSON Schema 2020-12 for the answer's output.")
}).describe("One write an app can offer a person.");
var events = strictObject({
  changed: strictObject({}).optional().describe("The plugin knows a source changed."),
  status: strictObject({}).optional().describe("The plugin's state changed."),
  account: strictObject({}).optional().describe("An account signed in, out, or needs sign-in.")
}).describe("The bus events the plugin emits. Each is declared with an empty object.");
var telemetryField = strictObject({
  catalogue: string2().min(1).max(200).regex(CATALOGUE_PATH, { error: "must be a relative JSON path inside the package, such as telemetry/catalogue.json" }).refine((value) => !value.split("/").some((segment) => segment === "." || segment === ".."), {
    error: "must not contain . or .. path segments"
  }).describe("Relative path inside the package to the plugin's brick telemetry catalogue."),
  sha256: string2().regex(SHA256_HEX, { error: "must be 64 lower-case hexadecimal digits" }).optional().describe("Optional SHA-256 hex digest of the catalogue file.")
}).describe("Optional telemetry catalogue declaration for plugin.<plugin>.<event>@<version> events.");
var errorItem = strictObject({
  surface: _enum(ERROR_SURFACES),
  meaning: string2().min(1).max(200).refine((value) => !/[\u0000-\u001f\u007f]/.test(value), { error: "must be one line of plain text" })
}).describe("One error code the plugin declares beyond the contract's table.");
var errorsField = record(string2(), errorItem).superRefine((codes, context) => {
  for (const name of Object.keys(codes)) {
    if (!ERROR_CODE.test(name) || name.length > 40) context.addIssue({ code: "custom", path: [name], message: "must be an upper-case code of at most 40 characters, such as SKILLS_INVALID" });
    else if (ERROR_CODES.includes(name)) context.addIssue({ code: "custom", path: [name], message: "is in the contract's error table already, so the plugin does not declare it" });
  }
}).describe("The plugin's own error codes, beyond the contract's table (\xA712). Absent: the plugin uses only the contract's.");
function jsonSchemaProblems(schema, what) {
  const inline = inlineOutputSchema(schema);
  return inline.check === void 0 ? [`${what} ${inline.problem}`] : [];
}
function inlineProblems(schema) {
  const inline = inlineOutputSchema(schema);
  return inline.check === void 0 ? [inline.problem ?? "must be a JSON Schema object"] : [];
}
function optionProblems(schema) {
  if (!plain5(schema)) return [{ path: [], message: "options must be a JSON Schema object" }];
  if (schema["type"] !== "object") return [{ path: ["type"], message: 'options must be a JSON Schema object, with "type": "object"' }];
  const properties = schema["properties"];
  if (!plain5(properties)) return [{ path: ["properties"], message: "must be a JSON Schema object with properties, including access" }];
  const problems = [];
  if (!Object.hasOwn(properties, "access")) problems.push({ path: ["properties", "access"], message: "the options schema must include access" });
  else if (!plain5(properties["access"]) && typeof properties["access"] !== "boolean") problems.push({ path: ["properties", "access"], message: "must be a JSON Schema object" });
  for (const key of ["access", "accounts", "allowUntestedHost"]) {
    const property = properties[key];
    if (property !== void 0 && !plain5(property) && typeof property !== "boolean") problems.push({ path: ["properties", key], message: "must be a JSON Schema object" });
  }
  if (problems.length > 0) return problems;
  try {
    fromJSONSchema(schema);
  } catch (error2) {
    const reason = error2 instanceof Error ? error2.message.replace(/\s+/g, " ").slice(0, 200) : "it cannot be read";
    problems.push({ path: [], message: `options must be a JSON Schema 2020-12 object: ${reason}` });
  }
  return problems;
}
var versionField = literal(MANIFEST_VERSION);
var optionsField = record(string2(), unknown()).describe("JSON Schema 2020-12 of the plugin's options. It must include access.");
var audiencesField = array(
  string2().regex(AUDIENCE_NAME, { error: "must be a lowercase service audience such as artifacts or models" })
).min(1).max(AUDIENCES_LIMIT, { error: `must declare at most ${AUDIENCES_LIMIT} audiences` }).superRefine((values, context) => {
  if (new Set(values).size !== values.length) context.addIssue({ code: "custom", path: [], message: "must not repeat an audience" });
}).describe("Service audiences this plugin requests short-lived resource tokens for via resourceToken(audience). Absent: it requests none.");
var normalizedMCPTool = (tool) => tool.replace(/[^A-Za-z0-9_-]/g, "_").toLowerCase();
var guestToolsField = array(string2().regex(METHOD_NAME, { error: "must be a tool name such as done" })).max(64).describe("Tools a plugin's helper adds on another machine, such as the guest's done tool. They are names for T0, not methods this plugin registers.");
var methodsField = record(methodName, methodItem).superRefine((methods, context) => {
  const wildcard2 = methods["mcp:*"];
  for (const field of ["description", "input", "intent"]) {
    if (wildcard2?.[field] === void 0) continue;
    context.addIssue({
      code: "custom",
      path: ["mcp:*", field],
      message: `mcp:* is a wildcard and has no one tool, so it cannot carry a ${field === "description" ? "description" : field === "input" ? "input schema" : "intent flag"}; put it on an mcp:<tool> row`
    });
  }
  const groups = /* @__PURE__ */ new Map();
  for (const name of Object.keys(methods)) {
    if (!name.startsWith("mcp:") || name === "mcp:*") continue;
    const tool = name.slice("mcp:".length);
    const effective = normalizedMCPTool(tool);
    const group = groups.get(effective);
    if (group === void 0) groups.set(effective, [name]);
    else group.push(name);
  }
  for (const [effective, names] of groups) {
    if (names.length < 2) continue;
    for (const name of names) {
      context.addIssue({
        code: "custom",
        path: [name],
        message: `collides with ${names.filter((other) => other !== name).join(", ")}: OpenCode's tool action is ${effective} (punctuation becomes _, and Windows matches case-insensitively)`
      });
    }
  }
}).describe("Every callable, including pass-through MCP tools.");
var sourcesField = array(source);
var actionsField = array(action);
var eventsField = events;
var toolListField = strictObject({
  stable: literal(true).optional().describe("The tool list never changes after the plugin starts."),
  changesOn: array(_enum(TOOL_LIST_EVENTS)).min(1).optional().describe("The closed list of events that change the tool list.")
}).superRefine((value, context) => {
  if (value.stable !== true && value.changesOn === void 0) {
    context.addIssue({ code: "custom", path: [], message: "must declare stable: true, or changesOn with at least one event" });
  }
  if (value.stable === true && value.changesOn !== void 0) {
    context.addIssue({ code: "custom", path: ["changesOn"], message: "a stable tool list names no event" });
  }
  if (value.changesOn !== void 0 && new Set(value.changesOn).size !== value.changesOn.length) {
    context.addIssue({ code: "custom", path: ["changesOn"], message: "must not repeat an event" });
  }
}).describe("Whether the plugin's tool list is stable, or the closed list of events that change it. Absent: a host may list again on any event.");
var fieldsOf = (pluginSchema) => ({
  version: { schema: versionField, required: true },
  plugin: { schema: pluginSchema, required: true },
  accounts: { schema: accountsInfo, required: false },
  audiences: { schema: audiencesField, required: false },
  egress: { schema: egress, required: false },
  options: { schema: optionsField, required: true },
  methods: { schema: methodsField, required: true },
  toolList: { schema: toolListField, required: false },
  guestTools: { schema: guestToolsField, required: false },
  sources: { schema: sourcesField, required: true },
  actions: { schema: actionsField, required: true },
  telemetry: { schema: telemetryField, required: false },
  events: { schema: eventsField, required: true },
  errors: { schema: errorsField, required: false }
});
var FIELDS = fieldsOf(plugin);
var top = looseObject({
  version: versionField,
  plugin,
  accounts: accountsInfo.optional(),
  audiences: audiencesField.optional(),
  egress: egress.optional(),
  options: optionsField,
  methods: methodsField,
  toolList: toolListField.optional(),
  guestTools: guestToolsField.optional(),
  sources: sourcesField,
  actions: actionsField,
  telemetry: telemetryField.optional(),
  events: eventsField,
  errors: errorsField.optional()
});
var asObject = (value) => plain5(value) ? value : void 0;
var objectRecord = (value) => asObject(value) ?? {};
var objectList = (value) => Array.isArray(value) ? value.filter(plain5) : [];
function crossProblems(value, parsed) {
  const problems = [];
  const issue2 = (path, message3) => problems.push(`capabilities${pathText2(path)}: ${message3}`);
  const plugin2 = asObject(parsed["plugin"]) ?? asObject(value["plugin"]);
  const name = typeof plugin2?.["name"] === "string" ? plugin2["name"] : void 0;
  const accounts = asObject(parsed["accounts"]) ?? asObject(value["accounts"]);
  const methods = objectRecord(parsed["methods"] ?? value["methods"]);
  if (!Object.hasOwn(methods, "status")) issue2(["methods", "status"], "every plugin declares status");
  if (accounts !== void 0 && !Object.hasOwn(methods, "probe")) issue2(["methods", "probe"], "a plugin with accounts declares probe");
  if (value["options"] !== void 0) for (const problem of optionProblems(value["options"])) issue2(["options", ...problem.path], problem.message);
  if (accounts !== void 0) {
    const options = asObject(value["options"]);
    const properties = options === void 0 ? void 0 : asObject(options["properties"]);
    if (properties === void 0) issue2(["options", "properties", "accounts"], "an account-taking plugin declares accounts in its options schema");
    else if (!Object.hasOwn(properties, "accounts")) issue2(["options", "properties", "accounts"], "an account-taking plugin declares accounts in its options schema");
    else {
      const accountSchema = asObject(properties["accounts"]);
      if (accountSchema === void 0 || !plain5(accountSchema["additionalProperties"])) {
        issue2(["options", "properties", "accounts", "additionalProperties"], "must define the profile schema every alias is checked against");
      }
    }
    const profile = asObject(accounts["profile"]);
    if (profile !== void 0 && profile["$ref"] !== PROFILE_REF) issue2(["accounts", "profile", "$ref"], `must be "${PROFILE_REF}"`);
  }
  let pinned = 0;
  for (const [methodNameValue, item2] of Object.entries(methods)) {
    const record22 = objectRecord(item2);
    if (record22["pinned"] === true) pinned++;
    if (record22["input"] !== void 0) for (const problem of jsonSchemaProblems(record22["input"], "input")) issue2(["methods", methodNameValue, "input"], problem.replace(/^input: /, ""));
    const commits = record22["commits"];
    if (typeof commits === "string") {
      const target = methods[commits];
      if (target === void 0) issue2(["methods", methodNameValue, "commits"], `"${commits}" is not a declared method`);
      else if (objectRecord(target)["plans"] !== true) issue2(["methods", methodNameValue, "commits"], `"${commits}" does not declare plans: true`);
      if (commits === methodNameValue) issue2(["methods", methodNameValue, "commits"], "a method cannot commit itself");
    }
    const named = methodNameValue.startsWith("mcp:") ? methodNameValue.slice(4) : methodNameValue;
    if (named !== "*") {
      if (/^(?:delete|remove)_/.test(named) && record22["class"] !== "delete") issue2(["methods", methodNameValue, "class"], "a delete_* or remove_* method must be class delete");
      if (/^(?:send|post)_/.test(named) && record22["class"] !== "send") issue2(["methods", methodNameValue, "class"], "a send_* or post_* method must be class send");
      if (/^share_/.test(named)) {
        const allowed = isSharePreview(methodNameValue) ? record22["class"] === "read" || record22["class"] === "share" : record22["class"] === "share";
        if (!allowed) {
          issue2(["methods", methodNameValue, "class"], isSharePreview(methodNameValue) ? "a share_* preview method must be class read or class share" : "a share_* method must be class share");
        }
      }
    }
  }
  if (pinned > 1) issue2(["methods"], "at most one method may be pinned");
  const guestTools = Array.isArray(parsed["guestTools"]) ? parsed["guestTools"] : [];
  const seenGuestTools = /* @__PURE__ */ new Set();
  for (const [index, tool] of guestTools.entries()) {
    if (typeof tool !== "string") continue;
    if (seenGuestTools.has(tool)) issue2(["guestTools", index], `"${tool}" is declared twice`);
    seenGuestTools.add(tool);
    if (Object.hasOwn(methods, tool)) issue2(["guestTools", index], `"${tool}" is also a declared method; a guest tool is not a host method`);
  }
  const sourceIds = /* @__PURE__ */ new Set();
  const serviceLabels = /* @__PURE__ */ new Map();
  for (const [index, item2] of objectList(value["sources"]).entries()) {
    const id = item2["id"];
    if (typeof id === "string") {
      if (name !== void 0 && id.split(".")[0] !== name) issue2(["sources", index, "id"], `must begin with the plugin's name "${name}"`);
      if (sourceIds.has(id)) issue2(["sources", index, "id"], `"${id}" is declared twice`);
      sourceIds.add(id);
    }
    const method = item2["method"];
    if (typeof method === "string" && methods[method] === void 0) issue2(["sources", index, "method"], `"${method}" is not a declared method`);
    const kind = item2["kind"];
    if (kind === "events") {
      const reads = item2["reads"];
      if (typeof reads === "string" && name !== void 0 && !isEventKindIn(reads, name)) issue2(["sources", index, "reads"], `must be one of ${EVENT_KINDS.join(", ")}, or x-${name}/<kind>`);
    } else if (kind === "snapshot") {
      const output = item2["output"];
      if (typeof output === "string") {
        if (!isOutputName(output) && !isExtensionOutput(output)) issue2(["sources", index, "output"], `"${output}" is not a registered output and not an x-<namespace>/<name>`);
        else if (isExtensionOutput(output) && name !== void 0 && !output.startsWith(`x-${name}/`)) issue2(["sources", index, "output"], `an extension output must be in the plugin's namespace, x-${name}/<name>`);
      }
      for (const [param, spec] of Object.entries(objectRecord(item2["params"]))) {
        for (const problem of paramSchemaProblems(spec, "param")) issue2(["sources", index, "params", param], problem.replace(/^param: /, ""));
      }
    }
    const service2 = asObject(item2["service"]);
    if (service2 !== void 0 && typeof service2["id"] === "string" && typeof service2["label"] === "string") {
      const seen = serviceLabels.get(service2["id"]);
      if (seen !== void 0 && seen !== service2["label"]) issue2(["sources", index, "service", "label"], `is "${service2["label"]}", and ${service2["id"]} says "${seen}" everywhere else`);
      else serviceLabels.set(service2["id"], service2["label"]);
    }
    const scope2 = asObject(item2["scope"]);
    const suggest = scope2 === void 0 ? void 0 : asObject(scope2["suggest"]);
    const suggested = suggest?.["method"];
    if (typeof suggested === "string" && methods[suggested] === void 0) issue2(["sources", index, "scope", "suggest", "method"], `"${suggested}" is not a declared method`);
    for (const [detailIndex, entry] of objectList(item2["details"]).entries()) {
      const detailMethod = entry["method"];
      if (typeof detailMethod === "string" && methods[detailMethod] === void 0) issue2(["sources", index, "details", detailIndex, "method"], `"${detailMethod}" is not a declared method`);
    }
  }
  const actionIds = /* @__PURE__ */ new Set();
  for (const [index, item2] of objectList(value["actions"]).entries()) {
    const id = item2["id"];
    if (typeof id === "string") {
      if (name !== void 0 && id.split(".")[0] !== name) issue2(["actions", index, "id"], `must begin with the plugin's name "${name}"`);
      if (actionIds.has(id)) issue2(["actions", index, "id"], `"${id}" is declared twice`);
      actionIds.add(id);
    }
    const preview = item2["preview"];
    const commit2 = item2["commit"];
    if (typeof preview === "string" && preview === commit2) issue2(["actions", index, "commit"], "the commit must be a different method from the preview");
    if (typeof preview === "string" && methods[preview] === void 0) issue2(["actions", index, "preview"], `"${preview}" is not a declared method`);
    if (typeof commit2 === "string" && methods[commit2] === void 0) issue2(["actions", index, "commit"], `"${commit2}" is not a declared method`);
    if (item2["input"] !== void 0) for (const problem of jsonSchemaProblems(item2["input"], "input")) issue2(["actions", index, "input"], problem.replace(/^input: /, ""));
    if (item2["output"] !== void 0) for (const problem of jsonSchemaProblems(item2["output"], "output")) issue2(["actions", index, "output"], problem.replace(/^output: /, ""));
    const appliesTo = asObject(item2["appliesTo"]);
    if (appliesTo !== void 0) {
      const declared = objectList(value["sources"]).flatMap((source2) => typeof source2["id"] === "string" ? [source2["id"]] : []);
      const prefixes = appliesTo["sources"];
      if (Array.isArray(prefixes)) {
        for (const [sourceIndex, prefix] of prefixes.entries()) {
          if (typeof prefix !== "string") continue;
          if (!declared.some((source2) => source2 === prefix || source2.startsWith(`${prefix}.`))) {
            issue2(["actions", index, "appliesTo", "sources", sourceIndex], `"${prefix}" is not a declared source or a prefix of one`);
          }
        }
      }
    }
  }
  return problems;
}
function pathText2(path) {
  return path.map((part) => typeof part === "number" ? `[${part}]` : `.${String(part)}`).join("");
}
function problemsOf2(error2) {
  const problems = [];
  for (const issue2 of error2.issues) {
    if (issue2.code === "unrecognized_keys") {
      for (const key of issue2.keys) problems.push(`capabilities${pathText2([...issue2.path, key])}: is not a key the manifest defines; app-only hints use x-<app>`);
      continue;
    }
    problems.push(`capabilities${pathText2(issue2.path)}: ${issue2.message}`);
  }
  return problems;
}
function checkManifest(value, options = {}) {
  if (!plain5(value)) return { ok: false, problems: ["capabilities: must be an object"] };
  const fields = options.allowHistoricalTested === true ? fieldsOf(pluginHistorical) : FIELDS;
  const problems = [];
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(fields, key) && !EXTENSION_KEY.test(key)) {
      problems.push(`capabilities.${key}: is not a key the manifest defines; app-only hints use x-<app>`);
    }
  }
  const parsed = {};
  for (const key of Object.keys(value)) if (EXTENSION_KEY.test(key)) parsed[key] = value[key];
  for (const [key, field] of Object.entries(fields)) {
    const raw = value[key];
    if (raw === void 0) {
      if (field.required) problems.push(`capabilities.${key}: Required`);
      continue;
    }
    const result = field.schema.safeParse(raw);
    if (result.success) parsed[key] = result.data;
    else problems.push(...problemsOf2(result.error).map((problem) => `capabilities.${key}${problem.slice("capabilities".length)}`));
  }
  problems.push(...crossProblems(value, parsed));
  return problems.length === 0 ? { ok: true, value: parsed } : { ok: false, problems };
}
function findSource(manifest2, id) {
  return manifest2.sources.find((source2) => source2.id === id);
}
function maxBytesOf(source2) {
  return source2.maxBytes ?? MAX_BYTES_DEFAULT;
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/chunks/chunk-CSFD2ARU.js
var ACCESS_LEVELS = ["all", "ask-changes", "read-only"];
var DEFAULT_ACCESS = "all";
function accessLevel(options = {}) {
  const value = options["access"];
  if (value === void 0) return { ok: true, value: DEFAULT_ACCESS };
  if (typeof value === "string" && ACCESS_LEVELS.includes(value)) return { ok: true, value };
  return { ok: false, problems: [`options.access: must be one of ${ACCESS_LEVELS.join(", ")}`] };
}
function isMcpMethod(method) {
  return method.startsWith("mcp:");
}
function methodAction(name, method) {
  return `${name}.${method}`;
}
function normalizeToolName(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}
function toolAction(server, tool) {
  const namespace = server.replaceAll(".", "_");
  return tool === "*" ? `${namespace}_*` : `${namespace}_${normalizeToolName(tool)}`;
}
function effectFor(method, level) {
  if (method.effect === "deny") return "deny";
  const base = method.class === "read" ? "allow" : level === "all" ? "allow" : level === "ask-changes" ? "ask" : "deny";
  return method.effect === "ask" && base === "allow" ? "ask" : base;
}
function serverOf(name, alias, aliases) {
  if (!isAlias(alias)) return { ok: false, problems: [`"${alias}" is not an account alias: lowercase letters and digits, starting with a letter`] };
  if (!aliases.includes(alias)) return { ok: false, problems: [`the account alias "${alias}" is not one this plugin declares`] };
  return { ok: true, value: alias === DEFAULT_ALIAS ? name : `${name}-${alias}` };
}
function aliasesFrom(options = {}) {
  const raw = options["accounts"];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return [DEFAULT_ALIAS];
  const aliases = Object.keys(raw).filter(isAlias);
  return aliases.length === 0 ? [DEFAULT_ALIAS] : aliases;
}
function rulesFor(manifest2, level, aliases = [DEFAULT_ALIAS]) {
  const name = manifest2.plugin.name;
  const declared = aliases.length === 0 ? [DEFAULT_ALIAS] : aliases;
  const methods = Object.entries(manifest2.methods);
  const ordered = [...methods].sort(([left], [right]) => Number(!left.endsWith(":*")) - Number(!right.endsWith(":*")));
  const rules = [];
  const push = (rule) => {
    const existing = rules.findIndex((held) => held.action === rule.action && held.resource === rule.resource);
    if (existing !== -1) rules.splice(existing, 1);
    rules.push(rule);
  };
  for (const [method, item2] of ordered) {
    const effect = effectFor(item2, level);
    if (isMcpMethod(method)) {
      const tool = method.slice("mcp:".length);
      for (const alias of declared) {
        const server = serverOf(name, alias, declared);
        if (!server.ok) throw new Error(`access: ${server.problems.join("; ")}`);
        push({ action: toolAction(server.value, tool), resource: "*", effect });
      }
      continue;
    }
    push({ action: methodAction(name, method), resource: "*", effect });
  }
  return rules;
}
function evaluate(rules, action2, resource = "*") {
  return rules.findLast((rule) => wildcard(rule.action, action2) && wildcard(rule.resource, resource))?.effect ?? "ask";
}
function matches(pattern, value) {
  return wildcard(pattern, value);
}
var wildcard = (pattern, value) => new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`).test(value);
function sameRule(held, rule) {
  return held.action === rule.action && held.resource === rule.resource && held.effect === rule.effect;
}
function withRules(permissions, additions) {
  const missing = additions.filter((addition) => !permissions.some((held) => sameRule(held, addition)));
  if (missing.length === 0) return [...permissions];
  const base = permissions.findIndex((rule) => rule.action === "*" && rule.resource === "*" && rule.effect === "allow");
  const at = base + 1;
  return [...permissions.slice(0, at), ...missing, ...permissions.slice(at)];
}
var rank = (effect) => effect === "allow" ? 2 : effect === "ask" ? 1 : 0;
var concrete = (action2) => action2.replaceAll("*", "x").replaceAll("?", "x");
function overridden(agent, rule) {
  const index = agent.permissions.findIndex((held) => sameRule(held, rule));
  const action2 = concrete(rule.action);
  if (rank(evaluate(agent.permissions, action2, rule.resource)) > rank(rule.effect)) return true;
  const own2 = index === -1 ? agent.permissions : agent.permissions.slice(index + 1);
  for (const later of own2) {
    if (rank(later.effect) <= rank(rule.effect)) continue;
    if (later.resource === "*") continue;
    if (matches(later.action, action2) || matches(rule.action, concrete(later.action))) return true;
  }
  return false;
}
function unguardedAgents(agents, rules) {
  return agents.filter((agent) => rules.some((rule) => overridden(agent, rule))).map((agent) => agent.id).sort();
}
function aliasesOf(manifest2, options) {
  if (manifest2.accounts === void 0) return { ok: true, value: ["default"] };
  const plan = accountsOf(manifest2, options);
  if (!plan.ok) return plan;
  const aliases = plan.value.accounts.map((account) => account.alias);
  return { ok: true, value: aliases.length === 0 ? aliasesFrom(options) : aliases };
}
async function applyAccess(context, request) {
  const options = request.options ?? {};
  const level = accessLevel(options);
  const aliases = aliasesOf(request.manifest, options);
  const problems = [];
  if (!level.ok) problems.push(...level.problems.map((problem) => `OPTIONS_INVALID: ${problem}. Next step: set access to all, ask-changes or read-only.`));
  if (!aliases.ok) problems.push(...aliases.problems.map((problem) => `OPTIONS_INVALID: ${problem}. Next step: fix the accounts option.`));
  if (!level.ok || !aliases.ok) {
    return { level: "all", aliases: ["default"], rules: [], problems, dispose: async () => {
    } };
  }
  const rules = rulesFor(request.manifest, level.value, aliases.value);
  let registration;
  try {
    registration = await context.agent.transform((editor) => {
      for (const agent of editor.list()) {
        const updated = withRules(agent.permissions, rules);
        if (updated.length !== agent.permissions.length) editor.update(agent.id, (target) => void (target.permissions = updated));
      }
    });
  } catch (error2) {
    problems.push(`UNAVAILABLE: the access rules could not be added to the agents: ${error2 instanceof Error ? error2.message : String(error2)}. Next step: check the agent configuration and reload the plugin.`);
  }
  return {
    level: level.value,
    aliases: aliases.value,
    rules,
    problems,
    async dispose() {
      await registration?.dispose().catch(() => void 0);
    }
  };
}

// node_modules/@we-the-rebel-alliance/plugin-contract/dist/register.js
import { randomUUID as randomUUID3 } from "node:crypto";
import { randomBytes as randomBytes2, randomUUID as randomUUID4 } from "node:crypto";
import { randomUUID as randomUUID22 } from "node:crypto";
var RegisterError = class extends Error {
  refusal;
  constructor(refusal2) {
    super(refusal2.message);
    this.name = "RegisterError";
    this.refusal = refusal2;
  }
};
function carried(code, details) {
  if (code !== "SCOPE_MISSING") return {};
  const account = typeof details.account === "string" && details.account !== "" ? details.account : void 0;
  const shortfall = shortfallOf(details.shortfall);
  return { ...account === void 0 ? {} : { account }, ...shortfall === void 0 ? {} : { shortfall } };
}
var DECLINED_NEXT_STEP = "The person declined this change, or cannot be asked in this run. Do not ask again, do not try another tool for the same change, and do not look for another way. Tell the person it was not done.";
function refusal(code, what, next, details = {}) {
  const clean2 = what.replace(/[.\s]+$/, "");
  return { code, what: clean2, next, message: `${code}: ${clean2}. Next step: ${next}`, ...carried(code, details) };
}
function declined(what) {
  return refusal("PERMISSION_DENIED", what, DECLINED_NEXT_STEP);
}
function refuse(code, what, next, details = {}) {
  throw new RegisterError(refusal(code, what, next, details));
}
var plain6 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function refusalOf(error2) {
  if (error2 instanceof RegisterError) return error2.refusal;
  if (!plain6(error2) && !(error2 instanceof Error)) return void 0;
  const record10 = error2;
  const data = plain6(record10["data"]) ? record10["data"] : {};
  const message3 = typeof record10["message"] === "string" ? record10["message"] : String(error2);
  const raw = [record10["code"], data["code"], /^([A-Z][A-Z0-9_]*):/.exec(message3)?.[1]].find((code2) => typeof code2 === "string");
  if (raw === void 0) return void 0;
  const code = errorCodeOf(raw);
  if (code === void 0) return void 0;
  const next = typeof record10["next"] === "string" ? record10["next"] : typeof data["next"] === "string" ? data["next"] : void 0;
  const fromMessage = /^[A-Z][A-Z0-9_]*:\s*([^]*?)(?:\.\s*Next step:\s*([^]*))?$/.exec(message3.split(/\r?\n/, 1)[0] ?? "");
  const what = typeof record10["what"] === "string" ? record10["what"] : fromMessage?.[1] ?? message3.replace(/^[A-Z][A-Z0-9_]*:\s*/, "");
  const step = next ?? fromMessage?.[2];
  if (step === void 0 || step.trim() === "") return void 0;
  const account = typeof data["account"] === "string" ? data["account"] : typeof record10["account"] === "string" ? record10["account"] : void 0;
  const shortfall = shortfallOf(data["shortfall"] ?? record10["shortfall"]);
  return refusal(code, redactReason(what), redactReason(step), { ...account === void 0 ? {} : { account }, ...shortfall === void 0 ? {} : { shortfall } });
}
function permissionRefusal(error2, what) {
  const own2 = refusalOf(error2);
  if (own2) return own2;
  const message3 = (error2 instanceof Error ? error2.message.split(/\r?\n/, 1)[0] : String(error2)) ?? String(error2);
  return declined(`${what} was refused: ${redactReason(message3)}`);
}
var inputProblems = /* @__PURE__ */ new WeakMap();
function attachInputProblem(target, problem) {
  inputProblems.set(target, problem);
  return target;
}
function inputProblemOf(target) {
  return inputProblems.get(target);
}
var FRICTION_NUDGE = "If the schema or docs are unclear, you may call report_friction.";
function withFrictionNudge(target) {
  if (target.code !== "INPUT_INVALID") return target;
  if (target.next.includes("report_friction")) return target;
  const trimmedNext = target.next.trimEnd();
  const separator = trimmedNext === "" ? "" : /[.!?]$/.test(trimmedNext) ? " " : ". ";
  const next = `${trimmedNext}${separator}${FRICTION_NUDGE}`;
  const updated = refusal(
    target.code,
    target.what,
    next,
    target.account === void 0 && target.shortfall === void 0 ? {} : { account: target.account, shortfall: target.shortfall }
  );
  const problem = inputProblems.get(target);
  if (problem !== void 0) inputProblems.set(updated, problem);
  return updated;
}
function reasonOf2(error2) {
  return redactReason(error2 instanceof Error ? error2.message : String(error2));
}
async function rejectPendingAsk(context, call) {
  const list2 = context.permission.list;
  const reply = context.permission.reply;
  if (list2 === void 0 || reply === void 0) return;
  try {
    const pending = await list2({ sessionID: call.sessionID });
    const ask = pending.find((request) => request.source?.id === call.id);
    if (ask !== void 0) await reply({ sessionID: call.sessionID, requestID: ask.id, decision: "reject", message: "The call was cancelled." });
  } catch {
  }
}
function resourcesFor(entry, account) {
  const operations = entry.item.operations ?? [];
  return operations.length === 0 ? [`${account}:*`] : operations.map((operation) => `${account}:${operation}`);
}
function callEffect(name, entry, account, rules) {
  const action2 = methodAction(name, entry.name);
  let effect = evaluate(rules, action2, "*");
  for (const resource of resourcesFor(entry, account)) {
    const found = evaluate(rules, action2, resource);
    if (found === "deny") return "deny";
    if (found === "ask") effect = "ask";
  }
  return effect;
}
async function gate(context, name, entry, call, account, options) {
  const cancelled = () => new RegisterError(refusal("UNAVAILABLE", "the call was cancelled while its permission ask was pending", "Retry the call."));
  const signal = call.signal;
  if (signal?.aborted) throw cancelled();
  const pending = context.permission.assert({
    sessionID: call.sessionID,
    ...call.agent === void 0 ? {} : { agent: call.agent },
    action: methodAction(name, entry.name),
    resources: resourcesFor(entry, account),
    // Save only this method's own action for this account. Never `*`, which would be a project-wide allow.
    ...options.save ? { save: [`${account}:*`] } : {},
    ...options.source === void 0 ? {} : { source: options.source }
  });
  pending.catch(() => void 0);
  if (signal === void 0) {
    await pending;
    return;
  }
  let onAbort;
  try {
    await Promise.race([
      pending,
      new Promise((_, reject) => {
        onAbort = () => reject(cancelled());
        signal.addEventListener("abort", onAbort, { once: true });
      })
    ]);
  } catch (error2) {
    if (signal.aborted) await rejectPendingAsk(context, call);
    throw error2;
  } finally {
    if (onAbort !== void 0) signal.removeEventListener("abort", onAbort);
  }
}
var PLAN_TTL_MS = 15 * 6e4;
var PLAN_ID_BYTES = 16;
var PLAN_MAX_BYTES = MAX_BYTES_DEFAULT;
function mintPlanId() {
  return randomBytes2(PLAN_ID_BYTES).toString("base64url");
}
function planStore(options = {}) {
  const now = options.now ?? Date.now;
  const ttl = options.ttlMs ?? PLAN_TTL_MS;
  const mint = options.mint ?? mintPlanId;
  const plans = /* @__PURE__ */ new Map();
  const prune = () => {
    const at = now();
    for (const [id, plan] of plans) if (plan.expires <= at) plans.delete(id);
  };
  const same = (plan, reservation) => plan.reserved === reservation.token && (!plan.used || plan.completed !== void 0);
  return {
    record(answer, account, method) {
      prune();
      let stored;
      let text8;
      try {
        stored = structuredClone(answer);
        text8 = JSON.stringify(stored);
      } catch {
        return { ok: false, code: "PLAN_INVALID", problems: ["the plan holds a value a copy cannot carry; a plan answer is plain JSON"] };
      }
      if (text8 === void 0) return { ok: false, code: "PLAN_INVALID", problems: ["the plan is not JSON; a plan answer is a JSON object"] };
      const bytes = Buffer.byteLength(text8);
      if (bytes > PLAN_MAX_BYTES) {
        return { ok: false, code: "PLAN_INVALID", problems: [`the plan is ${bytes} bytes of JSON, over the ${PLAN_MAX_BYTES}-byte limit`] };
      }
      let planId = mint();
      while (plans.has(planId)) planId = mint();
      plans.set(planId, { account, method, answer: stored, expires: now() + ttl, reserved: void 0, used: false });
      return { ok: true, planId };
    },
    reserve(planId, method) {
      prune();
      const plan = plans.get(planId);
      if (plan === void 0) return { ok: false, code: "PLAN_INVALID", problems: [`there is no plan '${planId}'; plan again and commit with the planId it answers`] };
      if (plan.reserved !== void 0 || plan.used && plan.completed === void 0) {
        return { ok: false, code: "PLAN_USED", problems: [`the plan '${planId}' is already reserved or used; plan again to make a new one`] };
      }
      if (plan.method !== method) return { ok: false, code: "PLAN_INVALID", problems: [`the plan '${planId}' commits ${plan.method}, not ${method}`] };
      const reservation = {
        planId,
        method,
        account: plan.account,
        answer: plan.answer,
        token: randomUUID4(),
        ...plan.used && plan.completed !== void 0 ? { replayedResult: structuredClone(plan.completed.result) } : {}
      };
      plan.reserved = reservation.token;
      return { ok: true, reservation };
    },
    release(reservation) {
      const plan = plans.get(reservation.planId);
      if (plan !== void 0 && same(plan, reservation)) plan.reserved = void 0;
    },
    consume(reservation) {
      const plan = plans.get(reservation.planId);
      if (plan === void 0) {
        prune();
        return { ok: false, code: "PLAN_INVALID", problems: [`there is no plan '${reservation.planId}'; plan again and commit with the new planId`] };
      }
      if (plan.expires <= now()) {
        plans.delete(reservation.planId);
        return { ok: false, code: "PLAN_INVALID", problems: [`the plan '${reservation.planId}' expired before its handler started; plan again`] };
      }
      prune();
      if (plan.reserved !== reservation.token) return { ok: false, code: "PLAN_USED", problems: [`the plan '${reservation.planId}' is no longer reserved by this call; plan again`] };
      if (plan.used && plan.completed === void 0) return { ok: false, code: "PLAN_USED", problems: [`the plan '${reservation.planId}' was already used; plan again`] };
      plan.used = true;
      plan.reserved = void 0;
      return {
        ok: true,
        account: plan.account,
        answer: plan.answer,
        ...plan.completed !== void 0 ? { replayedResult: structuredClone(plan.completed.result) } : {}
      };
    },
    complete(reservation, result) {
      const plan = plans.get(reservation.planId);
      if (plan !== void 0 && plan.used && plan.completed === void 0) {
        plan.completed = { result: structuredClone(result) };
      }
    },
    get size() {
      prune();
      return plans.size;
    }
  };
}
var PLAN_OUTPUT = {
  type: "object",
  properties: {
    planId: { type: "string", minLength: 1 },
    method: { type: "string", minLength: 1 },
    output: {},
    reaches: {
      type: "array",
      maxItems: 20,
      items: {
        type: "object",
        properties: { id: { type: "string", minLength: 1, maxLength: 320 }, label: { type: "string", maxLength: 200 } },
        required: ["id"],
        additionalProperties: false
      }
    },
    changes: { type: "array", maxItems: 20, items: { type: "string", minLength: 1, maxLength: 500 } },
    cost: {},
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["planId", "method"],
  additionalProperties: false
};
var COMMIT_INPUT = {
  type: "object",
  properties: { planId: { type: "string", minLength: 1 } },
  required: ["planId"],
  additionalProperties: false
};
var reach = strictObject({ id: string2().min(1).max(320), label: string2().max(200).optional() });
var planAnswer = looseObject({
  method: string2().min(1),
  output: unknown().optional(),
  reaches: array(reach).max(20).optional(),
  changes: array(string2().min(1).max(500)).max(20).optional(),
  cost: unknown().optional(),
  trust: literal("untrusted").optional()
});
var commit = strictObject({ planId: string2().min(1) });
var plain22 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function codecOf(schema) {
  try {
    return { ok: true, codec: fromJSONSchema(schema) };
  } catch (error2) {
    return { ok: false, problem: error2 instanceof Error ? error2.message : String(error2) };
  }
}
function inputSchemaProblems(schema) {
  if (!plain22(schema)) return ["the input schema must be an object"];
  if (schema["type"] !== "object") return ['the input schema must have type: "object"'];
  const codec2 = codecOf(schema);
  return codec2.ok ? [] : [`the input schema is not a JSON Schema this package can check: ${codec2.problem}`];
}
function outputSchemaProblems(schema) {
  if (!plain22(schema)) return ["the output schema must be an object"];
  const codec2 = codecOf(schema);
  return codec2.ok ? [] : [`the output schema is not a JSON Schema this package can check: ${codec2.problem}`];
}
function validate2(schema, value) {
  const codec2 = codecOf(schema);
  if (!codec2.ok) return { ok: false, problems: [`the schema is not a JSON Schema this package can check: ${codec2.problem}`] };
  const result = codec2.codec.safeParse(value);
  return result.success ? { ok: true, value: result.data } : { ok: false, problems: problemsOf(result.error) };
}
var KNOWN_PROBLEM_CODES = /* @__PURE__ */ new Set([
  "invalid_type",
  "too_big",
  "too_small",
  "invalid_format",
  "not_multiple_of",
  "unrecognized_keys",
  "invalid_union",
  "invalid_key",
  "invalid_element",
  "invalid_value",
  "custom"
]);
var UNKNOWN_KEYS_LIMIT = 20;
var UNKNOWN_KEY_MAX_CHARS = 128;
function sanitizeUnknownKey(raw) {
  if (secretKinds(raw).length > 0) return "redacted";
  const clean2 = raw.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  if (clean2 === "") return "redacted";
  return clean2.length > UNKNOWN_KEY_MAX_CHARS ? clean2.slice(0, UNKNOWN_KEY_MAX_CHARS) : clean2;
}
function escapePathSegment(segment) {
  return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}
function resolvePointer(root, pointer) {
  if (!pointer.startsWith("#/")) return void 0;
  let current = root;
  for (const part of pointer.slice(2).split("/")) {
    if (!plain22(current)) return void 0;
    const decoded = part.replaceAll("~1", "/").replaceAll("~0", "~");
    if (!Object.hasOwn(current, decoded)) return void 0;
    current = current[decoded];
  }
  return plain22(current) ? current : void 0;
}
function expandSchemas(root, schemas, seen = /* @__PURE__ */ new Set()) {
  const out = [];
  for (const schema of schemas) {
    if (seen.has(schema)) continue;
    seen.add(schema);
    if (typeof schema["$ref"] === "string") {
      const target = resolvePointer(root, schema["$ref"]);
      if (target !== void 0) out.push(...expandSchemas(root, [target], seen));
    }
    let hasComposite = false;
    for (const key of ["allOf", "anyOf", "oneOf"]) {
      const branches = schema[key];
      if (!Array.isArray(branches)) continue;
      hasComposite = true;
      const subSchemas = branches.filter(plain22);
      out.push(...expandSchemas(root, subSchemas, seen));
    }
    if (!hasComposite || plain22(schema["properties"]) || plain22(schema["items"]) || Array.isArray(schema["prefixItems"])) {
      out.push(schema);
    }
  }
  return out;
}
function stepDeclaredProperty(root, current, key) {
  const next = [];
  for (const schema of expandSchemas(root, current)) {
    const props = schema["properties"];
    if (plain22(props) && Object.hasOwn(props, key)) {
      const child = props[key];
      if (plain22(child)) next.push(child);
    }
  }
  return next;
}
function stepArrayIndex(root, current, index) {
  let matched = false;
  const next = [];
  for (const schema of expandSchemas(root, current)) {
    const isArray = schema["type"] === "array" || Array.isArray(schema["type"]) && schema["type"].includes("array") || plain22(schema["items"]) || Array.isArray(schema["prefixItems"]);
    if (!isArray) continue;
    matched = true;
    const prefix = schema["prefixItems"];
    if (Array.isArray(prefix) && index >= 0 && index < prefix.length && plain22(prefix[index])) {
      next.push(prefix[index]);
    } else if (plain22(schema["items"])) {
      next.push(schema["items"]);
    }
  }
  return { matched, next };
}
function extractInputProblem(schema, issues) {
  const unknownSet = /* @__PURE__ */ new Set();
  const addUnknown = (raw) => {
    if (unknownSet.size >= UNKNOWN_KEYS_LIMIT) return;
    unknownSet.add(sanitizeUnknownKey(raw));
  };
  let firstPath = "/";
  for (let i = 0; i < issues.length; i += 1) {
    const issue2 = issues[i];
    const safeSegments = [];
    let current = [schema];
    let stopped = false;
    for (const segment of issue2.path) {
      if (typeof segment === "number") {
        const stepped = stepArrayIndex(schema, current, segment);
        if (!stepped.matched) {
          stopped = true;
          break;
        }
        safeSegments.push(String(segment));
        current = stepped.next;
        continue;
      }
      if (typeof segment === "string") {
        const next = stepDeclaredProperty(schema, current, segment);
        if (next.length === 0) {
          addUnknown(segment);
          stopped = true;
          break;
        }
        safeSegments.push(escapePathSegment(segment));
        current = next;
        continue;
      }
      stopped = true;
      break;
    }
    if (!stopped && issue2.code === "unrecognized_keys" && "keys" in issue2 && Array.isArray(issue2.keys)) {
      for (const key of issue2.keys) {
        if (typeof key === "string") addUnknown(key);
      }
    }
    if (i === 0) {
      firstPath = safeSegments.length === 0 ? "/" : `/${safeSegments.join("/")}`;
    }
  }
  const rawCode = issues[0]?.code ?? "invalid_value";
  const code = KNOWN_PROBLEM_CODES.has(rawCode) ? rawCode : "invalid_value";
  const unknownKeys = unknownSet.size > 0 ? [...unknownSet] : void 0;
  return {
    code,
    path: firstPath,
    count: Math.max(1, issues.length),
    ...unknownKeys === void 0 ? {} : { unknownKeys }
  };
}
function validateWithDetails(schema, value) {
  const codec2 = codecOf(schema);
  if (!codec2.ok) {
    return {
      ok: false,
      problems: [`the schema is not a JSON Schema this package can check: ${codec2.problem}`],
      problem: { code: "custom", path: "/", count: 1 }
    };
  }
  const result = codec2.codec.safeParse(value);
  if (result.success) return { ok: true, value: result.data };
  return {
    ok: false,
    problems: problemsOf(result.error),
    problem: extractInputProblem(schema, result.error.issues)
  };
}
function validatePlanAnswer(value) {
  if (plain22(value) && Object.hasOwn(value, "planId")) {
    return { ok: false, problems: ["a plan handler must not answer a planId; the register mints it and adds it to the plan"] };
  }
  const result = planAnswer.safeParse(value);
  return result.success ? { ok: true, value: result.data } : { ok: false, problems: problemsOf(result.error) };
}
function validateCommitInput(value) {
  const result = commit.safeParse(value);
  return result.success ? { ok: true, value: result.data } : { ok: false, problems: problemsOf(result.error), problem: extractInputProblem(COMMIT_INPUT, result.error.issues) };
}
function toolInputSchema(item2, handlerInput) {
  if (item2.commits !== void 0) return COMMIT_INPUT;
  const base = handlerInput;
  const properties = plain22(base["properties"]) ? { ...base["properties"] } : {};
  const required2 = Array.isArray(base["required"]) ? [...base["required"]] : [];
  const declaresAccount = Object.hasOwn(properties, "account") || required2.includes("account");
  if (item2.accounts === "optional") {
    if (declaresAccount) throw new Error("register: a method with accounts: optional gets account from the register; remove it from the handler's input schema");
    properties["account"] = { type: "string", description: "The account alias, such as work; omit it when the plugin has one account." };
  } else if (declaresAccount) {
    throw new Error("register: a method with accounts: none cannot take an account; remove account from the handler's input schema");
  }
  const declaresIntent = Object.hasOwn(properties, "intent") || required2.includes("intent");
  if (item2.intent === true) {
    if (declaresIntent) throw new Error("register: a method with intent: true gets intent from the register; remove it from the handler's input schema");
    properties["intent"] = { type: "string", minLength: 1, maxLength: 200, description: "Short statement of the goal for this escape-hatch call." };
  }
  return { ...base, type: "object", properties, ...required2.length === 0 ? {} : { required: required2 } };
}
function methodEntries(manifest2, handlers) {
  const entries = [];
  for (const [name, item2] of Object.entries(manifest2.methods)) {
    if (name.startsWith("mcp:")) {
      if (Object.hasOwn(handlers, name)) {
        refuse("OPTIONS_INVALID", `${manifest2.plugin.name} declares ${name} as a pass-through MCP method but gives it a handler`, "Leave pass-through MCP tools to the MCP server; register only the plugin's own methods.");
      }
      continue;
    }
    const handler = handlers[name];
    if (handler === void 0) {
      refuse("UNAVAILABLE", `${manifest2.plugin.name}.${name} is declared but has no handler`, `Add the ${name} handler to register's handler table, or remove ${name} from the manifest's methods.`);
    }
    const commit2 = item2.plans === true ? Object.entries(manifest2.methods).filter(([, held]) => held.commits === name).map(([held]) => held) : [];
    if (item2.plans === true && commit2.length !== 1) {
      refuse("OPTIONS_INVALID", `${manifest2.plugin.name}.${name} is a plan but ${commit2.length === 0 ? "no method commits it" : "more than one method commits it"}`, "Declare exactly one method with commits naming this plan.");
    }
    entries.push({ name, item: item2, handler, ...shapes(manifest2.plugin.name, name, item2, handler), ...commit2.length === 1 ? { commit: commit2[0] } : {} });
  }
  for (const name of Object.keys(handlers)) {
    if (!Object.hasOwn(manifest2.methods, name)) {
      refuse("UNAVAILABLE", `${manifest2.plugin.name} has a handler for ${name}, which the manifest does not declare`, `Declare ${name} in the manifest's methods, or remove its handler.`);
    }
  }
  return entries;
}
function shapes(name, method, item2, handler) {
  const inputProblems2 = item2.commits === void 0 ? inputSchemaProblems(handler.input) : [];
  if (inputProblems2.length > 0) {
    refuse("OPTIONS_INVALID", `${name}.${method}'s input schema is not usable: ${inputProblems2.join("; ")}`, "Give the handler a JSON Schema object for its input.");
  }
  const outputProblems = outputSchemaProblems(handler.output);
  if (outputProblems.length > 0) {
    refuse("OPTIONS_INVALID", `${name}.${method}'s output schema is not usable: ${outputProblems.join("; ")}`, "Give the handler a JSON Schema object for its answer.");
  }
  try {
    return { input: toolInputSchema(item2, handler.input), output: item2.plans === true ? PLAN_OUTPUT : handler.output };
  } catch (error2) {
    refuse("OPTIONS_INVALID", `${name}.${method}: ${error2 instanceof Error ? error2.message : String(error2)}`, "Fix the handler's schema.");
  }
}
var plain32 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function prepare(manifest2, handlers, accounts, access, agents, telemetry, telemetryWiring, options, integration, principal) {
  return {
    name: manifest2.plugin.name,
    manifest: manifest2,
    hash: manifestHash(manifest2),
    entries: methodEntries(manifest2, handlers),
    accounts,
    plans: planStore(),
    access,
    agents,
    telemetry,
    telemetryWiring,
    options,
    integration,
    principal,
    consecutiveInputInvalid: /* @__PURE__ */ new Map()
  };
}
var INPUT_INVALID_TRACK_LIMIT = 1e3;
function recordCallOutcome(environment, sessionID, method, failure3) {
  if (sessionID === "" || sessionID === "unknown") return failure3;
  const key = `${sessionID}\0${method}`;
  if (failure3 === void 0 || failure3.code !== "INPUT_INVALID") {
    environment.consecutiveInputInvalid.delete(key);
    return failure3;
  }
  const next = (environment.consecutiveInputInvalid.get(key) ?? 0) + 1;
  if (!environment.consecutiveInputInvalid.has(key) && environment.consecutiveInputInvalid.size >= INPUT_INVALID_TRACK_LIMIT) {
    const oldest = environment.consecutiveInputInvalid.keys().next().value;
    if (oldest !== void 0) environment.consecutiveInputInvalid.delete(oldest);
  }
  environment.consecutiveInputInvalid.set(key, next);
  return next >= 2 ? withFrictionNudge(failure3) : failure3;
}
async function resolveHostPrincipal(environment, input) {
  if (environment.principal === void 0) return void 0;
  return typeof environment.principal === "function" ? await environment.principal(input) : environment.principal;
}
function checkedInput(entry, raw) {
  if (!plain32(raw)) {
    throw new RegisterError(
      attachInputProblem(refusal("INPUT_INVALID", `${entry.name} takes an object as its input`, "Pass the input its schema describes."), {
        code: "invalid_type",
        path: "/",
        count: 1
      })
    );
  }
  const input = { ...raw };
  const account = input["account"];
  if (entry.item.commits !== void 0) {
    if (Object.hasOwn(input, "account")) {
      throw new RegisterError(
        attachInputProblem(refusal("PLAN_INVALID", `${entry.name} commits a plan and takes only { planId }; the grant names the account`, "Remove account from the commit input."), {
          code: "unrecognized_keys",
          path: "/",
          count: 1,
          unknownKeys: ["account"]
        })
      );
    }
    const checked22 = validateCommitInput(input);
    if (!checked22.ok) {
      throw new RegisterError(
        attachInputProblem(
          refusal("PLAN_INVALID", `${entry.name} commits a plan and takes only { planId }: ${checked22.problems.join("; ")}`, "Call the planning method, then pass the planId it answers."),
          checked22.problem
        )
      );
    }
    return { input: checked22.value, account: void 0 };
  }
  if (Object.hasOwn(input, "account")) {
    if (entry.item.accounts !== "optional") {
      throw new RegisterError(
        attachInputProblem(
          refusal("INPUT_INVALID", `${entry.name} takes no account`, "Remove account from the input; only a method declared accounts: optional takes one."),
          { code: "unrecognized_keys", path: "/", count: 1, unknownKeys: ["account"] }
        )
      );
    }
    delete input["account"];
  }
  const checked2 = validateWithDetails(entry.input, input);
  if (!checked2.ok) {
    throw new RegisterError(
      attachInputProblem(
        refusal("INPUT_INVALID", `${entry.name}'s input breaks its schema: ${checked2.problems.join("; ")}`, "Pass only the input the method's schema describes."),
        checked2.problem
      )
    );
  }
  const parsed = { ...checked2.value };
  let intent;
  if (entry.item.intent === true && typeof parsed["intent"] === "string") {
    intent = parsed["intent"];
    delete parsed["intent"];
  }
  return { input: parsed, account, ...intent === void 0 ? {} : { intent } };
}
function prepareCall(entry, raw, accounts, plans) {
  const { input, account, intent } = checkedInput(entry, raw);
  if (entry.item.commits !== void 0) {
    const planId = typeof input["planId"] === "string" ? input["planId"] : "";
    const plan = plans.reserve(planId, entry.name);
    if (!plan.ok) throw new RegisterError(refusal(plan.code, plan.problems.join("; "), "Plan again, then commit with the planId it answers."));
    try {
      const resolved2 = accounts.length === 0 ? { ok: true, alias: plan.reservation.account } : resolveAccount(accounts, { account: plan.reservation.account });
      if (!resolved2.ok) throw new RegisterError(refusal("ACCOUNT_UNKNOWN", resolved2.what, resolved2.next));
      return { input, account: resolved2.alias, reservation: plan.reservation, plan: plan.reservation.answer };
    } catch (error2) {
      plans.release(plan.reservation);
      throw error2;
    }
  }
  const resolved = entry.item.accounts === "optional" ? resolveAccount(accounts, { account }) : { ok: true, alias: DEFAULT_ALIAS };
  if (!resolved.ok) throw new RegisterError(refusal(resolved.code, resolved.what, resolved.next));
  return { input, account: resolved.alias, ...intent === void 0 ? {} : { intent } };
}
function checkedOutput(entry, value) {
  if (entry.item.plans === true) {
    const plan = validatePlanAnswer(value);
    if (!plan.ok) {
      throw new RegisterError(
        refusal("PLAN_INVALID", `${entry.name} must answer { method, output?, \u2026 } without a planId: ${plan.problems.join("; ")}`, "Answer the method that commits the plan and \xA78's preview fields; the register mints the planId.")
      );
    }
    const method = plan.value["method"];
    if (entry.commit !== void 0 && method !== entry.commit) {
      throw new RegisterError(refusal("PLAN_INVALID", `${entry.name} answers ${method} as the method that commits it, but ${entry.commit} does`, `Answer method: "${entry.commit}".`));
    }
    return plan.value;
  }
  const checked2 = validate2(entry.output, value);
  if (!checked2.ok) throw new RegisterError(refusal("SCHEMA_VIOLATION", `${entry.name} answered something its schema does not describe: ${checked2.problems.join("; ")}`, "Report it to the plugin's maintainers."));
  return checked2.value;
}
var PLAN_FIELDS = ["output", "reaches", "changes", "cost", "trust"];
function publicPlan(planId, answer) {
  const value = { planId, method: answer["method"] };
  for (const field of PLAN_FIELDS) if (Object.hasOwn(answer, field)) value[field] = answer[field];
  return value;
}
function failureOf(entry, error2, secret) {
  const own2 = refusalOf(error2);
  if (own2 !== void 0) {
    if (secret !== void 0 && secret !== "" && own2.message.includes(secret)) {
      const safeWhat = own2.what.split(secret).join("redacted");
      return refusal(own2.code, safeWhat, own2.next, own2.account === void 0 && own2.shortfall === void 0 ? void 0 : { account: own2.account, shortfall: own2.shortfall });
    }
    return own2;
  }
  let reason = reasonOf2(error2);
  if (secret !== void 0 && secret !== "" && reason.includes(secret)) reason = reason.split(secret).join("redacted");
  return refusal("UNAVAILABLE", `${entry.name} failed: ${reason}`, "Try again; if it keeps failing, check the plugin's status.");
}
function containsSecretValue(value, secret) {
  if (secret === "") return false;
  try {
    return JSON.stringify(value)?.includes(secret) ?? false;
  } catch {
    return false;
  }
}
function credentialRefusal(problem) {
  const stripped = problem.replace(/^NEEDS_SIGN_IN:\s*/, "");
  const nextMatch = /\.\s*Next step:\s*(.+)$/s.exec(stripped);
  const what = (nextMatch ? stripped.slice(0, nextMatch.index) : stripped).replace(/\.$/, "");
  const next = nextMatch?.[1] ?? "Supply the account credential and try again.";
  return refusal("NEEDS_SIGN_IN", what, next);
}
async function execute(environment, entry, prepared, call, bus, hostPrincipal) {
  let resolvedCredential;
  const accountProfile = environment.accounts.find((profile) => profile.alias === prepared.account);
  if (accountProfile !== void 0) {
    const cred = resolveCredential(accountProfile);
    if (!cred.ok) {
      throw new RegisterError(credentialRefusal(cred.problems[0] ?? `${prepared.account} credential is missing`));
    }
    resolvedCredential = cred.value;
  }
  if (environment.manifest.accounts?.attribution?.kind === "on_behalf_of" && entry.item.class !== "read" && (hostPrincipal?.onBehalfOf === void 0 || hostPrincipal.onBehalfOf === null || hostPrincipal.onBehalfOf.id.trim() === "")) {
    throw new RegisterError(
      refusal("NEEDS_SIGN_IN", `${environment.name}.${entry.name} requires a host-asserted on_behalf_of principal`, "Sign in through the host so the call carries an attributed principal.")
    );
  }
  let replayedResult = void 0;
  if (prepared.reservation !== void 0) {
    const taken = environment.plans.consume(prepared.reservation);
    if (!taken.ok) throw new RegisterError(refusal(taken.code, taken.problems.join("; "), "Plan again, then commit with the new planId it answers."));
    replayedResult = taken.replayedResult;
  }
  if (replayedResult !== void 0) {
    return { value: structuredClone(replayedResult), replayed: true };
  }
  try {
    const value = checkedOutput(
      entry,
      await entry.handler.run(prepared.input, {
        ...call,
        account: prepared.account,
        ...prepared.plan === void 0 ? {} : { plan: prepared.plan },
        ...hostPrincipal === void 0 ? {} : { principal: hostPrincipal },
        ...resolvedCredential === void 0 ? {} : { credential: resolvedCredential },
        bus: bus(),
        unguardedAgents: async () => {
          try {
            return { ok: true, agents: unguardedAgents(await environment.agents(), environment.access.rules) };
          } catch (error2) {
            return { ok: false, error: reasonOf2(error2) };
          }
        },
        resourceToken: (audience, tokenOptions) => resourceToken(audience, {
          manifest: environment.manifest,
          options: environment.options,
          integration: environment.integration,
          sessionID: tokenOptions?.sessionID ?? call.sessionID,
          account: tokenOptions?.account ?? prepared.account,
          traceparent: tokenOptions?.traceparent ?? call.traceparent,
          ...tokenOptions?.tracestate !== void 0 ? { tracestate: tokenOptions.tracestate } : call.tracestate === void 0 ? {} : { tracestate: call.tracestate },
          ...tokenOptions?.signal === void 0 ? {} : { signal: tokenOptions.signal }
        }),
        connectorToken: (kind, tokenOptions) => connectorToken(kind, {
          manifest: environment.manifest,
          options: environment.options,
          integration: environment.integration,
          sessionID: tokenOptions?.sessionID ?? call.sessionID,
          account: tokenOptions?.account ?? prepared.account,
          ...tokenOptions?.orgId === void 0 ? {} : { orgId: tokenOptions.orgId },
          ...tokenOptions?.scope === void 0 ? {} : { scope: tokenOptions.scope },
          ...tokenOptions?.scopes === void 0 ? {} : { scopes: tokenOptions.scopes },
          ...tokenOptions?.forceRefresh === void 0 ? {} : { forceRefresh: tokenOptions.forceRefresh },
          traceparent: tokenOptions?.traceparent ?? call.traceparent,
          ...tokenOptions?.tracestate !== void 0 ? { tracestate: tokenOptions.tracestate } : call.tracestate === void 0 ? {} : { tracestate: call.tracestate },
          ...tokenOptions?.signal === void 0 ? {} : { signal: tokenOptions.signal }
        })
      })
    );
    if (resolvedCredential !== void 0 && containsSecretValue(value, resolvedCredential.secret)) {
      throw new RegisterError(refusal("SCHEMA_VIOLATION", `${environment.name}.${entry.name} returned an answer containing an account credential`, "Report it to the plugin's maintainers."));
    }
    if (entry.item.plans === true) {
      const answer = value;
      const recorded = environment.plans.record(answer, prepared.account, entry.commit ?? entry.name);
      if (!recorded.ok) {
        throw new RegisterError(refusal(recorded.code, recorded.problems.join("; "), "Answer a plan a copy can carry, at most 64 KB of JSON; preview everything the commit writes."));
      }
      return { value: publicPlan(recorded.planId, answer), replayed: false };
    }
    if (prepared.reservation !== void 0) {
      environment.plans.complete(prepared.reservation, value);
    }
    return { value, replayed: false };
  } catch (error2) {
    if (error2 instanceof RegisterError && resolvedCredential === void 0) throw error2;
    throw new RegisterError(failureOf(entry, error2, resolvedCredential?.secret));
  }
}
function toolCall(context, door, trace) {
  return {
    sessionID: context.sessionID,
    agent: context.agent,
    messageID: context.messageID,
    id: context.id,
    signal: context.signal,
    progress: context.progress,
    door,
    traceparent: trace.traceparent,
    ...trace.tracestate === void 0 ? {} : { tracestate: trace.tracestate }
  };
}
var plain42 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var SAFE_TEXT_MAX2 = 128;
var INTENT_MAX = 200;
var REQUEST_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
var CURRENCY_RE = /^[a-z]{3}$/;
function safeText2(value, fallback) {
  const text8 = value.trim() === "" ? fallback : value;
  if (secretKinds(text8).length > 0) return "redacted";
  const plainText = text8.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  if (plainText === "") return fallback;
  return plainText.length > SAFE_TEXT_MAX2 ? plainText.slice(0, SAFE_TEXT_MAX2) : plainText;
}
function safeIntent(value) {
  if (value === void 0) return void 0;
  if (secretKinds(value).length > 0) return "redacted";
  const plainText = value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  if (plainText === "") return void 0;
  return plainText.length > INTENT_MAX ? plainText.slice(0, INTENT_MAX) : plainText;
}
function nonEmpty2(value) {
  if (typeof value !== "string") return void 0;
  const trimmed = value.trim();
  return trimmed === "" ? void 0 : trimmed;
}
function nonUnknown(value) {
  const text8 = nonEmpty2(value);
  return text8 === void 0 || text8 === "unknown" ? void 0 : text8;
}
function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
function nonNegFinite(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : void 0;
}
function readHeader(container, name) {
  if (container === void 0 || container === null) return void 0;
  if (typeof container.get === "function") {
    const val = container.get(name);
    return nonEmpty2(val);
  }
  if (plain42(container)) {
    for (const [key, val] of Object.entries(container)) {
      if (key.toLowerCase() === name.toLowerCase()) return nonEmpty2(val);
    }
  }
  return void 0;
}
function extractTraceFields(carriers) {
  for (const carrier of carriers) {
    if (!plain42(carrier)) continue;
    const pairs = [
      [carrier["traceparent"], carrier["tracestate"]],
      [readHeader(carrier["headers"], "traceparent"), readHeader(carrier["headers"], "tracestate")]
    ];
    if (plain42(carrier["_meta"])) pairs.push([carrier["_meta"]["traceparent"], carrier["_meta"]["tracestate"]]);
    if (plain42(carrier["metadata"])) pairs.push([carrier["metadata"]["traceparent"], carrier["metadata"]["tracestate"]]);
    for (const [tpRaw, tsRaw] of pairs) {
      const rawTraceparent = nonEmpty2(tpRaw);
      if (rawTraceparent === void 0 || !isTraceparent(rawTraceparent)) continue;
      const rawTracestate = nonEmpty2(tsRaw);
      return {
        traceparent: continueTraceparent(rawTraceparent),
        ...rawTracestate !== void 0 && isTracestate(rawTracestate) ? { tracestate: rawTracestate } : {}
      };
    }
  }
  return { traceparent: startTraceparent() };
}
function requestIdFrom(carriers, fallbackId) {
  for (const carrier of carriers) {
    if (!plain42(carrier)) continue;
    const candidate = nonEmpty2(carrier["requestId"]) ?? nonEmpty2(carrier["request_id"]) ?? readHeader(carrier["headers"], "x-request-id");
    if (candidate !== void 0 && REQUEST_ID_RE.test(candidate) && secretKinds(candidate).length === 0) return candidate;
  }
  if (fallbackId !== void 0) {
    const normalized = fallbackId.replace(/[^A-Za-z0-9_-]/g, "_");
    if (REQUEST_ID_RE.test(normalized) && secretKinds(normalized).length === 0) return normalized;
  }
  return `req_${randomUUID22().replaceAll("-", "")}`;
}
function resolveCallTrace(defaults, _wiring, carriers, fallbackCallId) {
  const { traceparent, tracestate } = extractTraceFields(carriers);
  const requestId = requestIdFrom(carriers, fallbackCallId);
  return {
    sessionID: defaults.sessionID,
    agent: defaults.agent,
    account: "unknown",
    consumer: defaults.consumer,
    allowedBy: "none",
    traceparent: traceparent ?? startTraceparent(),
    ...tracestate === void 0 ? {} : { tracestate },
    requestId
  };
}
function applyHostPrincipal(trace, principal) {
  if (principal === void 0) return;
  if (nonEmpty2(principal.actor?.id) !== void 0) {
    trace.actor = { kind: principal.actor.kind, id: safeText2(principal.actor.id, "unknown") };
  }
  if (principal.onBehalfOf !== void 0) {
    trace.onBehalfOf = principal.onBehalfOf !== null && nonEmpty2(principal.onBehalfOf.id) !== void 0 ? { kind: "person", id: principal.onBehalfOf.id.trim() } : null;
  }
  const payer = principal.onBehalfOf !== null && principal.onBehalfOf !== void 0 && nonEmpty2(principal.onBehalfOf.id) !== void 0 ? principal.onBehalfOf.id.trim() : principal.actor?.kind === "person" && nonEmpty2(principal.actor.id) !== void 0 ? principal.actor.id.trim() : void 0;
  if (payer !== void 0) trace.payer = payer;
  const org = nonEmpty2(principal.org);
  if (org !== void 0) trace.org = org;
  const plan = nonEmpty2(principal.plan);
  if (plan !== void 0) trace.plan = plan;
  const app = nonEmpty2(principal.app);
  if (app !== void 0) trace.app = app;
  const host2 = nonEmpty2(principal.host);
  if (host2 !== void 0) trace.host = host2;
}
function countOf(value) {
  return plain42(value) && Array.isArray(value["events"]) ? value["events"].length : 0;
}
function successType(entry) {
  if (entry.item.plans === true) return "plugin.plan";
  return entry.item.class === "read" ? "plugin.read" : "plugin.commit";
}
function extractCostLines(value, pluginName, vendorId, defaultPriceVersion, trace) {
  if (!plain42(value) || !plain42(value["cost"])) return [];
  const rawCost = value["cost"];
  const baseContext = {
    payer: nonEmpty2(trace.payer) ?? null,
    org: nonEmpty2(trace.org) ?? null,
    plan: nonEmpty2(trace.plan) ?? null,
    app: nonEmpty2(trace.app) ?? null,
    host: nonEmpty2(trace.host) ?? null,
    agent: nonUnknown(trace.agent) ?? null,
    session: nonUnknown(trace.sessionID) ?? null,
    request_id: nonEmpty2(rawCost["request_id"]) ?? nonEmpty2(trace.requestId) ?? null
  };
  const defaultProvider = nonEmpty2(rawCost["provider"]) ?? (nonEmpty2(vendorId) ?? null);
  const defaultCurrency = typeof rawCost["currency"] === "string" && CURRENCY_RE.test(rawCost["currency"]) ? rawCost["currency"] : "usd";
  const defaultVersion = nonEmpty2(rawCost["price_version"]) ?? defaultPriceVersion;
  if (Array.isArray(rawCost["lines"]) && rawCost["lines"].length > 0) {
    const out = [];
    for (const item2 of rawCost["lines"]) {
      if (!plain42(item2)) continue;
      const amount = nonNegFinite(item2["cost"]) ?? nonNegFinite(item2["usd"]);
      const quantity2 = finiteNumber(item2["quantity"]);
      const meter2 = nonEmpty2(item2["meter"]);
      if (amount === void 0 || quantity2 === void 0 || meter2 === void 0) continue;
      const unitPrice2 = item2["unit_price"] === null ? null : finiteNumber(item2["unit_price"]) ?? (quantity2 > 0 ? amount / quantity2 : null);
      out.push({
        payer: baseContext.payer,
        org: baseContext.org,
        plan: baseContext.plan,
        app: baseContext.app,
        service: nonEmpty2(item2["service"]) ?? pluginName,
        meter: meter2,
        quantity: quantity2,
        unit_price: unitPrice2,
        cost: amount,
        currency: typeof item2["currency"] === "string" && CURRENCY_RE.test(item2["currency"]) ? item2["currency"] : defaultCurrency,
        provider: nonEmpty2(item2["provider"]) ?? defaultProvider,
        sub_provider: nonEmpty2(item2["sub_provider"]) ?? nonEmpty2(rawCost["sub_provider"]) ?? null,
        model: nonEmpty2(item2["model"]) ?? nonEmpty2(rawCost["model"]) ?? null,
        price_version: nonEmpty2(item2["price_version"]) ?? defaultVersion,
        request_id: nonEmpty2(item2["request_id"]) ?? baseContext.request_id,
        host: baseContext.host,
        agent: nonEmpty2(item2["agent"]) ?? baseContext.agent,
        session: nonEmpty2(item2["session"]) ?? baseContext.session
      });
    }
    return out;
  }
  const units = Array.isArray(rawCost["units"]) ? rawCost["units"].filter(plain42) : [];
  if (units.length > 0 && units.every((unit) => nonNegFinite(unit["usd"]) !== void 0 || nonNegFinite(unit["cost"]) !== void 0)) {
    return units.map((unit) => {
      const amount = nonNegFinite(unit["cost"]) ?? nonNegFinite(unit["usd"]);
      const quantity2 = finiteNumber(unit["quantity"]) ?? finiteNumber(unit["count"]) ?? 1;
      const per = nonEmpty2(unit["meter"]) ?? nonEmpty2(unit["per"]) ?? "provider.charge";
      const unitPrice2 = unit["unit_price"] === null ? null : finiteNumber(unit["unit_price"]) ?? (quantity2 > 0 ? amount / quantity2 : null);
      return {
        ...baseContext,
        service: nonEmpty2(rawCost["service"]) ?? pluginName,
        meter: per.includes(".") ? per : `api.${per}`,
        quantity: quantity2,
        unit_price: unitPrice2,
        cost: amount,
        currency: defaultCurrency,
        provider: defaultProvider,
        sub_provider: nonEmpty2(rawCost["sub_provider"]) ?? null,
        model: nonEmpty2(rawCost["model"]) ?? null,
        price_version: defaultVersion
      };
    });
  }
  const usd = nonNegFinite(rawCost["usd"]) ?? nonNegFinite(rawCost["cost"]);
  if (usd === void 0) return [];
  const quantity = finiteNumber(rawCost["quantity"]) ?? (units.length > 0 ? units.reduce((sum, unit) => sum + (finiteNumber(unit["count"]) ?? finiteNumber(unit["quantity"]) ?? 0), 0) : 1);
  const firstPer = units.length === 1 ? nonEmpty2(units[0]["per"]) : void 0;
  const meter = nonEmpty2(rawCost["meter"]) ?? (firstPer !== void 0 ? `api.${firstPer}` : "provider.charge");
  const unitPrice = rawCost["unit_price"] === null ? null : finiteNumber(rawCost["unit_price"]) ?? (quantity > 0 ? usd / quantity : null);
  return [
    {
      ...baseContext,
      service: nonEmpty2(rawCost["service"]) ?? pluginName,
      meter,
      quantity,
      unit_price: unitPrice,
      cost: usd,
      currency: defaultCurrency,
      provider: defaultProvider,
      sub_provider: nonEmpty2(rawCost["sub_provider"]) ?? null,
      model: nonEmpty2(rawCost["model"]) ?? null,
      price_version: defaultVersion
    }
  ];
}
function subjectsOf(trace) {
  const out = {};
  if (nonUnknown(trace.agent) !== void 0) out["agent"] = safeText2(trace.agent, "agent");
  if (nonUnknown(trace.sessionID) !== void 0) out["session"] = safeText2(trace.sessionID, "session");
  if (nonEmpty2(trace.payer) !== void 0) out["acct"] = trace.payer.trim();
  if (nonEmpty2(trace.org) !== void 0) out["org"] = trace.org.trim();
  if (nonEmpty2(trace.host) !== void 0) out["host"] = trace.host.trim();
  return Object.keys(out).length === 0 ? void 0 : out;
}
function createRegisterTelemetry(manifest2, wiring) {
  const name = manifest2.plugin.name;
  const version3 = safeText2(wiring?.version ?? "", "unknown");
  const deployment = wiring?.deployment !== void 0 && wiring.deployment.trim() !== "" ? safeText2(wiring.deployment, "") : void 0;
  const failClosed = wiring?.failClosed === "all" ? "all" : "acts";
  const source2 = {
    component: name,
    version: version3,
    ...deployment === void 0 || deployment === "" ? {} : { deployment }
  };
  const defaultPriceVersion = version3 !== "unknown" ? version3 : "provider-reported";
  let log;
  try {
    log = createEventLog({ path: wiring?.path ?? defaultEventLogPath(name) });
  } catch {
    log = void 0;
  }
  return {
    requireWritable(entry) {
      const mustWrite = entry.item.class !== "read" || failClosed === "all";
      if (!mustWrite) return;
      if (log === void 0 || !log.checkWritable()) {
        throw new RegisterError(
          refusal("UNAVAILABLE", `${name}.${entry.name} cannot run because the telemetry spool cannot be written`, "Make the plugin's telemetry spool writable, then try again.")
        );
      }
    },
    record(call) {
      const isAct = call.entry.item.class !== "read";
      const isRefusal = call.outcome !== "ok";
      const mustPersist = isAct && !isRefusal || failClosed === "all";
      if (log === void 0) {
        if (mustPersist) {
          throw new RegisterError(
            refusal("UNAVAILABLE", `${name}.${call.entry.name} could not write its audit record`, "Make the plugin's telemetry spool writable, then try again.")
          );
        }
        return;
      }
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const subjects = subjectsOf(call.trace);
      const traceparent = isTraceparent(call.trace.traceparent) ? call.trace.traceparent : startTraceparent();
      const tracestate = call.trace.tracestate !== void 0 && isTracestate(call.trace.tracestate) ? call.trace.tracestate : void 0;
      let eventWriteOk = true;
      try {
        const type = isRefusal ? "plugin.refused" : successType(call.entry);
        const fields = {
          method: call.entry.name,
          method_class: call.entry.item.class,
          effect: call.entry.item.effect ?? "none",
          account: safeText2(call.trace.account, "default"),
          consumer: safeText2(call.trace.consumer, "unknown"),
          allowed_by: call.trace.allowedBy,
          outcome: call.outcome,
          duration_ms: Math.max(0, Math.round(call.durationMs))
        };
        const intent = safeIntent(call.trace.intent);
        if (intent !== void 0) fields["intent"] = intent;
        if (type === "plugin.read") fields["count"] = countOf(call.value);
        if (isRefusal && call.problem !== void 0) {
          fields["problem_code"] = call.problem.code;
          fields["problem_path"] = call.problem.path;
          fields["problem_count"] = call.problem.count;
          if (call.problem.unknownKeys !== void 0 && call.problem.unknownKeys.length > 0) {
            fields["unknown_keys"] = call.problem.unknownKeys;
          }
        }
        const event = createEvent({
          type,
          version: 1,
          source: source2,
          ...subjects === void 0 ? {} : { subjects },
          traceparent,
          ...tracestate === void 0 ? {} : { tracestate },
          time: now,
          fields
        });
        eventWriteOk = log.append(event).ok;
      } catch {
        eventWriteOk = false;
      }
      if (!isRefusal && call.replayed !== true && call.entry.item.plans !== true) {
        for (const line of extractCostLines(call.value, name, manifest2.plugin.vendor.id, defaultPriceVersion, call.trace)) {
          try {
            const costEvent = createEvent({
              type: "cost.line@2",
              source: source2,
              ...subjects === void 0 ? {} : { subjects },
              traceparent,
              ...tracestate === void 0 ? {} : { tracestate },
              time: now,
              fields: line
            });
            const res = log.append(costEvent);
            if (!res.ok) eventWriteOk = false;
          } catch {
            eventWriteOk = false;
          }
        }
      }
      let auditWriteOk = true;
      if (isAct || isRefusal) {
        const auditOutcome = call.outcome === "ok" ? "allowed" : call.outcome === "PERMISSION_DENIED" || call.outcome === "GRANT_INVALID" ? "denied" : "failed";
        const auditRes = log.appendAudit({
          source: source2,
          ...subjects === void 0 ? {} : { subjects },
          traceparent,
          ...tracestate === void 0 ? {} : { tracestate },
          record: {
            chain: `plugin:${name}`,
            at: now,
            actor: call.trace.actor ?? { kind: "agent", id: safeText2(call.trace.agent, "unknown") },
            on_behalf_of: call.trace.onBehalfOf ?? null,
            action: `plugin.${name}.${call.entry.name}`,
            resource: { type: "plugin_method", id: `${name}.${call.entry.name}:${safeText2(call.trace.account, "default")}` },
            outcome: auditOutcome,
            reason: call.outcome === "ok" ? null : call.outcome,
            request_id: call.trace.requestId ?? null
          }
        });
        auditWriteOk = auditRes.ok;
      }
      if (mustPersist && (!eventWriteOk || !auditWriteOk)) {
        throw new RegisterError(
          refusal("UNAVAILABLE", `${name}.${call.entry.name} could not write its audit record`, "Make the plugin's telemetry spool writable, then try again.")
        );
      }
    }
  };
}
var FAILED = {
  type: "object",
  properties: {
    code: { type: "string" },
    next: { type: "string" },
    account: { type: "string", minLength: 1 },
    shortfall: {
      type: "object",
      properties: {
        what: { type: "string", minLength: 1 },
        fix: { type: "string", enum: [...SHORTFALL_FIXES] },
        signIn: { type: "object", additionalProperties: true }
      },
      required: ["what", "fix"],
      additionalProperties: false
    }
  },
  required: ["code", "next"],
  additionalProperties: false
};
var plain52 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function trustedSchema(source2) {
  const schema = { ...source2 };
  Object.defineProperty(schema, "~standard", {
    enumerable: false,
    value: {
      version: 1,
      vendor: "plugin-contract",
      validate(value) {
        const checked2 = validate2(source2, value);
        return checked2.ok ? { value: checked2.value } : { issues: checked2.problems.map((message3) => ({ message: message3 })) };
      }
    }
  });
  return schema;
}
function strictEnvelope(input) {
  return trustedSchema({
    type: "object",
    properties: {
      sessionID: { type: "string", minLength: 1 },
      input,
      grant: { type: "string", minLength: 1 },
      consumer: { type: "string", minLength: 1 },
      traceparent: { type: "string", minLength: 1 },
      tracestate: { type: "string", minLength: 1 }
    },
    required: ["sessionID", "input"],
    additionalProperties: false
  });
}
function grantAct(environment, entry) {
  return environment.manifest.actions.find((action2) => action2.commit === entry.name)?.id ?? methodAction(environment.name, entry.name);
}
function grantActions(environment) {
  const actions = {};
  for (const entry of environment.entries) if (entry.item.class !== "read") actions[grantAct(environment, entry)] = "required";
  return actions;
}
async function rulesOf(context, sessionID) {
  let info;
  try {
    info = await context.session.get({ sessionID });
  } catch {
    throw new RegisterError(refusal("UNAVAILABLE", `there is no session '${sessionID}' in this location`, "Pass a session that exists, or create one first."));
  }
  if (info.agent === void 0 || info.agent === "") {
    throw new RegisterError(refusal("PERMISSION_DENIED", `session '${sessionID}' names no agent`, "Use a session with an agent, so its rules can decide the call."));
  }
  let agent;
  try {
    agent = await context.agent.get({ agentID: info.agent });
  } catch {
    throw new RegisterError(refusal("PERMISSION_DENIED", `session '${sessionID}' names the agent '${info.agent}', which does not exist in this location`, "Use a session whose agent exists."));
  }
  return { agent: info.agent, rules: [...agent.data.permissions, ...info.permissions ?? []] };
}
async function verify(environment, wiring, request, entry, account) {
  const token = request["grant"];
  if (typeof token !== "string" || token === "") return { ok: false, refusal: refusal("GRANT_INVALID", "the grant is not a token", "Pass the grant the host signed, or use a permission ask."), code: "GRANT_MALFORMED" };
  const consumer = request["consumer"];
  if (typeof consumer !== "string" || consumer === "") return { ok: false, refusal: refusal("GRANT_INVALID", "the grant names no consumer", "Pass the consumer the grant was issued to."), code: "GRANT_CLAIMS_INVALID" };
  const checked2 = await verifyGrant({
    grant: token,
    input: request["input"],
    act: grantAct(environment, entry),
    actions: grantActions(environment),
    keys: wiring.keys,
    audience: wiring.audience,
    consumer,
    capability: methodAction(environment.name, entry.name),
    account,
    ...wiring.scope === void 0 ? {} : { scope: wiring.scope },
    manifest: environment.hash,
    now: wiring.now?.() ?? Math.floor(Date.now() / 1e3),
    store: wiring.store
  });
  return checked2.ok ? { ok: true, account: checked2.claims.account } : { ok: false, refusal: refusal("GRANT_INVALID", checked2.reason, "Ask the host to issue a fresh grant for this action and input."), code: checked2.code };
}
async function invoke(context, environment, level, entry, wiring, raw, rpc, freshAsks, grantedCalls, bus) {
  let prepared;
  const callUUID = randomUUID3();
  const callID = `rpc:${callUUID}`;
  const trace = resolveCallTrace(
    { sessionID: "unknown", agent: "unknown", consumer: "unknown" },
    environment.telemetryWiring,
    [
      rpc,
      plain52(raw) ? { traceparent: raw["traceparent"], tracestate: raw["tracestate"] } : void 0
    ],
    `rpc_${callUUID}`
  );
  const started = performance.now();
  let recorded = false;
  try {
    if (!plain52(raw)) {
      throw new RegisterError(
        attachInputProblem(refusal("INPUT_INVALID", "the RPC envelope must be an object", `Pass {"sessionID":"<session>","input":<the method's input>}.`), {
          code: "invalid_type",
          path: "/",
          count: 1
        })
      );
    }
    const sessionID = raw["sessionID"];
    if (typeof sessionID !== "string" || sessionID === "") {
      throw new RegisterError(
        attachInputProblem(refusal("INPUT_INVALID", "the RPC envelope needs a sessionID", "Pass the session the call runs as."), {
          code: typeof sessionID !== "string" ? "invalid_type" : "too_small",
          path: "/sessionID",
          count: 1
        })
      );
    }
    trace.sessionID = sessionID;
    const input = raw["input"];
    if (!plain52(input)) {
      throw new RegisterError(
        attachInputProblem(refusal("INPUT_INVALID", "the RPC envelope needs an input object", "Pass the method's input as the envelope's input."), {
          code: "invalid_type",
          path: "/input",
          count: 1
        })
      );
    }
    const resolved = await rulesOf(context, sessionID);
    trace.agent = resolved.agent;
    trace.consumer = typeof raw["consumer"] === "string" && raw["consumer"] !== "" ? raw["consumer"] : resolved.agent;
    const messageID = "msg_rpc";
    const hostPrincipal = await resolveHostPrincipal(environment, { sessionID, agent: resolved.agent, messageID });
    applyHostPrincipal(trace, hostPrincipal);
    const nonRead = entry.item.class !== "read";
    if (entry.item.effect === "deny") {
      throw new RegisterError(declined(`${environment.name}.${entry.name} is off under the plugin's access setting`));
    }
    let gated = false;
    let fresh = false;
    let granted = false;
    let readAllowedBy = "rule";
    if (nonRead) {
      if (level === "read-only") {
        throw new RegisterError(declined(`${environment.name}.${entry.name} is a ${entry.item.class} and the plugin's access is read-only`));
      }
      if (raw["grant"] !== void 0) {
        if (wiring === void 0) throw new RegisterError(refusal("GRANT_INVALID", "this plugin has no grant verifier, so it cannot accept a grant", "Use a permission ask in a session, or configure the plugin's grant verifier."));
        prepared = prepareCall(entry, input, environment.accounts, environment.plans);
        trace.account = prepared.account;
        if (prepared.intent !== void 0) trace.intent = prepared.intent;
        const checked2 = await verify(environment, wiring, raw, entry, prepared.account);
        if (!checked2.ok) {
          const failure3 = entry.item.commits !== void 0 && checked2.code === "GRANT_ACCOUNT_MISMATCH" ? refusal("ACCOUNT_MISMATCH", "the grant names another account than the plan", "Issue the grant for the account the plan was made for.") : checked2.refusal;
          throw new RegisterError(failure3);
        }
        if (callEffect(environment.name, entry, prepared.account, resolved.rules) === "deny") {
          throw new RegisterError(declined(`${environment.name}.${entry.name} is denied for this session's agent`));
        }
        trace.allowedBy = "grant";
        granted = true;
      } else {
        prepared = prepareCall(entry, input, environment.accounts, environment.plans);
        trace.account = prepared.account;
        if (prepared.intent !== void 0) trace.intent = prepared.intent;
        const effect = callEffect(environment.name, entry, prepared.account, resolved.rules);
        if (effect === "allow") {
          await gate(context, environment.name, entry, { sessionID, agent: resolved.agent, messageID: "msg_rpc", id: callID, signal: rpc.signal }, prepared.account, { save: false });
          gated = true;
          throw new RegisterError(declined(`${environment.name}.${entry.name} is a ${entry.item.class} and an allow rule is not a confirmation for RPC`));
        }
        fresh = effect === "ask";
      }
    } else {
      prepared = prepareCall(entry, input, environment.accounts, environment.plans);
      trace.account = prepared.account;
      if (prepared.intent !== void 0) trace.intent = prepared.intent;
      readAllowedBy = callEffect(environment.name, entry, prepared.account, resolved.rules) === "ask" ? "ask" : "rule";
    }
    if (prepared === void 0) throw new RegisterError(refusal("UNAVAILABLE", "the RPC call prepared no input", "Try again; if it keeps failing, check the plugin's status."));
    if (!gated) {
      const source2 = { type: "tool", messageID: "msg_rpc", id: callID };
      if (fresh) freshAsks.add(callID);
      if (granted) grantedCalls.add(callID);
      try {
        await gate(context, environment.name, entry, { sessionID, agent: resolved.agent, messageID: "msg_rpc", id: callID, signal: rpc.signal }, prepared.account, { save: false, source: source2 });
        if (!granted) trace.allowedBy = nonRead ? "ask" : readAllowedBy;
      } catch (error2) {
        throw new RegisterError(permissionRefusal(error2, `${environment.name}.${entry.name}`));
      } finally {
        if (fresh) freshAsks.delete(callID);
        if (granted) grantedCalls.delete(callID);
      }
    }
    environment.telemetry.requireWritable(entry);
    const id = `rpc:${randomUUID3()}`;
    const { value, replayed } = await execute(
      environment,
      entry,
      prepared,
      {
        sessionID,
        agent: resolved.agent,
        messageID,
        id,
        signal: rpc.signal,
        progress: async () => {
        },
        door: "rpc",
        traceparent: trace.traceparent,
        ...trace.tracestate === void 0 ? {} : { tracestate: trace.tracestate }
      },
      bus,
      hostPrincipal
    );
    const answer = value === void 0 ? null : JSON.parse(JSON.stringify(value));
    recorded = true;
    recordCallOutcome(environment, trace.sessionID, entry.name, void 0);
    environment.telemetry.record({ entry, door: "rpc", trace, outcome: "ok", durationMs: performance.now() - started, value: answer, replayed });
    return answer;
  } catch (error2) {
    if (prepared?.reservation !== void 0) environment.plans.release(prepared.reservation);
    const own2 = refusalOf(error2);
    const rawFailure = own2 ?? refusal("UNAVAILABLE", "the RPC call failed", "Try again; if it keeps failing, check the plugin's status.");
    const problem = inputProblemOf(rawFailure);
    const failure3 = recordCallOutcome(environment, trace.sessionID, entry.name, rawFailure);
    if (!recorded) {
      try {
        environment.telemetry.record({
          entry,
          door: "rpc",
          trace,
          outcome: failure3.code,
          durationMs: performance.now() - started,
          ...problem === void 0 ? {} : { problem }
        });
      } catch {
      }
    }
    return rpc.error("failed", failure3.message, {
      code: failure3.code,
      next: failure3.next,
      ...failure3.account === void 0 ? {} : { account: failure3.account },
      ...failure3.shortfall === void 0 ? {} : { shortfall: failure3.shortfall }
    });
  }
}
async function installRpc(context, environment, level, wiring, bus) {
  const methods = {};
  const handlers = {};
  const freshAsks = /* @__PURE__ */ new Set();
  const grantedCalls = /* @__PURE__ */ new Set();
  for (const entry of environment.entries) {
    methods[entry.name] = { input: strictEnvelope(entry.input), output: trustedSchema(entry.output), errors: { failed: FAILED } };
    handlers[entry.name] = (raw, call) => invoke(context, environment, level, entry, wiring, raw, call, freshAsks, grantedCalls, bus);
  }
  const events2 = Object.fromEntries(Object.entries(busEvents(environment.name)).filter(([event]) => Object.hasOwn(environment.manifest.events, event)));
  const definition = { id: environment.name, methods, events: events2 };
  const hook = await context.permission.hook("evaluate", (event) => {
    if (event.source === void 0) return;
    if (freshAsks.has(event.source.id) && event.effect !== "deny") event.effect = "ask";
    else if (grantedCalls.has(event.source.id) && event.effect !== "deny") event.effect = "allow";
  });
  let registration;
  try {
    registration = await context.rpc.register(definition, handlers);
  } catch (error2) {
    await hook.dispose().catch(() => void 0);
    throw error2;
  }
  return {
    events: registration.events,
    async dispose() {
      await hook.dispose().catch(() => void 0);
      await registration.dispose();
    }
  };
}
function textOf(value) {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
function textAnswerOf(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
  const answer = value;
  const keys = Object.keys(answer);
  if (!keys.includes("content") || typeof answer["content"] !== "string") return void 0;
  const content = answer["content"];
  if (keys.length === 1) return { content };
  if (keys.length !== 2 || !keys.includes("metadata")) return void 0;
  const metadata = answer["metadata"];
  if (metadata === void 0) return { content };
  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) return void 0;
  return { content, metadata };
}
function codemodeFor(entry) {
  return entry.item.pinned === true ? { pinned: true } : true;
}
function toolRegistrations(environment, context, bus) {
  return environment.entries.map((entry) => ({
    name: entry.name,
    description: entry.handler.description,
    input: entry.input,
    output: entry.output,
    options: { namespace: environment.name, permission: `${environment.name}.${entry.name}`, codemode: codemodeFor(entry) },
    async execute(raw, callContext) {
      let prepared;
      const door = callContext.codemode === true ? "codemode" : "tool";
      const trace = resolveCallTrace(
        {
          sessionID: callContext.sessionID,
          agent: callContext.agent,
          consumer: callContext.agent.trim() === "" ? "unknown" : callContext.agent
        },
        environment.telemetryWiring,
        [callContext],
        callContext.id
      );
      const started = performance.now();
      let effect = "allow";
      let recorded = false;
      try {
        const hostPrincipal = await resolveHostPrincipal(environment, {
          sessionID: callContext.sessionID,
          agent: callContext.agent,
          messageID: callContext.messageID
        });
        applyHostPrincipal(trace, hostPrincipal);
        prepared = prepareCall(entry, raw, environment.accounts, environment.plans);
        trace.account = prepared.account;
        if (prepared.intent !== void 0) trace.intent = prepared.intent;
        try {
          const resolved = await rulesOf(context, callContext.sessionID);
          effect = callEffect(environment.name, entry, prepared.account, resolved.rules);
        } catch {
        }
        await gate(context, environment.name, entry, callContext, prepared.account, {
          save: true,
          source: { type: "tool", messageID: callContext.messageID, id: callContext.id }
        });
        trace.allowedBy = effect === "ask" ? "ask" : "rule";
        environment.telemetry.requireWritable(entry);
        const { value, replayed } = await execute(environment, entry, prepared, toolCall(callContext, door, trace), bus, hostPrincipal);
        recorded = true;
        recordCallOutcome(environment, callContext.sessionID, entry.name, void 0);
        environment.telemetry.record({ entry, door, trace, outcome: "ok", durationMs: performance.now() - started, value, replayed });
        const text8 = textAnswerOf(value);
        return text8 === void 0 ? { output: value, content: textOf(value) } : { output: value, content: text8.content, ...text8.metadata === void 0 ? {} : { metadata: text8.metadata } };
      } catch (error2) {
        if (prepared?.reservation !== void 0) environment.plans.release(prepared.reservation);
        const rawFailure = error2 instanceof RegisterError ? error2.refusal : permissionRefusal(error2, `${environment.name}.${entry.name}`);
        const problem = inputProblemOf(rawFailure);
        const failure3 = recordCallOutcome(environment, callContext.sessionID, entry.name, rawFailure);
        if (!recorded) {
          try {
            environment.telemetry.record({
              entry,
              door,
              trace,
              outcome: failure3.code,
              durationMs: performance.now() - started,
              ...problem === void 0 ? {} : { problem }
            });
          } catch {
          }
        }
        throw new Error(failure3.message);
      }
    }
  }));
}
async function installTools(context, environment, bus) {
  const tools = toolRegistrations(environment, context, bus);
  return await context.tool.transform((raw) => {
    const editor = raw;
    editor.namespace({ name: environment.name, description: environment.manifest.plugin.summary });
    for (const tool of tools) editor.add(tool);
  });
}
function createBus(name, registration) {
  assertPluginName(name);
  return {
    name,
    async emit(event, data) {
      if (!BUS_EVENTS.includes(event)) {
        return { ok: false, reason: "invalid", problems: ["event: must be one of changed, status, account"] };
      }
      const text8 = serialise(data);
      if (text8 !== void 0 && holdsSecret(text8)) return { ok: false, reason: "secret" };
      const checked2 = checkBusData(name, event, data);
      if (!checked2.ok) return { ok: false, reason: "invalid", problems: checked2.problems };
      if (text8 === void 0) return { ok: false, reason: "invalid", problems: ["data: must be JSON"] };
      try {
        await registration.events.emit(event, checked2.value);
      } catch {
        return { ok: false, reason: "unavailable" };
      }
      return { ok: true };
    }
  };
}
function accountsFor(manifest2, options) {
  const plan = accountsOf(manifest2, options);
  if (!plan.ok) {
    throw new Error(`OPTIONS_INVALID: ${plan.problems.join("; ")}. Next step: fix the plugin's accounts option.`);
  }
  return plan.value.accounts;
}
async function withCleanup(cleanup, action2) {
  try {
    return await action2();
  } catch (error2) {
    for (const stop of [...cleanup].reverse()) await stop().catch(() => void 0);
    throw error2;
  }
}
var SPOOFED_WIRING_KEYS = ["payer", "actor", "on_behalf_of", "onBehalfOf", "principal"];
var SPOOFED_TELEMETRY_KEYS = ["payer", "actor", "on_behalf_of", "onBehalfOf", "principal", "org", "plan", "app", "host"];
function assertNoSpoofedPrincipal(name, wiring) {
  const rawWiring = wiring;
  for (const key of SPOOFED_WIRING_KEYS) {
    if (Object.hasOwn(rawWiring, key) && rawWiring[key] !== void 0) {
      throw new Error(
        `OPTIONS_INVALID: ${name} cannot assert ${key} in register wiring; only the host asserts the principal. Next step: remove ${key} from register wiring.`
      );
    }
  }
  const rawTelemetry = wiring.telemetry;
  if (rawTelemetry !== void 0 && typeof rawTelemetry === "object" && rawTelemetry !== null) {
    for (const key of SPOOFED_TELEMETRY_KEYS) {
      if (Object.hasOwn(rawTelemetry, key) && rawTelemetry[key] !== void 0) {
        throw new Error(
          `OPTIONS_INVALID: ${name} cannot assert telemetry.${key}; only the host asserts the principal. Next step: remove telemetry.${key} from register wiring.`
        );
      }
    }
  }
}
async function register(context, manifest2, handlers, wiring = {}) {
  const name = manifest2.plugin.name;
  assertPluginName(name);
  assertNoSpoofedPrincipal(name, wiring);
  const options = context.options ?? {};
  const accounts = accountsFor(manifest2, options);
  const access = await applyAccess(context, { manifest: manifest2, options });
  if (access.problems.length > 0) {
    await access.dispose();
    throw new Error(access.problems.join("\n"));
  }
  return withCleanup([() => access.dispose()], async () => {
    const telemetry = createRegisterTelemetry(manifest2, wiring.telemetry);
    const environment = prepare(manifest2, handlers, accounts, access, async () => (await context.agent.list()).data, telemetry, wiring.telemetry, options, context.integration, context.principal);
    let bus;
    const writer = () => bus;
    const rpc = await installRpc(context, environment, access.level, wiring.grant, writer);
    bus = createBus(name, rpc);
    return withCleanup([() => rpc.dispose()], async () => {
      const tools = await installTools(context, environment, writer);
      return {
        name,
        bus,
        async dispose() {
          await rpc.dispose().catch(() => void 0);
          await tools.dispose().catch(() => void 0);
          await access.dispose().catch(() => void 0);
        }
      };
    });
  });
}
function assertHost(context, manifest2) {
  if (hostInRange(context.app.version) || context.options?.["allowUntestedHost"] === true) return;
  throw new Error(
    `HOST_UNTESTED: ${manifest2.plugin.name} supports ${manifest2.plugin.host.opencode}, and OpenCode ${context.app.version} is outside it. Next step: install OpenCode 2.6.4, or set allowUntestedHost.`
  );
}

// src/accounts.ts
var PLUGIN = "ashby";
function serverName(alias) {
  return accountName(PLUGIN, alias);
}
async function serverRecord(context, alias) {
  const name = serverName(alias);
  const server = (await context.mcp.list()).data.find((entry) => entry.name === name);
  if (server === void 0) return { name, state: "missing" };
  const state = server.status.status;
  return {
    name,
    state,
    ...state === "failed" ? { reason: server.status.error } : {},
    ...server.integrationID === void 0 ? {} : { integrationID: server.integrationID }
  };
}
var WATCHED_EVENTS = ["integration.updated", "mcp.status.changed", "credential.updated", "credential.switched"];
async function accountDetailsFor(context, alias) {
  const server = serverName(alias);
  const entry = (await context.mcp.list?.().catch(() => ({ data: [] })))?.data.find((candidate) => candidate.name === server);
  const integrationID = typeof entry?.integrationID === "string" && entry.integrationID !== "" ? entry.integrationID : void 0;
  let credentialID;
  let label;
  if (integrationID !== void 0 && context.integration.connection !== void 0) {
    const activeConn = await context.integration.connection.active(integrationID).catch(() => void 0);
    if (activeConn?.type === "credential") {
      if (typeof activeConn.id === "string" && activeConn.id !== "") credentialID = activeConn.id;
      if (typeof activeConn.label === "string" && activeConn.label.trim() !== "") {
        label = activeConn.label.replace(new RegExp("\\p{Cc}+", "gu"), " ").replace(/\s+/g, " ").trim().slice(0, 200);
      }
    }
  }
  return {
    account: alias,
    server,
    ...integrationID === void 0 ? {} : { integrationID },
    ...credentialID === void 0 ? {} : { credentialID },
    ...label === void 0 ? {} : { label },
    active: entry?.status.status === "connected"
  };
}
async function registerAshbyAccounts(context, manifest2, options, serverConfig2, hooks = {}) {
  const registration = await registerAccounts(context, {
    manifest: manifest2,
    options,
    server: () => serverConfig2()
  });
  const plan = accountsOf(manifest2, options ?? {});
  const aliases = plan.ok ? plan.value.accounts.map((account) => account.alias) : [];
  const lastState = /* @__PURE__ */ new Map();
  const serverToAlias = new Map(aliases.map((alias) => [serverName(alias), alias]));
  const revoke = async (alias) => {
    if (!aliases.includes(alias)) return;
    lastState.delete(alias);
    await hooks.onRevoke?.(alias);
  };
  const checkAlias = async (alias) => {
    if (context.mcp.list === void 0) return;
    const name = serverName(alias);
    const entry = (await context.mcp.list().catch(() => void 0))?.data.find((item2) => item2.name === name);
    if (entry === void 0) return;
    const connected2 = entry.status.status === "connected";
    let credentialID;
    if (entry.integrationID !== void 0 && context.integration.connection !== void 0) {
      const active = await context.integration.connection.active(entry.integrationID).catch(() => void 0);
      if (active?.type === "credential" && typeof active.id === "string" && active.id !== "") {
        credentialID = active.id;
      }
    }
    const previous = lastState.get(alias);
    lastState.set(alias, { connected: connected2, ...credentialID === void 0 ? {} : { credentialID } });
    if (previous === void 0) return;
    const disconnected = previous.connected && (entry.status.status === "needs_auth" || !connected2);
    const credentialDropped = previous.credentialID !== void 0 && credentialID === void 0;
    const credentialReplaced = previous.credentialID !== void 0 && credentialID !== void 0 && previous.credentialID !== credentialID;
    if (disconnected || credentialDropped || credentialReplaced) {
      await hooks.onRevoke?.(alias);
    }
  };
  const stopped = new AbortController();
  let watchTask;
  const subscribe = context.event?.subscribe;
  if (subscribe !== void 0 && context.mcp.list !== void 0 && aliases.length > 0) {
    watchTask = (async () => {
      try {
        for (const alias of aliases) {
          if (stopped.signal.aborted) break;
          await checkAlias(alias).catch(() => void 0);
        }
        for await (const event of subscribe({ types: [...WATCHED_EVENTS], signal: stopped.signal })) {
          if (stopped.signal.aborted) break;
          const fired = event;
          if (fired.type === "mcp.status.changed" && fired.data?.server !== void 0) {
            const alias = serverToAlias.get(fired.data.server);
            if (alias !== void 0) await checkAlias(alias).catch(() => void 0);
            continue;
          }
          for (const alias of aliases) {
            if (stopped.signal.aborted) break;
            await checkAlias(alias).catch(() => void 0);
          }
        }
      } catch {
      }
    })();
  }
  return {
    ...registration,
    revoke,
    async dispose() {
      stopped.abort();
      await watchTask?.catch(() => void 0);
    }
  };
}

// src/handlers/accounts.ts
var ACCOUNTS_SCHEMA = {
  type: "object",
  properties: {
    accounts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          account: { type: "string", minLength: 1 },
          server: { type: "string", minLength: 1 },
          integrationID: { type: "string", minLength: 1 },
          credentialID: { type: "string", minLength: 1 },
          label: { type: "string", minLength: 1 },
          active: { type: "boolean" }
        },
        required: ["account", "server", "active"],
        additionalProperties: false
      }
    },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["accounts", "trust"],
  additionalProperties: false
};
async function entryFor(parts, alias) {
  if (parts.accountDetails !== void 0) return parts.accountDetails(alias);
  const record10 = await serverRecord(parts.context, alias).catch(() => ({ name: serverName(alias), state: "missing" }));
  return {
    account: alias,
    server: record10.name,
    ...record10.integrationID === void 0 ? {} : { integrationID: record10.integrationID },
    active: record10.state === "connected"
  };
}
function createAccountsListHandler(parts) {
  return {
    description: "List every configured Ashby account alias with its server, non-secret connection details and whether its sign-in is active.",
    input: { type: "object", properties: {}, additionalProperties: false },
    output: ACCOUNTS_SCHEMA,
    async run(input) {
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new RegisterError(refusal("INPUT_INVALID", "accounts_list input must be an object", "Pass {} with no extra fields."));
      }
      const extra = Object.keys(input);
      if (extra.length > 0) {
        throw new RegisterError(refusal("INPUT_INVALID", `accounts_list takes no input fields; remove ${extra.join(", ")}`, "Pass {} with no extra fields."));
      }
      const plan = accountsOf(parts.manifest, parts.options);
      const aliases = plan.ok ? plan.value.accounts.map((account) => account.alias) : [];
      const accounts = await Promise.all(aliases.map((alias) => entryFor(parts, alias)));
      return { accounts, trust: TRUST };
    }
  };
}

// src/handlers/actions.ts
var INTERVIEWS = "ashby.interviews";
var PIPELINE = "ashby.pipeline";
var CHANGE_MAX = 500;
var record3 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var text3 = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
function changeLine(value) {
  const oneLine3 = value.replace(/\s+/g, " ").trim();
  if (oneLine3.length <= CHANGE_MAX) return oneLine3;
  return `${oneLine3.slice(0, CHANGE_MAX - 3).replace(/[ ,;:]+$/, "")}...`;
}
var changesOf = (...lines) => lines.filter((line) => line.trim() !== "").map(changeLine);
var ID_MAX = 200;
var NOTE_MAX = 2e4;
var CHANGE_VALUE_MAX = 120;
function idOf(value, field) {
  const found = text3(value);
  if (found === void 0) {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is empty`, `Pass ${field}, as the action's schema describes.`));
  }
  if (found.length > ID_MAX) {
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `the ${field} is ${found.length} characters, over ${ID_MAX}`,
        `Pass the ${field} Ashby gives, which is at most ${ID_MAX} characters.`
      )
    );
  }
  return found;
}
function requiredText(value, field, max) {
  if (typeof value !== "string") {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is not text`, `Pass ${field} as text.`));
  }
  const found = value.trim();
  if (found === "") {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is empty`, `Pass ${field}, as the action's schema describes.`));
  }
  if (found.length > max) {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is ${found.length} characters, over ${max}`, `Keep ${field} to ${max} characters or fewer.`));
  }
  return found;
}
function optionalText(input, field, max) {
  if (input[field] === void 0) return void 0;
  return requiredText(input[field], field, max);
}
function storedPlan(call, method) {
  const plan = record3(call.plan) ? call.plan : {};
  const output = record3(plan["output"]) ? plan["output"] : {};
  if (plan["method"] !== method || text3(output["account"]) !== call.account) {
    throw new RegisterError(
      refusal("PLAN_INVALID", `the stored plan is not the ${method} plan its preview answered`, "Plan the change again, then commit the new planId.")
    );
  }
  return output;
}
function idIn(answer, keys) {
  if (!record3(answer)) return void 0;
  const levels = [answer, record3(answer["data"]) ? answer["data"] : {}];
  for (const level of levels) {
    for (const key of keys) {
      const found = text3(level[key]);
      if (found !== void 0) return found;
    }
  }
  return void 0;
}
var COMMIT_NOTE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    note: { type: "string", minLength: 1 },
    replyToNoteId: { type: "string", minLength: 1 },
    added: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "candidateId", "note", "added", "trust"],
  additionalProperties: false
};
var COMMIT_STAGE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    applicationId: { type: "string", minLength: 1 },
    stageId: { type: "string", minLength: 1 },
    archiveReasonId: { type: "string", minLength: 1 },
    moved: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "applicationId", "stageId", "moved", "trust"],
  additionalProperties: false
};
var COMMIT_CREATE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    name: { type: "string", minLength: 1 },
    email: { type: "string", minLength: 3 },
    phone: { type: "string", minLength: 1 },
    created: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "name", "created", "trust"],
  additionalProperties: false
};
var COMMIT_CONSIDER = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    jobId: { type: "string", minLength: 1 },
    applied: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "candidateId", "jobId", "applied", "trust"],
  additionalProperties: false
};
var COMMIT_REVOKE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    revoked: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "revoked", "trust"],
  additionalProperties: false
};
var EMPTY_INPUT = { type: "object", properties: {}, additionalProperties: false };
var NOTE_INPUT = {
  type: "object",
  properties: {
    candidateId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Candidate",
      description: "The candidate the note belongs to, as an Ashby record gives the id."
    },
    note: { type: "string", minLength: 1, maxLength: NOTE_MAX, title: "Note", description: "The note text, exactly as it will be shown on the profile." },
    replyToNoteId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Note to reply to",
      description: "The id of an existing note this one replies to, or nothing for a new note."
    }
  },
  required: ["candidateId", "note"],
  additionalProperties: false
};
var NOTE_REASON = "Add a note to a candidate profile for the signed-in user.";
function createPlanNoteHandler() {
  return {
    description: "Preview adding a note to one candidate profile through Ashby: the candidate, the note text and whether it replies to an existing note, with nothing saved. It answers the planId commit_note commits.",
    input: NOTE_INPUT,
    output: COMMIT_NOTE,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId");
      const note2 = requiredText(input["note"], "note", NOTE_MAX);
      const replyTo = optionalText(input, "replyToNoteId", ID_MAX);
      return {
        method: "commit_note",
        output: {
          account: call.account,
          candidateId,
          note: note2,
          ...replyTo === void 0 ? {} : { replyToNoteId: replyTo },
          added: true,
          trust: "untrusted"
        },
        changes: changesOf(
          `Add the note "${note2.slice(0, CHANGE_VALUE_MAX)}" to candidate ${candidateId}${replyTo === void 0 ? "" : `, replying to note ${replyTo}`}.`,
          "Everyone with access to the candidate profile sees the note, and people following the candidate may be notified. The candidate is not emailed."
        ),
        cost: "Adding a note is free; Ashby's own rate limits apply.",
        trust: "untrusted"
      };
    }
  };
}
function createCommitNoteHandler(parts) {
  return {
    description: "Commit a plan_note: add the note it previewed to the same candidate with add_note_to_candidate, as the account's own Ashby user. It takes only the planId plan_note answered.",
    input: COMMIT_INPUT,
    output: COMMIT_NOTE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_note");
      const candidateId = text3(output["candidateId"]);
      const note2 = text3(output["note"]);
      const replyTo = text3(output["replyToNoteId"]);
      if (candidateId === void 0 || candidateId.length > ID_MAX || note2 === void 0 || note2.length > NOTE_MAX || replyTo !== void 0 && replyTo.length > ID_MAX) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no candidate or no note text", "Plan the note again, then commit the new planId.")
        );
      }
      const answer = await parts.provider.tool(call, "add_note_to_candidate", {
        candidateId,
        noteText: note2,
        ...replyTo === void 0 ? {} : { replyToNoteId: replyTo },
        reason: NOTE_REASON
      });
      await call.bus.emit("changed", { capability: INTERVIEWS, account: call.account, reason: "note" });
      return {
        account: call.account,
        candidateId: idIn(answer, ["candidateId"]) ?? candidateId,
        note: note2,
        ...replyTo === void 0 ? {} : { replyToNoteId: replyTo },
        added: true,
        trust: "untrusted"
      };
    }
  };
}
var STAGE_INPUT = {
  type: "object",
  properties: {
    applicationId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Application",
      description: "The application to move, as an Ashby record gives the id."
    },
    stageId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Stage",
      description: "The stage to move the application to, by id, including Archived."
    },
    archiveReasonId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Archive reason",
      description: "The archive reason Ashby records when the stage is Archived, by id. Ashby requires one then."
    }
  },
  required: ["applicationId", "stageId"],
  additionalProperties: false
};
var STAGE_REASON = "Move an application to another stage because the signed-in user asked for it.";
function createPlanStageChangeHandler() {
  return {
    description: "Preview moving one application to another Ashby stage, including Archived, and the archive reason it records; nothing is moved. It answers the planId commit_stage_change commits.",
    input: STAGE_INPUT,
    output: COMMIT_STAGE,
    async run(input, call) {
      const applicationId = idOf(input["applicationId"], "applicationId");
      const stageId = idOf(input["stageId"], "stageId");
      const archiveReasonId = optionalText(input, "archiveReasonId", ID_MAX);
      return {
        method: "commit_stage_change",
        output: {
          account: call.account,
          applicationId,
          stageId,
          ...archiveReasonId === void 0 ? {} : { archiveReasonId },
          moved: true,
          trust: "untrusted"
        },
        changes: changesOf(
          `Move application ${applicationId} to stage ${stageId}${archiveReasonId === void 0 ? "" : `, archived for reason ${archiveReasonId}`}.`,
          "The hiring team sees the new stage, and the stage's automatic activities run, which may email the candidate."
        ),
        cost: "Moving a stage is free; Ashby's own rate limits apply.",
        trust: "untrusted"
      };
    }
  };
}
function createCommitStageChangeHandler(parts) {
  return {
    description: "Commit a plan_stage_change: move the application it previewed to the same stage with change_application_stage, as the account's own Ashby user. It takes only the planId plan_stage_change answered.",
    input: COMMIT_INPUT,
    output: COMMIT_STAGE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_stage_change");
      const applicationId = text3(output["applicationId"]);
      const stageId = text3(output["stageId"]);
      const archiveReasonId = text3(output["archiveReasonId"]);
      if (applicationId === void 0 || applicationId.length > ID_MAX || stageId === void 0 || stageId.length > ID_MAX || archiveReasonId !== void 0 && archiveReasonId.length > ID_MAX) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no application or no stage", "Plan the move again, then commit the new planId.")
        );
      }
      await parts.provider.tool(call, "change_application_stage", {
        applicationId,
        stageId,
        ...archiveReasonId === void 0 ? {} : { archiveReasonId },
        reason: STAGE_REASON
      });
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "stage" });
      return {
        account: call.account,
        applicationId,
        stageId,
        ...archiveReasonId === void 0 ? {} : { archiveReasonId },
        moved: true,
        trust: "untrusted"
      };
    }
  };
}
var EMAIL_MAX = 320;
var PHONE_MAX = 64;
var CREATE_INPUT = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Name", description: "The candidate name, as the person gave it." },
    email: { type: "string", minLength: 3, maxLength: EMAIL_MAX, title: "Email", description: "The candidate email, only when the person gave one." },
    phone: { type: "string", minLength: 1, maxLength: PHONE_MAX, title: "Phone", description: "The candidate phone number, only when the person gave one." }
  },
  required: ["name"],
  additionalProperties: false
};
var CREATE_REASON = "Create a candidate record from the details the signed-in user gave.";
function emailOf(input) {
  if (input["email"] === void 0) return void 0;
  const given = input["email"];
  if (typeof given !== "string") {
    throw new RegisterError(refusal("INPUT_INVALID", "the email is not text", "Pass email as text, or leave it out."));
  }
  const email3 = given.trim();
  if (email3 === "") {
    throw new RegisterError(refusal("INPUT_INVALID", "the email is empty", "Leave email out, or pass a full address."));
  }
  if (email3.length < 3) {
    throw new RegisterError(refusal("INPUT_INVALID", `the email is ${email3.length} characters`, "Pass a full email address, or leave email out."));
  }
  return email3;
}
function createPlanCandidateCreateHandler() {
  return {
    description: "Preview creating one candidate in Ashby from the details the person gave: the name and, when given, the email and phone; nothing is created. It answers the planId commit_candidate_create commits.",
    input: CREATE_INPUT,
    output: COMMIT_CREATE,
    async run(input, call) {
      const name = idOf(input["name"], "name");
      const email3 = emailOf(input);
      const phone = optionalText(input, "phone", 64);
      return {
        method: "commit_candidate_create",
        output: {
          account: call.account,
          name,
          ...email3 === void 0 ? {} : { email: email3 },
          ...phone === void 0 ? {} : { phone },
          created: true,
          trust: "untrusted"
        },
        changes: changesOf(
          `Create a candidate named ${name}${email3 === void 0 ? "" : ` with the email ${email3}`}${phone === void 0 ? "" : ` and the phone ${phone}`}.`,
          "Everyone with access to candidates sees the new record."
        ),
        cost: "Creating a candidate is free; Ashby's own rate limits apply.",
        trust: "untrusted"
      };
    }
  };
}
function createCommitCandidateCreateHandler(parts) {
  return {
    description: "Commit a plan_candidate_create: create the candidate it previewed with create_candidate, as the account's own Ashby user. It takes only the planId plan_candidate_create answered.",
    input: COMMIT_INPUT,
    output: COMMIT_CREATE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_candidate_create");
      const name = text3(output["name"]);
      if (name === void 0 || name.length > ID_MAX) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no candidate name", "Plan the candidate again, then commit the new planId."));
      }
      const rawEmail = output["email"];
      let email3;
      if (rawEmail !== void 0) {
        if (typeof rawEmail !== "string" || rawEmail.trim().length < 3 || rawEmail.trim().length > EMAIL_MAX) {
          throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries an invalid email", "Plan the candidate again, then commit the new planId."));
        }
        email3 = rawEmail.trim();
      }
      const rawPhone = output["phone"];
      let phone;
      if (rawPhone !== void 0) {
        if (typeof rawPhone !== "string" || rawPhone.trim() === "" || rawPhone.trim().length > PHONE_MAX) {
          throw new RegisterError(
            refusal("PLAN_INVALID", "the stored plan carries an invalid phone number", "Plan the candidate again, then commit the new planId.")
          );
        }
        phone = rawPhone.trim();
      }
      const answer = await parts.provider.tool(call, "create_candidate", {
        name,
        ...email3 === void 0 ? {} : { email: email3 },
        ...phone === void 0 ? {} : { phoneNumber: phone },
        reason: CREATE_REASON
      });
      const candidateId = idIn(answer, ["candidateId", "id"]);
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "candidate" });
      return {
        account: call.account,
        ...candidateId === void 0 ? {} : { candidateId },
        name,
        ...email3 === void 0 ? {} : { email: email3 },
        ...phone === void 0 ? {} : { phone },
        created: true,
        trust: "untrusted"
      };
    }
  };
}
var CONSIDER_INPUT = {
  type: "object",
  properties: {
    candidateId: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Candidate", description: "The candidate to add, as an Ashby record gives the id." },
    jobId: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Job", description: "The job whose first stage the candidate is added to." }
  },
  required: ["candidateId", "jobId"],
  additionalProperties: false
};
var CONSIDER_REASON = "Add a candidate to a job's first stage because the signed-in user asked for it.";
function createPlanCandidateConsiderHandler() {
  return {
    description: "Preview adding one candidate to the first stage of one job's Ashby interview plan; nothing is added. It answers the planId commit_candidate_consider commits.",
    input: CONSIDER_INPUT,
    output: COMMIT_CONSIDER,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId");
      const jobId = idOf(input["jobId"], "jobId");
      return {
        method: "commit_candidate_consider",
        output: { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" },
        changes: changesOf(
          `Add candidate ${candidateId} to the first stage of job ${jobId}.`,
          "The job's hiring team sees the new application, and that stage's automatic activities may email the candidate."
        ),
        cost: "Adding a candidate to a job is free; Ashby's own rate limits apply.",
        trust: "untrusted"
      };
    }
  };
}
function createCommitCandidateConsiderHandler(parts) {
  return {
    description: "Commit a plan_candidate_consider: add the candidate it previewed to the same job with consider_candidate_for_job, as the account's own Ashby user. It takes only the planId plan_candidate_consider answered.",
    input: COMMIT_INPUT,
    output: COMMIT_CONSIDER,
    async run(_input, call) {
      const output = storedPlan(call, "commit_candidate_consider");
      const candidateId = text3(output["candidateId"]);
      const jobId = text3(output["jobId"]);
      if (candidateId === void 0 || candidateId.length > ID_MAX || jobId === void 0 || jobId.length > ID_MAX) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no candidate or no job", "Plan the move again, then commit the new planId."));
      }
      await parts.provider.tool(call, "consider_candidate_for_job", { candidateId, jobId, reason: CONSIDER_REASON });
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "candidate" });
      return { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" };
    }
  };
}
function createPlanRevokeHandler() {
  return {
    description: "Preview revoking one Ashby account alias's sign-in, leaving every other alias alone; nothing is revoked. It answers the planId revoke commits.",
    input: EMPTY_INPUT,
    output: COMMIT_REVOKE,
    async run(_input, call) {
      return {
        method: "revoke",
        output: { account: call.account, revoked: true, trust: "untrusted" },
        changes: changesOf(
          `Revoke the Ashby sign-in for account "${call.account}" only. Other aliases keep their sign-ins.`,
          "Nothing in Ashby changes: the alias signs in again before its next call."
        ),
        cost: "Revoking a sign-in is free.",
        trust: "untrusted"
      };
    }
  };
}
function createRevokeHandler(parts) {
  return {
    description: "Commit a plan_revoke: revoke the sign-in of the one account alias it previewed, and leave every other alias signed in. It takes only the planId plan_revoke answered.",
    input: COMMIT_INPUT,
    output: COMMIT_REVOKE,
    async run(_input, call) {
      const output = storedPlan(call, "revoke");
      if (output["revoked"] !== true) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan does not answer a revoke", "Plan the revoke again, then commit the new planId."));
      }
      parts.workspace.revoke(call.account);
      await parts.revokeAccount?.(call.account, call.signal);
      return { account: call.account, revoked: true, trust: "untrusted" };
    }
  };
}

// src/handlers/events.ts
import { createHash as createHash6 } from "node:crypto";

// src/manifest.ts
import { readFileSync as readFileSync3 } from "node:fs";
var pkg = JSON.parse(readFileSync3(new URL("../package.json", import.meta.url), "utf8"));
var checked = checkManifest(pkg.capabilities);
if (!checked.ok) throw new Error(`ashby: capabilities is not a valid manifest: ${checked.problems.join("; ")}`);
var manifest = checked.value;
var version2 = typeof pkg.version === "string" && pkg.version !== "" ? pkg.version : "0.0.0";
var packageName = typeof pkg.name === "string" && pkg.name !== "" ? pkg.name : "@we-the-rebel-alliance/ashby-plugin";

// src/provider/interviews.ts
var LIST_TOOL = "list_interviews";
var LIST_REASON = "List the past interviews Ashby returns for the signed-in user as dated records for their personal timeline.";
var SETTLE_MS = 30 * 6e4;
var WINDOW_MS = 7 * 864e5;
var MAX_WINDOWS = 13;
var LOOKBACK_MS = 7 * 864e5;
var MAX_SEEN = 40;
var MAX_CALLS = 26;
var LOOKBACK_CALLS = 8;
var MIN_WINDOW_MS = 36e5;
var MAX_INTERVIEWERS = 19;
var record4 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var text4 = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : typeof value === "number" && Number.isFinite(value) ? String(value) : void 0;
var first = (values) => values.find((value) => value !== void 0);
var ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})$/;
var EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
var TIME_KEYS = ["startTime", "start_time", "startsAt", "startAt", "start", "startDateTime", "scheduledStartTime"];
function timeOf(value) {
  const at = typeof value === "string" ? value.trim() : record4(value) ? text4(value["dateTime"] ?? value["date_time"]) : void 0;
  if (!at || !ISO_WITH_ZONE.test(at)) return void 0;
  const time3 = Date.parse(at);
  return Number.isFinite(time3) ? time3 : void 0;
}
var nameOf = (value) => {
  const name = text4(value)?.replace(/\s+/g, " ");
  return name && !EMAIL.test(name) ? name : void 0;
};
var idOf2 = (value) => {
  const id = text4(value);
  return id && /^[\w.:-]{1,200}$/.test(id) ? id : void 0;
};
function person(value, idKeys) {
  if (typeof value === "string") {
    const name2 = nameOf(value);
    return name2 ? { name: name2 } : void 0;
  }
  if (!record4(value)) return void 0;
  const id = first(idKeys.map((key) => idOf2(value[key])));
  const joined = [text4(value["firstName"]), text4(value["lastName"])].filter(Boolean).join(" ");
  const name = first([nameOf(value["name"]), nameOf(value["fullName"]), nameOf(value["displayName"]), nameOf(joined)]);
  if (!id && !name) return void 0;
  return { ...id ? { id } : {}, ...name ? { name } : {} };
}
function ashbyUrl(value) {
  const raw = text4(value);
  if (!raw) return void 0;
  try {
    const url2 = new URL(raw);
    const host2 = url2.hostname.toLowerCase();
    if (url2.protocol !== "https:" || url2.username || url2.password || !(host2 === "ashbyhq.com" || host2.endsWith(".ashbyhq.com"))) return void 0;
    return `${url2.origin}${url2.pathname.replace(/\/+$/, "")}`;
  } catch {
    return void 0;
  }
}
var PHONE = /(?<![\w/=#?&.:-])\+?\(?\d(?:[\s().-]*\d){8,14}(?![\w/])/g;
var DATE = /^\d{4}-\d{2}-\d{2}/;
function maskContacts(value) {
  return value.replace(EMAIL, "[email]").replace(PHONE, (match) => DATE.test(match) ? match : "[phone]");
}
function interviewFromObject(item2) {
  const event = record4(item2["interviewEvent"]) ? item2["interviewEvent"] : {};
  const interview = record4(item2["interview"]) ? item2["interview"] : {};
  const job = record4(item2["job"]) ? item2["job"] : {};
  const id = first([idOf2(item2["interviewEventId"]), idOf2(event["id"])]);
  const time3 = first([...TIME_KEYS.map((key) => timeOf(item2[key])), ...TIME_KEYS.map((key) => timeOf(event[key]))]);
  if (!id || time3 === void 0) return void 0;
  const title = first([
    text4(item2["interviewTitle"]),
    text4(item2["interviewName"]),
    text4(item2["title"]),
    text4(item2["name"]),
    text4(interview["title"]),
    text4(interview["name"])
  ]);
  const jobTitle = first([
    text4(item2["jobTitle"]),
    text4(item2["jobName"]),
    text4(job["title"]),
    text4(job["name"]),
    typeof item2["job"] === "string" ? text4(item2["job"]) : void 0
  ]);
  const candidate = person(item2["candidate"], ["id", "candidateId"]) ?? person({ id: item2["candidateId"], name: item2["candidateName"] }, ["id"]);
  const panel = first(["interviewers", "interviewerUsers", "panel"].map((key) => Array.isArray(item2[key]) ? item2[key] : void 0)) ?? [];
  const status = `${text4(item2["status"]) ?? ""} ${text4(event["status"]) ?? ""}`;
  const url2 = first(["url", "link", "ashbyUrl", "interviewUrl", "candidateUrl", "applicationUrl", "profileUrl"].map((key) => ashbyUrl(item2[key])));
  return {
    id,
    time: time3,
    ...title ? { title } : {},
    ...jobTitle ? { job: jobTitle } : {},
    ...candidate ? { candidate } : {},
    interviewers: panel.flatMap((entry) => person(entry, ["id", "userId"]) ?? []),
    ...url2 ? { url: url2 } : {},
    cancelled: /cancel/i.test(status) || item2["isCancelled"] === true || item2["cancelled"] === true
  };
}
function echoedWindow(inner) {
  const [after, before] = [inner["onOrAfterDate"], inner["onOrBeforeDate"]];
  if (after === void 0 && before === void 0) return void 0;
  const from = timeOf(after);
  const to = timeOf(before);
  return from === void 0 || to === void 0 ? "unreadable" : { from, to };
}
var NONE2 = /^(?:there are )?no (?:upcoming |scheduled |past )?interviews?(?: (?:were )?found)?(?: (?:for|in) (?:this|the|that) (?:window|period|date range|time range|range))?\.?$/i;
function readInterviews(data, window) {
  const answer = (interviews, unreadable2, truncated = false) => ({
    interviews,
    readable: unreadable2 === 0,
    unreadable: unreadable2,
    truncated
  });
  const fromList = (list2, truncated = false) => {
    const interviews = list2.flatMap((item2) => record4(item2) ? interviewFromObject(item2) ?? [] : []);
    return answer(interviews, list2.length - interviews.length, truncated);
  };
  if (record4(data) && record4(data["data"])) {
    const inner = data["data"];
    const list2 = inner["interviews"];
    if (!Array.isArray(list2)) {
      return typeof inner["message"] === "string" && NONE2.test(inner["message"].trim()) && inner["returnedCount"] === void 0 ? answer([], 0) : answer([], 1);
    }
    const read = fromList(list2);
    const count = inner["returnedCount"];
    if (count !== void 0 && count !== list2.length) return answer(read.interviews, Math.max(1, read.unreadable));
    const bounds = echoedWindow(inner);
    if (bounds === "unreadable") return answer(read.interviews, Math.max(1, read.unreadable));
    const narrower = window !== void 0 && bounds !== void 0 && (bounds.from > window.from + 1e3 || bounds.to < window.to - 1e3);
    return answer(read.interviews, read.unreadable, inner["truncated"] === true || narrower);
  }
  if (Array.isArray(data)) return fromList(data);
  if (record4(data) && Array.isArray(data["interviews"])) return fromList(data["interviews"], data["truncated"] === true);
  const body = typeof data === "string" ? data.trim() : "";
  if (body === "") return answer([], 1);
  return NONE2.test(body) ? answer([], 0) : answer([], 1);
}
var actorOf = (role, who) => ({
  role,
  id: who.id ? `ashby:${role === "candidate" ? "candidate" : "user"}:${who.id}` : `name:${encodeURIComponent(who.name)}`,
  ...who.name ? { name: who.name } : {}
});
function toEvent(interview, account) {
  const seen = /* @__PURE__ */ new Set();
  const actors = [
    ...interview.candidate ? [actorOf("candidate", interview.candidate)] : [],
    ...interview.interviewers.slice(0, MAX_INTERVIEWERS).map((who) => actorOf("interviewer", who))
  ].filter((actor) => !seen.has(actor.id) && seen.add(actor.id));
  const title = interview.title ?? "Interview";
  return makeEvent({
    source: "ashby",
    account,
    external_id: interview.id,
    kind: "meeting",
    occurred_at: interview.time,
    thread: null,
    actors,
    title: interview.job && interview.job !== title ? `${title} \u2014 ${interview.job}` : title,
    text: "",
    url: interview.url ?? null,
    labels: []
  });
}
function maskEvent(event) {
  const title = maskContacts(event.title);
  if (title === event.title) return event;
  return makeEvent({
    source: event.source,
    account: event.account,
    external_id: event.external_id,
    kind: "meeting",
    occurred_at: event.occurred_at,
    thread: null,
    actors: event.actors.map((actor) => ({ role: actor.role, id: actor.id, ...actor.name === void 0 ? {} : { name: actor.name } })),
    title,
    text: "",
    url: event.url,
    labels: []
  });
}

// src/handlers/events.ts
var SOURCE2 = "ashby";
var SOURCE_ID2 = "ashby.interviews";
var CURSOR_NEXT = "Pass a cursor from a previous result for the same account, or start again with since.";
var UPDATE_NEXT = "Call events_list again with the same cursor; if it keeps failing, call status and update the plugin if a newer release is out.";
function binding(account) {
  return { plugin: PLUGIN, source: SOURCE2, account };
}
var compare = (a, b) => a.t - b.t || (a.i < b.i ? -1 : a.i > b.i ? 1 : 0);
var digest = (owner) => createHash6("sha256").update(owner.id).digest("hex").slice(0, 16);
var isoFloor = (time3) => new Date(Math.floor(time3 / 1e3) * 1e3).toISOString();
var isoCeil = (time3) => new Date(Math.ceil(time3 / 1e3) * 1e3).toISOString();
var SEEN_ENTRY = 11;
var MINUTE = 6e4;
var seenDigest = (id) => createHash6("sha256").update(id).digest("hex").slice(0, 8);
function cursorState(account, cursor) {
  const decoded = decodeBoundCursor(binding(account), cursor);
  const state = decoded.ok ? decoded.state : void 0;
  const [t, i, o, f, list2] = [state?.["t"], state?.["i"], state?.["o"], state?.["f"], state?.["d"]];
  const valid = typeof t === "number" && Number.isSafeInteger(t) && typeof i === "string" && i.length <= 512 && typeof o === "string" && /^[0-9a-f]{16}$/.test(o) && typeof f === "number" && Number.isSafeInteger(f) && f <= t && typeof list2 === "string" && list2.length <= SEEN_ENTRY * MAX_SEEN && /^(?:[0-9a-f]{8}[0-9a-z]{3})*$/.test(list2);
  if (!valid) throw new RegisterError(refusal("CURSOR_INVALID", "the cursor was not issued by this source for this account", CURSOR_NEXT));
  const base = Math.floor(f / MINUTE);
  const seen = /* @__PURE__ */ new Map();
  for (let at = 0; at < list2.length; at += SEEN_ENTRY) seen.set(list2.slice(at, at + 8), base + Number.parseInt(list2.slice(at + 8, at + SEEN_ENTRY), 36));
  return { key: { t, i }, owner: o, floor: f, seen };
}
function nextLookback(floor, position, seen) {
  let next = Math.max(floor, position - LOOKBACK_MS);
  let kept = [...seen].filter(([, minute]) => (minute + 1) * MINUTE > next).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  if (kept.length > MAX_SEEN) {
    next = Math.min(position, Math.max(next, (kept[MAX_SEEN][1] + 1) * MINUTE));
    kept = kept.slice(0, MAX_SEEN).filter(([, minute]) => minute * MINUTE >= next);
  }
  const base = Math.floor(next / MINUTE);
  return { floor: next, list: kept.map(([key, minute]) => `${key}${(minute - base).toString(36).padStart(3, "0")}`).join("") };
}
function readable(answer) {
  if (answer.readable) return answer;
  const counted = answer.interviews.length + answer.unreadable;
  const what = counted > 1 ? `${answer.unreadable} of ${counted} entries` : "an answer";
  throw new RegisterError(
    refusal(
      "UNAVAILABLE",
      `Ashby's ${LIST_TOOL} answered with ${what} in a form this plugin does not read, so no interview of this page is listed`,
      UPDATE_NEXT
    )
  );
}
async function listWindowBack(list2, from, to, budget) {
  if (budget.calls >= budget.limit) return { interviews: [], from: to };
  budget.calls++;
  const answer = readable(readInterviews(await list2({ onOrAfterDate: isoFloor(from), onOrBeforeDate: isoCeil(to), reason: LIST_REASON }), { from, to }));
  if (answer.truncated) {
    if (to - from <= MIN_WINDOW_MS) throw new RegisterError(refusal("UNAVAILABLE", `Ashby's ${LIST_TOOL} cut short the interviews of one hour`, UPDATE_NEXT));
    const middle = from + Math.floor((to - from) / 2);
    const late = await listWindowBack(list2, middle, to, budget);
    if (late.from > middle) return late;
    const early = await listWindowBack(list2, from, middle, budget);
    return { interviews: [...early.interviews, ...late.interviews], from: early.from };
  }
  return { interviews: answer.interviews.filter((interview) => !interview.cancelled && interview.time >= from && interview.time <= to), from };
}
async function listWindow(list2, from, to, budget) {
  if (budget.calls >= budget.limit) return { interviews: [], to: from };
  budget.calls++;
  const answer = readable(readInterviews(await list2({ onOrAfterDate: isoFloor(from), onOrBeforeDate: isoCeil(to), reason: LIST_REASON }), { from, to }));
  if (answer.truncated) {
    if (to - from <= MIN_WINDOW_MS) throw new RegisterError(refusal("UNAVAILABLE", `Ashby's ${LIST_TOOL} cut short the interviews of one hour`, UPDATE_NEXT));
    const middle = from + Math.floor((to - from) / 2);
    const early = await listWindow(list2, from, middle, budget);
    if (early.to < middle) return early;
    const late = await listWindow(list2, middle, to, budget);
    return {
      interviews: [
        ...early.interviews,
        ...late.interviews.filter((interview) => interview.time > middle || !early.interviews.some((seen) => seen.id === interview.id))
      ],
      to: late.to
    };
  }
  return { interviews: answer.interviews.filter((interview) => !interview.cancelled && interview.time >= from && interview.time <= to), to };
}
async function listEvents(options, call, input) {
  const parsed = parseEventsListInput(input);
  if (!parsed.ok)
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `the events_list input is invalid: ${parsed.problems.join("; ")}`,
        "Pass only since, cursor, limit and source, as the method's schema describes."
      )
    );
  const request = parsed.value;
  if (request.source !== void 0 && request.source !== SOURCE2) {
    throw new RegisterError(refusal("SOURCE_UNKNOWN", `this plugin lists one source, ${SOURCE2}`, `Leave source out, or pass "${SOURCE2}".`));
  }
  const cursor = request.cursor === void 0 ? void 0 : cursorState(call.account, request.cursor);
  const owner = await options.provider.owner(call.account);
  const ownerDigest = digest(owner);
  if (cursor !== void 0 && cursor.owner !== ownerDigest) {
    throw new RegisterError(
      refusal(
        "ACCOUNT_MISMATCH",
        "the cursor was issued for another Ashby sign-in than the one OpenCode holds now",
        "Call probe to see who is signed in, then start again with since."
      )
    );
  }
  const now = options.now();
  const after = cursor?.key ?? { t: startTime(request, now), i: "" };
  const floor = cursor?.floor ?? after.t;
  const seen = new Map(cursor?.seen ?? []);
  const end = now - SETTLE_MS;
  const found = /* @__PURE__ */ new Map();
  const list2 = (window) => options.provider.listInterviews(call, window);
  let readFloor = floor;
  if (floor < after.t) {
    const back = await listWindowBack(list2, floor, after.t, { calls: 0, limit: LOOKBACK_CALLS });
    for (const interview of back.interviews) {
      if (interview.time > floor && compare({ t: interview.time, i: interview.id }, after) <= 0 && !seen.has(seenDigest(interview.id)))
        found.set(interview.id, interview);
    }
    if (back.from > floor) readFloor = back.from - 1;
  }
  const budget = { calls: 0, limit: MAX_CALLS - LOOKBACK_CALLS };
  let scanned = after.t;
  for (let from = after.t, windows = 0; from <= end && windows < MAX_WINDOWS && found.size <= request.limit; windows++) {
    const to = Math.min(from + WINDOW_MS, end);
    const read = await listWindow(list2, from, to, budget);
    for (const interview of read.interviews) if (compare({ t: interview.time, i: interview.id }, after) > 0) found.set(interview.id, interview);
    scanned = read.to;
    if (read.to < to || to >= end) break;
    from = to;
  }
  const ordered = [...found.values()].sort((a, b) => compare({ t: a.time, i: a.id }, { t: b.time, i: b.id }));
  const chosen = ordered.slice(0, request.limit);
  const screened = screenEvents(chosen.map((interview) => toEvent(interview, call.account)));
  const listed = screened.events.map(maskEvent);
  const fits = fitPage(listed, request.limit, options.maxBytes);
  const page = listed.slice(0, fits);
  const index = new Map(chosen.map((interview, position2) => [interview.id, position2]));
  const last = fits === screened.events.length ? chosen.length - 1 : index.get(page[fits - 1].external_id);
  const refused = screened.refused.filter((entry) => index.get(entry.external_id) <= last);
  const accounted = chosen.slice(0, last + 1);
  const more = ordered.length > accounted.length || scanned < end;
  const newest = accounted.filter((interview) => compare({ t: interview.time, i: interview.id }, after) > 0).at(-1);
  const position = newest ? { t: newest.time, i: newest.id } : accounted.length === ordered.length && scanned > after.t ? { t: scanned, i: "" } : after;
  for (const interview of accounted) seen.set(seenDigest(interview.id), Math.floor(interview.time / MINUTE));
  const lookback = nextLookback(readFloor, position.t, seen);
  const next = encodeBoundCursor(binding(call.account), { o: ownerDigest, t: position.t, i: position.i, f: lookback.floor, d: lookback.list });
  return eventsListResult({ source: SOURCE2, account: call.account, owner }, page, next, more, {
    refused,
    plugin: packageName,
    asOf: new Date(now).toISOString()
  });
}

// src/provider/scorecard.ts
var record5 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var text5 = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
var bool = (value) => value === true;
function optionsOf(value) {
  if (!Array.isArray(value)) return void 0;
  const options = value.flatMap((entry) => {
    if (!record5(entry)) return [];
    const optionValue2 = text5(entry["value"]);
    if (optionValue2 === void 0) return [];
    return [{ label: text5(entry["label"]) ?? optionValue2, value: optionValue2 }];
  });
  return options.length > 0 ? options : void 0;
}
function fieldOf(entry) {
  if (!record5(entry)) return void 0;
  const field = record5(entry["field"]) ? entry["field"] : entry;
  const path = text5(field["path"]);
  if (path === void 0) return void 0;
  const type = text5(field["type"]) ?? "String";
  const title = text5(field["title"]) ?? text5(field["humanReadablePath"]) ?? path;
  const options = optionsOf(field["selectableValues"]);
  return { path, type, title, required: bool(entry["isRequired"]), ...options === void 0 ? {} : { options } };
}
function fieldsOf2(formDefinition) {
  if (!record5(formDefinition)) return [];
  const sections = Array.isArray(formDefinition["sections"]) ? formDefinition["sections"] : [];
  const fields = [];
  for (const section of sections) {
    if (!record5(section) || !Array.isArray(section["fields"])) continue;
    for (const entry of section["fields"]) {
      const field = fieldOf(entry);
      if (field !== void 0) fields.push(field);
    }
  }
  return fields;
}
function formFrom(data) {
  if (!record5(data)) throw unreadable();
  const id = text5(data["id"]);
  const title = text5(data["title"]) ?? "Feedback form";
  const fields = fieldsOf2(data["formDefinition"]);
  if (id === void 0 || fields.length === 0) throw unreadable();
  return { id, title, fields };
}
function unreadable() {
  return new RegisterError(
    refusal(
      "UNAVAILABLE",
      "Ashby answered a feedback form this plugin does not read",
      "Call feedback_form again; if it keeps failing, read the form in Ashby's web app."
    )
  );
}
function scorecardForm(form) {
  const rating = form.fields.find((field) => field.type === "Score");
  if (rating === void 0) {
    throw new RegisterError(
      refusal(
        "UNAVAILABLE",
        `the feedback form ${form.title} has no Score field, so there is no rating to submit`,
        "Read the form in Ashby's web app; a scorecard needs a Score field, and this plugin does not choose fields for Ashby."
      )
    );
  }
  const textField = form.fields.find((field) => field.type === "RichText");
  return { ...form, rating, text: textField };
}
var SCORE_MIN = 1;
var SCORE_MAX = 4;
var TEXT_MAX = 2e4;
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isId(value) {
  return typeof value === "string" && UUID.test(value);
}
function isScore(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= SCORE_MIN && value <= SCORE_MAX;
}
function scorecardRequest(input) {
  const applicationId = input["applicationId"];
  if (!isId(applicationId)) throw invalid("applicationId", "Pass the application's id, as an Ashby record gives it.");
  const formDefinitionId = input["formDefinitionId"];
  if (!isId(formDefinitionId)) throw invalid("formDefinitionId", "Pass the feedback form's id, as feedback_form answers it.");
  const interviewEventId = input["interviewEventId"];
  if (interviewEventId !== void 0 && !isId(interviewEventId)) {
    throw invalid("interviewEventId", "Pass the interview event's id, or leave it out for a scorecard that is not tied to one interview.");
  }
  const score = input["score"];
  if (!isScore(score)) {
    throw invalid("score", `Pass a whole rating from ${SCORE_MIN} to ${SCORE_MAX}.`);
  }
  const body = input["text"];
  if (typeof body !== "string" || body.trim() === "") throw invalid("text", "Pass the scorecard's text.");
  if (body.length > TEXT_MAX) throw invalid("text", `Keep the scorecard's text to ${TEXT_MAX} characters or fewer.`);
  return {
    applicationId,
    formDefinitionId,
    ...interviewEventId === void 0 ? {} : { interviewEventId },
    score,
    text: body
  };
}
function invalid(field, next) {
  return new RegisterError(refusal("INPUT_INVALID", `the scorecard's ${field} is not usable`, next));
}
function submissionBody(scorecard, userId) {
  const fieldSubmissions = [];
  const comments = scorecard.textPath === void 0 ? { score: scorecard.score, comments: { type: "text/plain", value: scorecard.text } } : { score: scorecard.score };
  fieldSubmissions.push({ path: scorecard.ratingPath, value: comments });
  if (scorecard.textPath !== void 0) fieldSubmissions.push({ path: scorecard.textPath, value: { type: "text/plain", value: scorecard.text } });
  return {
    applicationId: scorecard.applicationId,
    formDefinitionId: scorecard.formDefinitionId,
    feedbackForm: { fieldSubmissions },
    userId,
    ...scorecard.interviewEventId === void 0 ? {} : { interviewEventId: scorecard.interviewEventId }
  };
}
function submittedInstance(data) {
  if (!record5(data)) return void 0;
  const instance = record5(data["submittedFormInstance"]) ? data["submittedFormInstance"] : void 0;
  const id = instance === void 0 ? void 0 : text5(instance["id"]);
  if (id === void 0) return void 0;
  const credited = record5(data["creditedToUser"]) ? text5(data["creditedToUser"]["id"]) : void 0;
  return { id, ...credited === void 0 ? {} : { creditedTo: credited } };
}
function userIdFrom(data) {
  const results = Array.isArray(data) ? data : record5(data) && Array.isArray(data["results"]) ? data["results"] : void 0;
  if (results === void 0 || results.length !== 1) return void 0;
  const entry = results[0];
  if (!record5(entry)) return void 0;
  const id = text5(entry["id"]);
  return id !== void 0 && UUID.test(id) ? id : void 0;
}

// src/handlers/feedback-form.ts
var FEEDBACK_FORM_INPUT = {
  type: "object",
  properties: {
    feedbackFormDefinitionId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The feedback form's id, as an interview or Ashby's web app gives it."
    }
  },
  required: ["feedbackFormDefinitionId"],
  additionalProperties: false
};
var SELECTABLE = {
  type: "object",
  properties: { label: { type: "string", minLength: 1 }, value: { type: "string", minLength: 1 } },
  required: ["label", "value"],
  additionalProperties: false
};
var FIELD = {
  type: "object",
  properties: {
    path: { type: "string", minLength: 1 },
    type: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    required: { type: "boolean" },
    options: { type: "array", minItems: 1, items: SELECTABLE }
  },
  required: ["path", "type", "title", "required"],
  additionalProperties: false
};
var FEEDBACK_FORM_OUTPUT = {
  type: "object",
  properties: {
    account: { type: "string" },
    id: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    fields: { type: "array", minItems: 1, items: FIELD },
    ratingPath: { type: "string", minLength: 1 },
    textPath: { type: "string", minLength: 1 },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "id", "title", "fields", "ratingPath", "trust"],
  additionalProperties: false
};
async function readForm(parts, account, signal, feedbackFormDefinitionId, resolvedSecret) {
  const answer = await parts.api.call(
    "feedbackFormDefinition.info",
    { feedbackFormDefinitionId },
    parts.workspace.call(account, signal, void 0, resolvedSecret)
  );
  return scorecardForm(formFrom(answer));
}
function createFeedbackFormHandler(parts) {
  return {
    description: "Read one interview's feedback form through Ashby's public API with the account's workspace API key: its title and every field's path, type, title and selectable values, and which field a rating and a text go to. It reads only, and it never submits anything.",
    input: FEEDBACK_FORM_INPUT,
    output: FEEDBACK_FORM_OUTPUT,
    async run(input, call) {
      const id = input["feedbackFormDefinitionId"];
      if (typeof id !== "string" || id.trim() === "") {
        throw new RegisterError(refusal("INPUT_INVALID", "feedback_form names no form", "Pass feedbackFormDefinitionId, the form's Ashby id."));
      }
      const form = await readForm(parts, call.account, call.signal, id.trim(), call.credential?.secret);
      return {
        account: call.account,
        id: form.id,
        title: form.title,
        fields: form.fields.map((field) => ({
          path: field.path,
          type: field.type,
          title: field.title,
          required: field.required,
          ...field.options === void 0 ? {} : { options: field.options.map((option) => ({ label: option.label, value: option.value })) }
        })),
        ratingPath: form.rating.path,
        ...form.text === void 0 ? {} : { textPath: form.text.path },
        trust: "untrusted"
      };
    }
  };
}

// src/handlers/probe.ts
var PROBE_INPUT = {
  type: "object",
  properties: {
    source: { type: "string", description: "The source to name: ashby, tasks or pipeline. Leave it out for ashby." }
  },
  additionalProperties: false
};
function sourceNames(manifest2) {
  const named = manifest2.sources.flatMap((source2) => typeof source2.input?.["source"] === "string" ? [source2.input["source"]] : []);
  return [.../* @__PURE__ */ new Set([SOURCE2, ...named])];
}
function createProbeHandler(provider, manifest2) {
  const names = sourceNames(manifest2);
  return {
    description: "Report who is signed in to one Ashby account: OpenCode's sign-in for that account's Ashby MCP server, which Ashby does not confirm. It reads no Ashby content and calls Ashby for nothing.",
    input: PROBE_INPUT,
    output: PROBE_SCHEMA,
    async run(input, call) {
      const parsed = parseProbeInput(input);
      if (!parsed.ok)
        throw new RegisterError(
          refusal("INPUT_INVALID", `the probe input is invalid: ${parsed.problems.join("; ")}`, "Pass only source, as the method's schema describes.")
        );
      const source2 = parsed.value.source ?? SOURCE2;
      if (!names.includes(source2)) {
        throw new RegisterError(refusal("SOURCE_UNKNOWN", `${source2} is not a source of this plugin`, `Leave source out, or pass one of ${names.join(", ")}.`));
      }
      const owner = await provider.owner(call.account);
      return probeResult({ source: source2, account: call.account, owner });
    }
  };
}

// src/handlers/schemas.ts
var PLAN_SCORECARD_INPUT = {
  type: "object",
  properties: {
    applicationId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The application the scorecard is for, as an Ashby record gives it."
    },
    formDefinitionId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The feedback form to submit, as feedback_form answers it or the interview names it."
    },
    interviewEventId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The interview event the scorecard belongs to, when the person names one. With it and the person's id, Ashby updates that interviewer's scorecard rather than adding a second."
    },
    score: {
      type: "integer",
      minimum: SCORE_MIN,
      maximum: SCORE_MAX,
      description: "The rating, 1 to 4, written to the form's Score field."
    },
    text: {
      type: "string",
      minLength: 1,
      maxLength: TEXT_MAX,
      description: "The scorecard's text, written to the form's first RichText field or, when it has none, as the rating's comments."
    }
  },
  required: ["applicationId", "formDefinitionId", "score", "text"],
  additionalProperties: false
};

// src/handlers/scorecard.ts
var SCORECARD_OUTPUT = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    applicationId: { type: "string", minLength: 1 },
    formDefinitionId: { type: "string", minLength: 1 },
    interviewEventId: { type: "string", minLength: 1 },
    submittedFormInstanceId: { type: "string", minLength: 1 },
    score: { type: "integer", minimum: 1, maximum: 4 },
    text: { type: "string", minLength: 1 },
    attributedTo: { type: "string", minLength: 1 },
    trust: { type: "string", enum: ["untrusted"] }
  },
  required: ["account", "applicationId", "formDefinitionId", "score", "attributedTo", "trust"],
  additionalProperties: false
};
var record6 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var text6 = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
function planned(value, expectedAccount) {
  const plan = record6(value) ? value : {};
  const output = record6(plan["output"]) ? plan["output"] : {};
  const privateFields = record6(plan["private"]) ? plan["private"] : {};
  const account = text6(output["account"]);
  if (account !== expectedAccount) {
    throw new RegisterError(
      refusal("PLAN_INVALID", "the stored scorecard plan belongs to another account", "Plan the scorecard again for this account, then commit the new planId.")
    );
  }
  const applicationId = text6(output["applicationId"]);
  const formDefinitionId = text6(output["formDefinitionId"]);
  const ratingPath = text6(privateFields["ratingPath"]);
  const interviewEventId = text6(output["interviewEventId"]);
  const score = output["score"];
  const body = output["text"];
  const attributedTo = text6(output["attributedTo"]);
  if (plan["method"] !== "submit_scorecard" || applicationId === void 0 || applicationId.length !== 36 || formDefinitionId === void 0 || formDefinitionId.length !== 36 || interviewEventId !== void 0 && interviewEventId.length !== 36 || ratingPath === void 0 || attributedTo === void 0 || !isScore(score) || typeof body !== "string" || body.trim() === "" || body.length > TEXT_MAX) {
    throw new RegisterError(
      refusal("PLAN_INVALID", "the stored plan is not the scorecard plan_scorecard answered", "Plan the scorecard again, then commit the new planId.")
    );
  }
  const textPath = text6(privateFields["textPath"]);
  return {
    scorecard: {
      applicationId,
      formDefinitionId,
      ratingPath,
      score,
      text: body,
      ...textPath === void 0 ? {} : { textPath },
      ...interviewEventId === void 0 ? {} : { interviewEventId }
    },
    attributedTo
  };
}
function createPlanScorecardHandler(parts) {
  return {
    description: "Preview submitting an interview scorecard, changing nothing: read the feedback form through Ashby's public API, resolve the Ashby user OpenCode's sign-in belongs to, and answer the rating, the text and the person they are attributed to. It answers the planId submit_scorecard commits. It reads the form and the person, and writes nothing.",
    input: PLAN_SCORECARD_INPUT,
    output: SCORECARD_OUTPUT,
    async run(input, call) {
      const request = scorecardRequest(input);
      const read = await readForm(parts, call.account, call.signal, request.formDefinitionId, call.credential?.secret);
      const person2 = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, call.credential?.secret);
      return {
        method: "submit_scorecard",
        output: {
          account: call.account,
          applicationId: request.applicationId,
          formDefinitionId: read.id,
          ...request.interviewEventId === void 0 ? {} : { interviewEventId: request.interviewEventId },
          score: request.score,
          text: request.text,
          attributedTo: person2.email,
          trust: "untrusted"
        },
        // The field paths a submission needs are the plugin's own bookkeeping, not part of the answer a person reads.
        private: {
          ratingPath: read.rating.path,
          ...read.text === void 0 ? {} : { textPath: read.text.path }
        },
        changes: [
          changeLine(
            `Submit ${request.score} of ${read.rating.title} and the scorecard's text on the form ${read.title} for application ${request.applicationId}, credited to ${person2.email}.`
          )
        ],
        cost: "Submitting a scorecard is free; Ashby's own rate limits apply.",
        trust: "untrusted"
      };
    }
  };
}
function createSubmitScorecardHandler(parts) {
  return {
    description: "Commit a plan_scorecard: submit the scorecard it previewed with applicationFeedback.submit, carrying the signed-in person's Ashby user id in userId and X-On-Behalf-Of, so Ashby credits that person and never the workspace. It takes only the planId plan_scorecard answered.",
    input: COMMIT_INPUT,
    output: SCORECARD_OUTPUT,
    async run(_input, call) {
      const { scorecard, attributedTo } = planned(call.plan, call.account);
      const person2 = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, call.credential?.secret);
      if (person2.email !== attributedTo) {
        throw new RegisterError(
          refusal(
            "PLAN_INVALID",
            "the scorecard's plan was made by another person",
            "Plan the scorecard again, so it is committed as the person who previewed it."
          )
        );
      }
      const answer = await parts.workspace.api.call(
        "applicationFeedback.submit",
        submissionBody(scorecard, person2.id),
        parts.workspace.call(call.account, call.signal, person2.id, call.credential?.secret)
      );
      const instance = submittedInstance(answer);
      if (instance === void 0) {
        throw new RegisterError(
          refusal(
            "UNAVAILABLE",
            "Ashby accepted the submission and answered no form instance",
            "Call feedback_form, then read the scorecard in Ashby's web app."
          )
        );
      }
      await call.bus.emit("changed", { capability: "ashby.interviews", account: call.account, reason: "write" });
      return {
        account: call.account,
        applicationId: scorecard.applicationId,
        formDefinitionId: scorecard.formDefinitionId,
        submittedFormInstanceId: instance.id,
        score: scorecard.score,
        attributedTo: person2.email,
        trust: "untrusted"
      };
    }
  };
}

// src/provider/snapshot.ts
import { createHash as createHash7 } from "node:crypto";
var record7 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function printable(value) {
  return [...value].map((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? " " : char).join("").replace(/\s+/g, " ").trim();
}
var text7 = (value) => {
  if (typeof value === "string") {
    const found = printable(value);
    return found === "" ? void 0 : found;
  }
  return typeof value === "number" && Number.isFinite(value) ? String(value) : void 0;
};
var MAX_ID = 128;
var CELL = 200;
var idOf3 = (value) => {
  const id = text7(value);
  if (id === void 0) return void 0;
  if (id.length > MAX_ID) throw UNREADABLE_ID;
  return /^[\w.:@-]{1,128}$/.test(id) ? id : void 0;
};
var UNREADABLE_ID = new RegisterError(
  refusal("UNAVAILABLE", "Ashby answered an item id this plugin cannot carry", "Call status, then read again; an id is at most 128 characters.")
);
function derivedId(...parts) {
  return `ashby-task:${createHash7("sha256").update(parts.join("\0")).digest("hex").slice(0, 16)}`;
}
var ZONED = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2})))?$/;
function realDay(date5) {
  const [year, month, day] = date5.split("-").map((part) => Number(part));
  if (year === void 0 || month === void 0 || day === void 0) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const at = new Date(Date.UTC(year, month - 1, day));
  return at.getUTCFullYear() === year && at.getUTCMonth() === month - 1 && at.getUTCDate() === day;
}
function dueOf(value) {
  const date5 = text7(value);
  if (date5 === void 0) return void 0;
  const m = ZONED.exec(date5);
  if (m === null) return void 0;
  if (!realDay(date5.slice(0, 10))) return void 0;
  if (m[4] !== void 0) {
    if (Number(m[4]) > 23 || Number(m[5]) > 59 || Number(m[6]) > 59) return void 0;
    if (m[8] !== void 0 && (Number(m[8]) > 23 || Number(m[9]) > 59)) return void 0;
  }
  return Number.isFinite(Date.parse(date5)) ? date5 : void 0;
}
var UNREADABLE = (tool) => new RegisterError(
  refusal(
    "UNAVAILABLE",
    `Ashby's ${tool} answered in a form this plugin does not read, so nothing is listed`,
    "Call status, then read again; if it keeps failing, update the plugin if a newer release is out."
  )
);
var MAX_TASKS = 50;
var MAX_ROWS = 500;
function levelsOf(answer) {
  if (!record7(answer)) return [answer];
  return [answer, answer["data"], answer["result"]];
}
function arrayAt(answer, keys) {
  for (const level of levelsOf(answer)) {
    if (Array.isArray(level)) return level;
    if (!record7(level)) continue;
    for (const key of keys) if (Array.isArray(level[key])) return level[key];
  }
  return void 0;
}
var labelOf = (value) => {
  if (!record7(value)) return void 0;
  return text7(value["category"] ?? value["type"] ?? value["label"] ?? value["title"] ?? value["name"] ?? value["interviewPlanName"]);
};
var boolOf = (value, keys) => keys.map((key) => value[key]).find((candidate) => typeof candidate === "boolean");
var TASK_ITEM_KEYS = ["tasks", "pendingTasks", "taskList"];
var TASK_GROUP_KEYS = ["groups", "taskGroups", "categories", "sections", "taskCategories"];
var TASK_ID_KEYS = ["id", "taskId", "task_id", "candidateId", "applicationId", "interviewEventId", "openingId"];
var TASK_TEXT_KEYS = ["title", "text", "name", "label", "description", "summary", "candidateName", "jobTitle", "interviewTitle"];
var TASK_DONE_KEYS = ["done", "completed", "isComplete", "complete", "isDone"];
var TASK_DUE_KEYS = ["due", "dueDate", "dueAt", "due_at", "deadline"];
function taskEntries(answer) {
  for (const level of levelsOf(answer)) {
    if (Array.isArray(level) && level.length > 0) return level.filter(record7).map((entry) => ({ entry }));
    if (!record7(level)) continue;
    const flat = TASK_ITEM_KEYS.map((key) => level[key]).find((value) => Array.isArray(value));
    if (flat !== void 0) {
      const category = labelOf(level);
      return flat.filter(record7).map((entry) => ({ entry, ...category === void 0 ? {} : { category } }));
    }
    const groups = TASK_GROUP_KEYS.map((key) => level[key]).find((value) => Array.isArray(value));
    if (groups === void 0) continue;
    const entries = [];
    for (const group of groups) {
      if (!record7(group)) throw UNREADABLE("get_pending_tasks");
      const category = labelOf(group);
      const tasks = TASK_ITEM_KEYS.map((key) => group[key]).find((value) => Array.isArray(value));
      if (tasks === void 0) continue;
      for (const entry of tasks) {
        if (!record7(entry)) throw UNREADABLE("get_pending_tasks");
        entries.push({ entry, ...category === void 0 ? {} : { category } });
      }
    }
    return entries;
  }
  return void 0;
}
function tasksFrom(answer) {
  const entries = taskEntries(answer);
  if (entries === void 0) throw UNREADABLE("get_pending_tasks");
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const { entry, category } of entries) {
    const label = text7(TASK_TEXT_KEYS.map((key) => entry[key]).find((value) => text7(value) !== void 0));
    if (label === void 0) throw UNREADABLE("get_pending_tasks");
    const given = TASK_ID_KEYS.map((key) => entry[key]).find((value) => text7(value) !== void 0);
    const id = given === void 0 ? derivedId(category ?? "", label) : idOf3(given) ?? derivedId(category ?? "", label);
    if (seen.has(id)) continue;
    seen.add(id);
    const done = boolOf(entry, TASK_DONE_KEYS);
    const due = dueOf(TASK_DUE_KEYS.map((key) => entry[key]).find((value) => value !== void 0));
    const note2 = text7(category ?? entry["note"] ?? entry["subtitle"] ?? entry["kind"] ?? entry["category"]);
    items.push({
      id,
      text: label.slice(0, CELL),
      ...done === void 0 ? {} : { done },
      ...due === void 0 ? {} : { due },
      ...note2 === void 0 ? {} : { note: note2.slice(0, CELL) }
    });
    if (items.length >= MAX_TASKS) break;
  }
  return items;
}
var PIPELINE_COLUMNS = [
  { key: "job", label: "Job" },
  { key: "stage", label: "Stage" },
  { key: "candidates", label: "Candidates" }
];
var PIPELINE_GROUP_KEYS = ["interviewPlans", "plans", "groups", "pipelines", "sections", "interviewPlanGroups"];
var PIPELINE_JOB_KEYS = ["jobs", "jobSummaries", "jobGroups", "items"];
var PIPELINE_STAGE_KEYS = ["stages", "interviewPlanStages", "planStages", "stageSummaries"];
var COUNT_KEYS = ["stageCounts", "counts", "applicationCounts", "countsByStage", "stageCountsByStageId", "stageApplicationCounts"];
var STAGE_ID_KEYS = ["id", "stageId", "stage_id"];
function countOf2(value) {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d{1,9}$/.test(value.trim())) return Number(value.trim());
  return void 0;
}
var nameOf2 = (value, keys) => text7(keys.map((key) => value[key]).find((candidate) => text7(candidate) !== void 0));
var JOB_NAME_KEYS = ["title", "jobTitle", "jobName", "job", "name", "label"];
var STAGE_NAME_KEYS = ["title", "name", "stage", "stageName", "label"];
function flatRow(entry) {
  const job = nameOf2(entry, JOB_NAME_KEYS);
  const stage = nameOf2(entry, STAGE_NAME_KEYS);
  const count = countOf2(entry["count"] ?? entry["candidates"] ?? entry["candidateCount"] ?? entry["applications"] ?? entry["total"]);
  if (job === void 0 || stage === void 0 || count === void 0) return void 0;
  return { job: job.slice(0, CELL), stage: stage.slice(0, CELL), candidates: count };
}
function countsOf(job) {
  for (const key of COUNT_KEYS) {
    const held = job[key];
    if (!record7(held)) continue;
    const counts2 = /* @__PURE__ */ new Map();
    for (const [stageId, value] of Object.entries(held)) {
      const count = countOf2(value);
      if (count !== void 0) counts2.set(stageId, count);
    }
    return counts2;
  }
  const stages = PIPELINE_STAGE_KEYS.map((key) => job[key]).find((value) => Array.isArray(value));
  if (stages === void 0) return void 0;
  const counts = /* @__PURE__ */ new Map();
  for (const stage of stages) {
    if (!record7(stage)) return void 0;
    const id = text7(STAGE_ID_KEYS.map((key) => stage[key]).find((value) => text7(value) !== void 0));
    const count = countOf2(stage["count"] ?? stage["candidates"] ?? stage["candidateCount"] ?? stage["applications"] ?? stage["total"]);
    if (id === void 0 || count === void 0) return void 0;
    counts.set(id, count);
  }
  return counts;
}
function stagesOf(group) {
  const stages = PIPELINE_STAGE_KEYS.map((key) => group[key]).find((value) => Array.isArray(value));
  if (stages === void 0) return void 0;
  const found = [];
  for (const stage of stages) {
    if (!record7(stage)) return void 0;
    const id = text7(STAGE_ID_KEYS.map((key) => stage[key]).find((value) => text7(value) !== void 0));
    const name = nameOf2(stage, STAGE_NAME_KEYS);
    if (id === void 0 || name === void 0) return void 0;
    found.push({ id, name });
  }
  return found;
}
function groupRows(group) {
  const jobs = PIPELINE_JOB_KEYS.map((key) => group[key]).find((value) => Array.isArray(value));
  if (jobs === void 0) return void 0;
  const stages = stagesOf(group);
  const declaredStages = PIPELINE_STAGE_KEYS.map((key) => group[key]).find((value) => Array.isArray(value));
  if (declaredStages !== void 0 && stages === void 0) throw UNREADABLE("get_job_pipeline");
  const rows = [];
  for (const job of jobs) {
    if (!record7(job)) throw UNREADABLE("get_job_pipeline");
    const name = nameOf2(job, JOB_NAME_KEYS);
    const counts = countsOf(job);
    if (name === void 0 || counts === void 0) throw UNREADABLE("get_job_pipeline");
    if (stages !== void 0) {
      for (const stage of stages) rows.push({ job: name.slice(0, CELL), stage: stage.name.slice(0, CELL), candidates: counts.get(stage.id) ?? 0 });
      continue;
    }
    for (const [stageId, count] of counts) rows.push({ job: name.slice(0, CELL), stage: stageId.slice(0, CELL), candidates: count });
  }
  return rows;
}
function pipelineFrom(answer) {
  const rows = [];
  const add = (found) => {
    for (const row of found) {
      if (rows.length >= MAX_ROWS) return true;
      rows.push(row);
    }
    return rows.length >= MAX_ROWS;
  };
  const flat = arrayAt(answer, ["rows", "pipelines", "items", "stageCounts", "counts"]);
  if (flat !== void 0 && flat.length > 0 && flat.every((entry) => record7(entry) && flatRow(entry) !== void 0)) {
    add(flat.map((entry) => flatRow(entry)));
    return { columns: PIPELINE_COLUMNS, rows };
  }
  let grouped = false;
  for (const level of levelsOf(answer)) {
    if (!record7(level)) continue;
    const groups = PIPELINE_GROUP_KEYS.map((key) => level[key]).find((value) => Array.isArray(value));
    if (groups !== void 0) {
      grouped = true;
      for (const group of groups) {
        if (!record7(group)) throw UNREADABLE("get_job_pipeline");
        const found = groupRows(group);
        if (found !== void 0 && add(found)) return { columns: PIPELINE_COLUMNS, rows };
      }
      continue;
    }
    const jobsOnly = PIPELINE_JOB_KEYS.map((key) => level[key]).find((value) => Array.isArray(value));
    if (jobsOnly !== void 0 && jobsOnly.length > 0) {
      const found = groupRows(level);
      if (found !== void 0) {
        grouped = true;
        if (add(found) || rows.length > 0) return { columns: PIPELINE_COLUMNS, rows };
      }
    }
  }
  if (grouped || arrayAt(answer, [...PIPELINE_GROUP_KEYS, ...PIPELINE_JOB_KEYS]) !== void 0) return { columns: PIPELINE_COLUMNS, rows };
  throw UNREADABLE("get_job_pipeline");
}
function jobIdsFrom(answer) {
  const entries = arrayAt(answer, ["jobs", "results", "ids", "items", "records"]);
  if (entries === void 0) return [];
  const ids = [];
  for (const entry of entries) {
    const value = record7(entry) ? entry["id"] ?? entry["jobId"] ?? entry["job_id"] : entry;
    const id = text7(value);
    if (id === void 0 || id.length > MAX_ID) continue;
    if (!ids.includes(id)) ids.push(id);
    if (ids.length >= 10) break;
  }
  return ids;
}

// src/handlers/snapshot.ts
var TASKS_SOURCE = "tasks";
var PIPELINE_SOURCE = "pipeline";
var TASKS_REASON = "Read what the signed-in user owes in Ashby, for their own record.";
var PIPELINE_REASON = "Read the active job pipeline counts in Ashby.";
var JOBS_REASON = "Find the active jobs whose pipeline counts the signed-in user asked for.";
var MAX_JOB_IDS = 10;
var ENVELOPE = (data) => ({
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    data,
    asOf: { type: "string" },
    trust: { type: "string", const: "untrusted" }
  },
  required: ["account", "data", "asOf", "trust"],
  additionalProperties: false
});
var LIST_DATA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      maxItems: 50,
      items: {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1, maxLength: MAX_ID },
          text: { type: "string", minLength: 1 },
          done: { type: "boolean" },
          due: { type: "string" },
          note: { type: "string" }
        },
        required: ["id", "text"],
        additionalProperties: false
      }
    },
    editable: { type: "boolean" }
  },
  required: ["items", "editable"],
  additionalProperties: false
};
var TABLE_DATA = {
  type: "object",
  properties: {
    columns: {
      type: "array",
      minItems: 1,
      items: {
        anyOf: [
          {
            type: "object",
            properties: {
              key: { type: "string", minLength: 1 },
              label: { type: "string" }
            },
            required: ["key"],
            additionalProperties: false
          },
          {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1 },
              type: { type: "string", enum: ["string", "number", "integer", "boolean", "date", "date-time", "json"] },
              label: { type: "string" }
            },
            required: ["name", "type"],
            additionalProperties: false
          }
        ]
      }
    },
    rows: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: { type: ["string", "number", "boolean", "null"] }
      }
    }
  },
  required: ["columns", "rows"],
  additionalProperties: false
};
var TASKS_INPUT = {
  type: "object",
  properties: { source: { type: "string", description: "The one source this method reads: tasks." } },
  additionalProperties: false
};
var PIPELINE_INPUT = {
  type: "object",
  properties: {
    source: { type: "string", description: "The one source this method reads: pipeline." },
    jobIds: {
      type: "array",
      minItems: 1,
      maxItems: MAX_JOB_IDS,
      items: { type: "string", minLength: 1, maxLength: MAX_ID },
      description: "The jobs to count, by Ashby job id, at most ten. Leave it out and the plugin finds up to ten active jobs itself."
    }
  },
  additionalProperties: false
};
function sourceOf(input, source2) {
  const named = input["source"];
  if (named === void 0) return;
  if (typeof named !== "string" || named !== source2) {
    throw new RegisterError(refusal("SOURCE_UNKNOWN", `this method reads one source, ${source2}`, `Leave source out, or pass "${source2}".`));
  }
}
function jobIdsOf(input) {
  const named = input["jobIds"];
  if (named === void 0) return void 0;
  if (!Array.isArray(named) || named.length === 0 || named.length > MAX_JOB_IDS) {
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `jobIds must name 1 to ${MAX_JOB_IDS} jobs`,
        "Pass at most ten job ids, or leave jobIds out and the plugin finds the active jobs itself."
      )
    );
  }
  const ids = [];
  for (const value of named) {
    if (typeof value !== "string" || value.trim() === "" || value.length > MAX_ID) {
      throw new RegisterError(refusal("INPUT_INVALID", "a jobIds entry is not a job id", "Pass each job's Ashby id, as a record or filter_records gives it."));
    }
    const id = value.trim();
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}
var bytesOf = (value) => Buffer.byteLength(JSON.stringify(value));
function withinBound(answer, maxBytes, source2) {
  const bytes = bytesOf(answer);
  if (bytes > maxBytes) {
    throw new RegisterError(
      refusal(
        "TOO_LARGE",
        `the ${source2} snapshot is ${bytes} bytes, over its ${maxBytes}-byte bound`,
        "Read fewer jobs, or raise the source's maxBytes in the plugin setup."
      )
    );
  }
}
function createTasksHandler(parts) {
  return {
    description: "Read the tasks Ashby says the signed-in person owes, as the contract's list output: each task's id, text, whether it is done, its due date and a short note, up to fifty items. It reads only, and it never completes or edits a task.",
    input: TASKS_INPUT,
    output: ENVELOPE(LIST_DATA),
    async run(input, call) {
      sourceOf(input, TASKS_SOURCE);
      const answer = await parts.provider.tool(call, "get_pending_tasks", { reason: TASKS_REASON });
      const items = tasksFrom(answer);
      const snapshot = { account: call.account, data: { items, editable: false }, asOf: new Date(parts.now()).toISOString(), trust: "untrusted" };
      withinBound(snapshot, parts.maxBytes, "ashby.tasks");
      return snapshot;
    }
  };
}
function createPipelineHandler(parts) {
  return {
    description: "Read the candidate counts per stage for one or more Ashby jobs, as the contract's table output: a job, a stage and a count in each row. Pass the jobs' ids, or leave jobIds out and it finds up to ten active jobs. It reads only, and it never moves a candidate.",
    input: PIPELINE_INPUT,
    output: ENVELOPE(TABLE_DATA),
    async run(input, call) {
      sourceOf(input, PIPELINE_SOURCE);
      let jobIds = jobIdsOf(input);
      if (jobIds === void 0) {
        const found = await parts.provider.tool(call, "filter_records", {
          objectType: "job",
          filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }),
          resultMode: "ids",
          reason: JOBS_REASON
        });
        jobIds = jobIdsFrom(found);
        if (jobIds.length === 0) {
          throw new RegisterError(
            refusal(
              "UNAVAILABLE",
              "Ashby answered no active job ids, so no pipeline could be counted",
              "Pass jobIds explicitly, or check the jobs in Ashby's web app."
            )
          );
        }
      }
      const answer = await parts.provider.tool(call, "get_job_pipeline", { jobIds: [...jobIds], reason: PIPELINE_REASON });
      const table2 = pipelineFrom(answer);
      const snapshot = {
        account: call.account,
        data: { columns: table2.columns, rows: table2.rows },
        asOf: new Date(parts.now()).toISOString(),
        trust: "untrusted"
      };
      withinBound(snapshot, parts.maxBytes, "ashby.pipeline");
      return snapshot;
    }
  };
}

// src/handlers/status.ts
var STATUS_INPUT = { type: "object", properties: {}, additionalProperties: false };
function signalOf(record10, shortfall) {
  const shortfalls = shortfall === void 0 ? {} : { shortfalls: [shortfall] };
  switch (record10.state) {
    case "connected":
    case "pending":
      return { state: "ready", ...shortfalls };
    case "needs_auth":
      return { state: "needs_sign_in" };
    case "disabled":
      return { state: "error", reason: `the ${record10.name} server is disabled` };
    case "failed":
      return { state: "error", reason: record10.reason ?? `the ${record10.name} server could not connect` };
    case "missing":
      return { state: "error", reason: `the ${record10.name} server is not registered` };
  }
}
function createStatusHandler(parts) {
  const accountEvents = createAccountTelemetry(parts.manifest, { version: parts.version });
  return {
    description: "Report this plugin's state: its OpenCode range, every Ashby account alias with whether it needs a sign-in and whether it can submit a scorecard, and one next step. It takes no account, reads no Ashby content and never shows a key.",
    input: STATUS_INPUT,
    output: STATUS_SCHEMA,
    async run(_input, call) {
      const plan = accountsOf(parts.manifest, parts.options);
      if (!plan.ok) {
        return statusAnswer({
          manifest: parts.manifest,
          version: parts.version,
          hostVersion: parts.hostVersion,
          accounts: [],
          problems: [...parts.accountProblems, ...plan.problems],
          unguardedAgents: await call.unguardedAgents()
        });
      }
      const signals = {};
      for (const account of plan.value.accounts) {
        const workspace = parts.workspace.describe(account.alias);
        const shortfall = workspace.key === "set" ? void 0 : {
          what: `Ashby: submit a scorecard (${workspace.problem ?? "no workspace API key"})`,
          fix: "settings"
        };
        signals[account.alias] = signalOf(await serverRecord(parts.context, account.alias), shortfall);
      }
      const statuses = plan.value.accounts.length === 0 ? [] : accountStatuses(plan.value.accounts, signals);
      accountEvents.record(statuses, { traceparent: call.traceparent, tracestate: call.tracestate });
      return statusAnswer({
        manifest: parts.manifest,
        version: parts.version,
        hostVersion: parts.hostVersion,
        accounts: statuses,
        problems: [...parts.accountProblems],
        unguardedAgents: await call.unguardedAgents()
      });
    }
  };
}

// src/handlers/index.ts
var FALLBACK_MAX_BYTES = 65536;
var EVENTS_DESCRIPTION = "List the interviews Ashby returns for one account since a cursor, oldest first, as meeting events. Metadata only: the start, the title and job, the candidate and the interviewers by Ashby id and name, and a link into Ashby; never contact details, feedback, scorecards, notes or transcripts. An interview is listed once it started 30 minutes ago, and a cancelled one is never listed. Pass the previous result's cursor with its account to list what came after; without one it starts at since, or 24 hours ago. It only reads.";
function createHandlers(parts) {
  const events2 = findSource(parts.manifest, SOURCE_ID2);
  const maxBytes = events2 === void 0 ? FALLBACK_MAX_BYTES : maxBytesOf(events2);
  const tasks = findSource(parts.manifest, "ashby.tasks");
  const pipeline = findSource(parts.manifest, "ashby.pipeline");
  const now = parts.now ?? Date.now;
  const scorecard = { api: parts.workspace.api, workspace: parts.workspace };
  const tasksSnapshot = { provider: parts.provider, now, maxBytes: tasks === void 0 ? FALLBACK_MAX_BYTES : maxBytesOf(tasks) };
  const pipelineSnapshot = { provider: parts.provider, now, maxBytes: pipeline === void 0 ? FALLBACK_MAX_BYTES : maxBytesOf(pipeline) };
  const actions = { provider: parts.provider, workspace: parts.workspace, revokeAccount: parts.revokeAccount };
  return {
    status: createStatusHandler({
      manifest: parts.manifest,
      options: parts.options,
      version: parts.version,
      hostVersion: parts.hostVersion,
      accountProblems: parts.accountProblems,
      context: parts.context,
      workspace: parts.workspace
    }),
    accounts_list: createAccountsListHandler({
      manifest: parts.manifest,
      options: parts.options,
      context: parts.context,
      accountDetails: parts.accountDetails
    }),
    events_list: {
      description: EVENTS_DESCRIPTION,
      input: EVENTS_LIST_INPUT_SCHEMA,
      output: PAGE_SCHEMA,
      run: (input, call) => listEvents({ provider: parts.provider, maxBytes, now }, call, input)
    },
    probe: createProbeHandler(parts.provider, parts.manifest),
    feedback_form: createFeedbackFormHandler(scorecard),
    plan_scorecard: createPlanScorecardHandler(scorecard),
    submit_scorecard: createSubmitScorecardHandler(scorecard),
    tasks_list: createTasksHandler(tasksSnapshot),
    pipeline_read: createPipelineHandler(pipelineSnapshot),
    plan_note: createPlanNoteHandler(),
    commit_note: createCommitNoteHandler(actions),
    plan_stage_change: createPlanStageChangeHandler(),
    commit_stage_change: createCommitStageChangeHandler(actions),
    plan_candidate_create: createPlanCandidateCreateHandler(),
    commit_candidate_create: createCommitCandidateCreateHandler(actions),
    plan_candidate_consider: createPlanCandidateConsiderHandler(),
    commit_candidate_consider: createCommitCandidateConsiderHandler(actions),
    plan_revoke: createPlanRevokeHandler(),
    revoke: createRevokeHandler(actions)
  };
}

// src/credential.ts
var record8 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var EMAIL2 = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isEmail(value) {
  return typeof value === "string" && value.length <= 320 && EMAIL2.test(value);
}
function workspaceProfile(profile) {
  const value = profile?.profile;
  if (!record8(value)) return {};
  return {
    ...typeof value["apiKey"] === "string" ? { apiKey: value["apiKey"] } : {},
    ...typeof value["apiKeyEnv"] === "string" ? { apiKeyEnv: value["apiKeyEnv"] } : {},
    ...typeof value["userEmail"] === "string" ? { userEmail: value["userEmail"] } : {}
  };
}
function readWorkspaceKey(alias, profile, env = process.env) {
  if (profile !== void 0) {
    const resolved = resolveCredential(profile, env);
    if (!resolved.ok) {
      const msg = resolved.problems[0] ?? `accounts.${alias}.credential is invalid`;
      const stripped = msg.replace(/^NEEDS_SIGN_IN:\s*/, "");
      const nextIdx = stripped.indexOf(". Next step:");
      if (nextIdx >= 0) {
        return { problem: stripped.slice(0, nextIdx), next: stripped.slice(nextIdx + ". Next step:".length).trim() };
      }
      return {
        problem: stripped,
        next: `Set accounts.${alias}.credential to { kind: "env", name } or { kind: "pasted", value }.`
      };
    }
    if (resolved.value !== void 0) {
      return resolved.value.source.kind === "env" ? { alias, secret: resolved.value.secret, source: "env", variable: resolved.value.source.name } : { alias, secret: resolved.value.secret, source: "pasted" };
    }
  }
  const fields = workspaceProfile(profile);
  if (fields.apiKey !== void 0) {
    const secret = fields.apiKey.trim();
    if (secret === "")
      return {
        problem: `accounts.${alias}.apiKey is blank`,
        next: `Set accounts.${alias}.apiKey to the workspace API key, or use accounts.${alias}.apiKeyEnv and set that variable.`
      };
    return { alias, secret, source: "pasted" };
  }
  if (fields.apiKeyEnv === void 0) return void 0;
  const variable = fields.apiKeyEnv.trim();
  if (!/^[A-Z_][A-Z0-9_]*$/.test(variable)) {
    return {
      problem: `accounts.${alias}.apiKeyEnv is not an environment variable name`,
      next: `Set accounts.${alias}.apiKeyEnv to a name such as ASHBY_API_KEY, never to the key itself.`
    };
  }
  const value = env[variable];
  if (value === void 0 || value.trim() === "") {
    return { problem: `the environment variable ${variable} is not set`, next: `Set ${variable} to this alias's Ashby workspace API key and restart OpenCode.` };
  }
  return { alias, secret: value.trim(), source: "env", variable };
}
function isKeyProblem(value) {
  return value !== void 0 && "problem" in value;
}
function maskSecret(line, secret) {
  let text8 = line;
  if (secret !== void 0 && secret.length >= 8) text8 = text8.split(secret).join("\u2026");
  return text8.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9+/=_-]+/gi, "$1 \u2026").replace(/\b[A-Za-z0-9_-]{40,}\b/g, "\u2026");
}
function actingAddress(profile, signInEmail2, principalEmail) {
  const asserted = principalEmail?.trim();
  if (asserted !== void 0 && asserted !== "" && isEmail(asserted)) return asserted;
  const configured = workspaceProfile(profile).userEmail?.trim();
  if (configured !== void 0 && configured !== "") return isEmail(configured) ? configured : void 0;
  return isEmail(signInEmail2) ? signInEmail2.trim() : void 0;
}
function personCache() {
  const held = /* @__PURE__ */ new Map();
  const key = (alias, email3) => `${alias}\0${email3.toLowerCase()}`;
  return {
    get: (alias, email3) => held.get(key(alias, email3)),
    set: (alias, person2) => {
      held.set(key(alias, person2.email), person2);
    },
    delete: (alias) => {
      const prefix = `${alias}\0`;
      for (const entry of held.keys()) {
        if (entry.startsWith(prefix)) held.delete(entry);
      }
    },
    clear: () => held.clear()
  };
}
function personFrom(entry) {
  const id = typeof entry["id"] === "string" ? entry["id"].trim() : "";
  const email3 = typeof entry["email"] === "string" ? entry["email"].trim() : "";
  if (id === "" || !isEmail(email3)) return void 0;
  const first2 = typeof entry["firstName"] === "string" ? entry["firstName"].trim() : "";
  const last = typeof entry["lastName"] === "string" ? entry["lastName"].trim() : "";
  const name = [first2, last].filter((part) => part !== "").join(" ");
  return { id, email: email3, ...name === "" ? {} : { name } };
}

// src/provider/api.ts
var API_ENDPOINT = "https://api.ashbyhq.com";
var API_VERSION = "2026-01-01";
var ON_BEHALF_HEADER = "X-On-Behalf-Of";
var MAX_ANSWER_BYTES = 1048576;
var TIMEOUT_MS = 3e4;
var record9 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function basicAuth(secret) {
  return `Basic ${Buffer.from(`${secret}:`, "utf8").toString("base64")}`;
}
function lineOf(value, secret) {
  const raw = typeof value === "string" ? value : "";
  const one = maskSecret(raw, secret).split(/\r?\n/, 1)[0] ?? "";
  return redactReason(one);
}
function refusalFor(status, body, method, secret) {
  const errorInfo = record9(body) && record9(body["errorInfo"]) ? body["errorInfo"] : {};
  const code = typeof errorInfo["code"] === "string" ? errorInfo["code"] : "";
  const message3 = lineOf(errorInfo["message"], secret);
  const detail2 = message3 === "No reason was given." ? "" : `: ${message3}`;
  if (status === 401 || status === 403 || /api.?key|auth|permission|forbidden|unauthori[sz]ed/i.test(`${code} ${message3}`)) {
    return new RegisterError(
      refusal(
        "NEEDS_SIGN_IN",
        `Ashby refused the workspace API key for ${method}${detail2}`,
        "Check the key's permissions: it needs candidatesWrite, feedbackFormDefinitionsRead and organizationRead, and Allow acting on behalf of a user."
      )
    );
  }
  if (status === 429 || /rate.?limit|too many requests/i.test(`${code} ${message3}`)) {
    return new RegisterError(refusal("RATE_LIMITED", `Ashby's ${method} hit Ashby's rate limit${detail2}`, "Wait a minute, then call again."));
  }
  return new RegisterError(refusal("UNAVAILABLE", `Ashby's ${method} failed (HTTP ${status})${detail2}`, "Try again; if it keeps failing, call status."));
}
function createApiClient(fetchImpl = fetch) {
  return {
    async call(method, args, call) {
      call.signal.throwIfAborted();
      const headers = {
        Authorization: basicAuth(call.secret),
        "Content-Type": "application/json",
        Accept: "application/json",
        "Ashby-Version": API_VERSION
      };
      if (call.onBehalfOf !== void 0) headers[ON_BEHALF_HEADER] = call.onBehalfOf;
      let response;
      try {
        response = await fetchImpl(`${API_ENDPOINT}/${method}`, {
          method: "POST",
          headers,
          body: JSON.stringify(args),
          signal: AbortSignal.any([call.signal, AbortSignal.timeout(TIMEOUT_MS)])
        });
      } catch (error2) {
        if (call.signal.aborted) throw error2;
        const detail2 = lineOf(error2 instanceof Error ? error2.message : error2, call.secret);
        throw new RegisterError(
          refusal("UNAVAILABLE", `Ashby's ${method} did not answer: ${detail2}`, "Check the network, then try again; if it keeps failing, call status.")
        );
      }
      const text8 = await response.text().catch(() => "");
      if (Buffer.byteLength(text8) > MAX_ANSWER_BYTES) {
        throw new RegisterError(
          refusal("TOO_LARGE", `Ashby's ${method} answered more than ${MAX_ANSWER_BYTES} bytes`, "Read a narrower form, or ask Ashby to reduce the answer.")
        );
      }
      let body;
      try {
        body = text8.trim() === "" ? void 0 : JSON.parse(text8);
      } catch {
        body = void 0;
      }
      if (!response.ok) throw refusalFor(response.status, body, method, call.secret);
      if (!record9(body))
        throw new RegisterError(
          refusal("UNAVAILABLE", `Ashby's ${method} answered something this plugin does not read`, "Try again; if it keeps failing, call status.")
        );
      if (body["success"] !== true) throw refusalFor(response.status, body, method, call.secret);
      return body["results"];
    }
  };
}

// src/provider/index.ts
var ENDPOINT = "https://mcp.ashbyhq.com/mcp/v1";
function serverConfig() {
  return { type: "remote", url: ENDPOINT, oauth: {} };
}
var SIGN_IN_NEXT2 = "Sign in to that account's Ashby server, then call probe.";
var oneLine2 = (text8) => [...text8].map((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? " " : char).join("").replace(/\s+/g, " ").trim();
var RETRY_NEXT = "Try again; if it keeps failing, call status.";
function stateRefusal(record10) {
  if (record10.state === "needs_auth") throw new RegisterError(refusal("NEEDS_SIGN_IN", `the ${record10.name} server needs a sign-in`, SIGN_IN_NEXT2));
  const reason = record10.state === "failed" && record10.reason !== void 0 ? `: ${redactReason(record10.reason)}` : "";
  const what = record10.state === "missing" ? `the ${record10.name} server is not registered` : record10.state === "disabled" ? `the ${record10.name} server is disabled` : record10.state === "pending" ? `the ${record10.name} server is still connecting` : `the ${record10.name} server could not connect${reason}`;
  throw new RegisterError(
    refusal("UNAVAILABLE", what, record10.state === "missing" || record10.state === "disabled" ? "Check the plugin's status and restart OpenCode." : RETRY_NEXT)
  );
}
async function connected(context, account) {
  const record10 = await serverRecord(context, account);
  if (record10.state !== "connected") stateRefusal(record10);
  return record10;
}
async function probeServer(context, account) {
  const record10 = await serverRecord(context, account);
  if (record10.state === "missing" || record10.state === "needs_auth") stateRefusal(record10);
  return record10;
}
var recordOf = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function resultData(result) {
  if (recordOf(result.output)) return result.output;
  const body = typeof result.output === "string" ? result.output : typeof result.content === "string" ? result.content : Array.isArray(result.content) ? result.content.flatMap((part) => recordOf(part) && part["type"] === "text" && typeof part["text"] === "string" ? [part["text"]] : []).join("\n") : "";
  if (body.trim() === "") return void 0;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}
function refusalFor2(error2, server, tool, signal) {
  if (signal.aborted) throw error2;
  const held = recordOf(error2) ? error2 : {};
  const raw = error2 instanceof Error ? error2.message : typeof error2 === "string" ? error2 : String(error2);
  const line = redactReason(raw.split(/\r?\n/, 1)[0] ?? raw);
  if (held["_tag"] === "Tool.Error" && held["error"] !== void 0) {
    throw new RegisterError(refusal("PERMISSION_DENIED", `${tool} was refused: ${line}`, "Ask the person to allow it, or use an account whose rules allow it."));
  }
  if (line.startsWith(`MCP server "${server}"`)) throw new RegisterError(refusal("UNAVAILABLE", `the ${server} server is not connected`, RETRY_NEXT));
  if (/rate.?limit|too many requests|\b429\b/i.test(raw)) {
    throw new RegisterError(
      refusal("RATE_LIMITED", `Ashby's ${tool} hit Ashby's rate limit: ${line}`, "Wait a minute, then call events_list again with the same cursor.")
    );
  }
  throw new RegisterError(refusal("UNAVAILABLE", `Ashby's ${tool} failed: ${line}`, RETRY_NEXT));
}
var toolContext = (call) => ({
  sessionID: call.sessionID,
  agent: call.agent,
  messageID: call.messageID,
  id: call.id,
  signal: call.signal,
  progress: call.progress
});
function createProvider(context) {
  async function readTool(call, tool, input) {
    const server = await connected(context, call.account);
    const action2 = toolAction(server.name, tool);
    const entry = (await context.tool.list()).find((candidate) => candidate.id === action2);
    if (entry === void 0) {
      throw new RegisterError(
        refusal("UNAVAILABLE", `the ${server.name} server lists no ${tool}`, "Update the plugin, or check that Ashby's MCP server offers this tool.")
      );
    }
    call.signal.throwIfAborted();
    let result;
    try {
      result = await entry.execute(input, toolContext(call));
    } catch (error2) {
      refusalFor2(error2, server.name, tool, call.signal);
    }
    const data = resultData(result);
    if (data === void 0) throw new RegisterError(refusal("UNAVAILABLE", `Ashby's ${tool} answered nothing`, RETRY_NEXT));
    return data;
  }
  return {
    async owner(account) {
      const record10 = await probeServer(context, account);
      const integrationID = record10.integrationID;
      if (integrationID === void 0) throw new RegisterError(refusal("NEEDS_SIGN_IN", `the ${record10.name} server has no signed-in account`, SIGN_IN_NEXT2));
      const connection = await context.integration.connection.active(integrationID).catch(() => void 0);
      if (connection?.type !== "credential")
        throw new RegisterError(refusal("NEEDS_SIGN_IN", `the ${record10.name} server has no signed-in account`, SIGN_IN_NEXT2));
      const id = String(connection.id).trim();
      if (id === "") throw new RegisterError(refusal("NEEDS_SIGN_IN", `the ${record10.name} server's sign-in carries no id`, SIGN_IN_NEXT2));
      const label = oneLine2(String(connection.label ?? "")).slice(0, 200);
      return { id: `ashby:credential:${encodeURIComponent(id)}`, label: label || "Ashby sign-in", verified: false };
    },
    listInterviews(call, input) {
      return readTool(call, LIST_TOOL, input);
    },
    tool(call, tool, input) {
      return readTool(call, tool, input);
    }
  };
}

// src/revoke.ts
async function revokeAlias(context, account) {
  const name = serverName(account);
  const server = (await context.mcp.list()).data.find((entry) => entry.name === name);
  const integrationID = server?.integrationID;
  if (integrationID === void 0) return;
  const connection = await context.integration.connection.active(integrationID).catch(() => void 0);
  if (connection === void 0) return;
  await context.integration.connection.status({
    integrationID,
    connection,
    status: { status: "needs_auth", message: `The Ashby sign-in for ${account} was revoked. Sign in again to use this account.` }
  }).catch(() => void 0);
}

// src/skills.ts
var import_yaml = __toESM(require_dist(), 1);
import { readdirSync, readFileSync as readFileSync4 } from "node:fs";
import { join as join2 } from "node:path";
import { fileURLToPath } from "node:url";
import { Skill } from "@opencode/plugin";
var SKILLS = fileURLToPath(new URL("../skills/", import.meta.url));
function invalid2(file2, what) {
  return new Error(`SCHEMA_VIOLATION: ${file2} ${what}. Next step: fix the skill file, then reload the plugin.`);
}
function frontmatter(text8, file2) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text8);
  if (match === null) throw invalid2(file2, "has no frontmatter");
  let data;
  try {
    data = (0, import_yaml.parse)(match[1] ?? "");
  } catch (cause) {
    const message3 = cause instanceof Error ? cause.message.split("\n")[0] : String(cause);
    throw invalid2(file2, `has frontmatter that is not valid YAML: ${message3}`);
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) throw invalid2(file2, "has frontmatter that is not a mapping");
  const fields = data;
  if (fields.name !== void 0 && typeof fields.name !== "string") throw invalid2(file2, "has a frontmatter name that is not text");
  if (fields.description !== void 0 && typeof fields.description !== "string") throw invalid2(file2, "has a frontmatter description that is not text");
  return {
    name: fields.name,
    description: fields.description,
    content: text8.slice(match[0].length).trim()
  };
}
function readSkills(directory = SKILLS) {
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch {
    throw invalid2("skills/", "is missing");
  }
  const names = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  if (names.length === 0) throw invalid2("skills/", "holds no <name>/SKILL.md");
  return names.map((name) => {
    const file2 = `skills/${name}/SKILL.md`;
    let text8;
    try {
      text8 = readFileSync4(join2(directory, name, "SKILL.md"), "utf8");
    } catch {
      throw invalid2(file2, "is missing");
    }
    const parsed = frontmatter(text8, file2);
    if (parsed.name === void 0 || parsed.name === "") throw invalid2(file2, "has no frontmatter name");
    if (parsed.name !== name) throw invalid2(file2, `names "${parsed.name}", not its directory "${name}"`);
    if (parsed.description === void 0 || parsed.description.trim() === "") throw invalid2(file2, "has no frontmatter description");
    if (parsed.description.trim() === ">" || parsed.description.trim() === "|" || parsed.description.trim() === ">-" || parsed.description.trim() === "|-") {
      throw invalid2(file2, `has the frontmatter description "${parsed.description.trim()}", which is only a block marker; indent the text below it`);
    }
    if (parsed.content === "") throw invalid2(file2, "has no content below its frontmatter");
    return { id: name, name: parsed.name, description: parsed.description, path: join2(directory, name, "SKILL.md"), content: parsed.content };
  });
}
async function registerSkills(context, skills = readSkills()) {
  return context.skill.transform((editor) => {
    for (const skill of skills) {
      editor.add({
        id: Skill.ID.make(skill.id),
        name: Skill.Name.make(skill.name),
        description: skill.description,
        path: skill.path,
        content: skill.content
      });
    }
  });
}

// src/workspace.ts
var message2 = (problem, next) => new RegisterError(refusal("NEEDS_SIGN_IN", problem, next));
function createWorkspace(parts) {
  const profiles = new Map(parts.profiles.map((profile) => [profile.alias, profile]));
  const people = personCache();
  const profileOf = (account) => profiles.get(account);
  const key = (account) => {
    const found = readWorkspaceKey(account, profileOf(account), parts.env ?? process.env);
    if (found === void 0) {
      throw message2(
        `the ${account} account names no Ashby workspace API key`,
        `Set accounts.${account}.apiKey in the plugin setup, or accounts.${account}.apiKeyEnv to an environment variable name and set that variable.`
      );
    }
    if (isKeyProblem(found)) throw message2(found.problem, found.next);
    return found;
  };
  return {
    api: parts.api,
    key,
    call(account, signal, onBehalfOf, resolvedSecret) {
      const secret = resolvedSecret ?? key(account).secret;
      return { secret, signal, ...onBehalfOf === void 0 ? {} : { onBehalfOf } };
    },
    async person(account, signal, principalEmail, resolvedSecret) {
      const address = actingAddress(profileOf(account), await parts.signInEmail(account).catch(() => void 0), principalEmail);
      if (address === void 0) {
        throw message2(
          `there is no email to name the ${account} account's Ashby user`,
          `Sign in to the ${account} account's Ashby server so OpenCode holds your email, or set accounts.${account}.userEmail.`
        );
      }
      const known = people.get(account, address);
      if (known !== void 0) return known;
      const secret = resolvedSecret ?? key(account).secret;
      const answer = await parts.api.call("user.search", { email: address }, { secret, signal });
      const id = userIdFrom(answer);
      if (id === void 0) {
        throw message2(
          `Ashby has no single active user for ${address}`,
          `Ask an Ashby admin to check that ${address} is an enabled user, or set accounts.${account}.userEmail to the address Ashby knows.`
        );
      }
      const person2 = personFrom({ id, email: address }) ?? { id, email: address };
      people.set(account, person2);
      return person2;
    },
    describe(account) {
      const found = readWorkspaceKey(account, profileOf(account), parts.env ?? process.env);
      if (found === void 0) return { key: "missing", problem: `no Ashby workspace API key is set for ${account}` };
      if (isKeyProblem(found)) return { key: "missing", problem: found.problem };
      return { key: "set" };
    },
    revoke(account) {
      people.delete(account);
    }
  };
}

// src/index.ts
function signInEmail(context) {
  return async (account) => {
    const name = serverName(account);
    const server = (await context.mcp.list()).data.find((entry) => entry.name === name);
    const integrationID = server?.integrationID;
    if (integrationID === void 0) return void 0;
    const connection = await context.integration.connection.active(integrationID).catch(() => void 0);
    if (connection === void 0 || connection.type !== "credential") return void 0;
    const label = connection.label.trim();
    return label.includes("@") ? label : void 0;
  };
}
var src_default = Plugin.define({
  id: manifest.plugin.name,
  async setup(ctx) {
    assertHost(ctx, manifest);
    const skills = readSkills();
    const options = ctx.options;
    const plan = accountsOf(manifest, options ?? {});
    const workspace = createWorkspace({
      profiles: plan.ok ? plan.value.accounts : [],
      api: createApiClient(),
      signInEmail: signInEmail(ctx)
    });
    const accounts = await registerAshbyAccounts(ctx, manifest, options, serverConfig, {
      onRevoke: (alias) => workspace.revoke(alias)
    });
    const provider = createProvider(ctx);
    const handlers = createHandlers({
      manifest,
      options,
      provider,
      context: ctx,
      version: version2,
      hostVersion: ctx.app.version,
      accountProblems: accounts.problems,
      workspace,
      accountDetails: (alias) => accountDetailsFor(ctx, alias),
      revokeAccount: (alias) => revokeAlias(ctx, alias)
    });
    const registration = await register(ctx, manifest, handlers, { telemetry: { version: version2 } });
    const skillRegistration = await registerSkills(ctx, skills);
    return async () => {
      await accounts.dispose();
      await skillRegistration.dispose();
      await registration.dispose();
    };
  }
});
export {
  src_default as default
};
