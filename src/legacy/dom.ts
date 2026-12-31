// DOM APIs newer than Chromium 53. Each is installed only where it is missing.

/** Elements whose scroll position a focus() call could move: every ancestor. */
function scrollPositions(element: Element): [Element, number, number][] {
  const positions: [Element, number, number][] = [];
  for (let node = element.parentElement; node; node = node.parentElement) {
    positions.push([node, node.scrollLeft, node.scrollTop]);
  }
  return positions;
}

/** focus({ preventScroll }) is Chromium 64; before it the option is ignored and the page jumps. */
function installPreventScroll() {
  let supported = false;
  const probe = document.createElement('div');
  probe.focus({
    get preventScroll() {
      supported = true;
      return false;
    },
  });
  if (supported) return;
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
    if (!options?.preventScroll) return focus.call(this);
    const positions = scrollPositions(this);
    focus.call(this);
    for (const [node, left, top] of positions) {
      if (node.scrollLeft !== left) node.scrollLeft = left;
      if (node.scrollTop !== top) node.scrollTop = top;
    }
  };
}

/** scrollIntoView({ block: 'nearest' }) is Chromium 61; before it any object means "to the top". */
function installScrollIntoViewNearest() {
  if ('scrollBehavior' in document.documentElement.style) return;
  const scrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (
    this: Element,
    options?: boolean | ScrollIntoViewOptions,
  ) {
    if (typeof options !== 'object' || options.block !== 'nearest') {
      scrollIntoView.call(this, options);
      return;
    }
    let box = this.parentElement;
    while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement;
    if (!box) return;
    const own = this.getBoundingClientRect();
    const outer = box.getBoundingClientRect();
    if (own.top < outer.top) box.scrollTop -= outer.top - own.top;
    else if (own.bottom > outer.bottom) box.scrollTop += own.bottom - outer.bottom;
  };
}

function installParentNode() {
  const toNode = (value: Node | string) =>
    typeof value === 'string' ? document.createTextNode(value) : value;
  const targets = [Element.prototype, Document.prototype, DocumentFragment.prototype];
  for (const target of targets as unknown as Record<string, unknown>[]) {
    target.append ??= function (this: Node, ...nodes: (Node | string)[]) {
      for (const node of nodes) this.appendChild(toNode(node));
    };
    target.prepend ??= function (this: Node, ...nodes: (Node | string)[]) {
      const first = this.firstChild;
      for (const node of nodes) this.insertBefore(toNode(node), first);
    };
  }
}

export function installDom() {
  if (!('isConnected' in Node.prototype)) {
    Object.defineProperty(Node.prototype, 'isConnected', {
      configurable: true,
      get(this: Node) {
        return document.documentElement.contains(this);
      },
    });
  }
  installParentNode();
  installPreventScroll();
  installScrollIntoViewNearest();
}
