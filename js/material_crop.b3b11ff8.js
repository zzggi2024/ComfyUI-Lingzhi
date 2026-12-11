// 灵智素材库 · 裁剪：直接在预览图上就地编辑，不另起一张图
const RATIOS = ["自由", "1:1", "3:4", "4:3", "16:9", "9:16"];
const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const MIN_SIZE = 0.02;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const round4 = value => Math.round(value * 10000) / 10000;

function ratioOf(name) {
  if (name === "自由") return 0;
  const [width, height] = name.split(":").map(Number);
  return width / height;
}

export function createCropLayer({ stage, preview, onApply, onReset, onClose }) {
  const overlay = document.createElement("div");
  overlay.className = "lz-crop";
  overlay.hidden = true;

  const side = document.createElement("div");
  side.className = "lz-crop-side";
  const ratioButtons = new Map();
  for (const name of RATIOS) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.dataset.ratio = name;
    button.addEventListener("click", () => applyRatio(name));
    ratioButtons.set(name, button);
    side.append(button);
  }
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "lz-crop-reset";
  resetButton.textContent = "复原";
  resetButton.addEventListener("click", () => {
    onReset();
    close();
  });
  side.append(resetButton);

  const area = document.createElement("div");
  area.className = "lz-crop-area";
  const rectEl = document.createElement("div");
  rectEl.className = "lz-crop-rect";
  for (const handle of HANDLES) {
    const grip = document.createElement("span");
    grip.dataset.handle = handle;
    grip.className = `lz-crop-grip lz-crop-grip-${handle}`;
    rectEl.append(grip);
  }
  area.append(rectEl);
  const tip = document.createElement("div");
  tip.className = "lz-crop-tip";
  tip.textContent = "回车确认 · Esc 取消";
  overlay.append(side, area, tip);
  stage.append(overlay);

  let rect = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
  let ratioName = "自由";
  let drag = null;

  function imageRatio() {
    const width = preview.naturalWidth || 1;
    const height = preview.naturalHeight || 1;
    return height / width;
  }

  function normalizedRatio() {
    const value = ratioOf(ratioName);
    return value ? value * imageRatio() : 0;
  }

  function positionArea() {
    const stageBox = stage.getBoundingClientRect();
    const imageBox = preview.getBoundingClientRect();
    // 画布缩放时 getBoundingClientRect 返回的是屏幕像素，而 area 的定位用的是控件内部 CSS 像素，
    // 直接相减会按缩放比例放大偏移（109% 时错位约 9%），这里先换算回 1:1。
    const scale = stage.offsetWidth ? stageBox.width / stage.offsetWidth : 1;
    const factor = scale > 0 ? scale : 1;
    area.style.left = `${Math.round((imageBox.left - stageBox.left) / factor)}px`;
    area.style.top = `${Math.round((imageBox.top - stageBox.top) / factor)}px`;
    area.style.width = `${Math.round(imageBox.width / factor)}px`;
    area.style.height = `${Math.round(imageBox.height / factor)}px`;
  }

  function paint() {
    rectEl.style.left = `${rect.x * 100}%`;
    rectEl.style.top = `${rect.y * 100}%`;
    rectEl.style.width = `${rect.w * 100}%`;
    rectEl.style.height = `${rect.h * 100}%`;
  }

  function setRect(next) {
    const width = clamp(Number(next?.w) || 0, MIN_SIZE, 1);
    const height = clamp(Number(next?.h) || 0, MIN_SIZE, 1);
    rect = {
      x: clamp(Number(next?.x) || 0, 0, 1 - width),
      y: clamp(Number(next?.y) || 0, 0, 1 - height),
      w: width,
      h: height,
    };
    paint();
  }

  function centeredMax(value) {
    const ratio = value * imageRatio();
    const width = ratio >= 1 ? 1 : ratio;
    const height = ratio >= 1 ? 1 / ratio : 1;
    return { x: (1 - width) / 2, y: (1 - height) / 2, w: width, h: height };
  }

  function applyRatio(name) {
    ratioName = name;
    for (const [key, button] of ratioButtons) {
      button.setAttribute("aria-pressed", String(key === name));
    }
    area.dataset.ratio = name === "自由" ? "free" : "fixed";
    if (name !== "自由") setRect(centeredMax(ratioOf(name)));
  }

  function toNormalized(event) {
    const box = area.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
  }

  function resizeFree(handle, point, base) {
    let left = base.x;
    let top = base.y;
    let right = base.x + base.w;
    let bottom = base.y + base.h;
    if (handle.includes("w")) left = clamp(point.x, 0, right - MIN_SIZE);
    if (handle.includes("e")) right = clamp(point.x, left + MIN_SIZE, 1);
    if (handle.includes("n")) top = clamp(point.y, 0, bottom - MIN_SIZE);
    if (handle.includes("s")) bottom = clamp(point.y, top + MIN_SIZE, 1);
    return { x: left, y: top, w: right - left, h: bottom - top };
  }

  function resizeRatio(handle, point, base, ratio) {
    const anchorX = handle.includes("w") ? base.x + base.w : base.x;
    const anchorY = handle.includes("n") ? base.y + base.h : base.y;
    let width = Math.max(MIN_SIZE, Math.abs(point.x - anchorX));
    let height = Math.max(MIN_SIZE, Math.abs(point.y - anchorY));
    if (width / height > ratio) width = height * ratio;
    else height = width / ratio;
    const limitX = handle.includes("w") ? anchorX : 1 - anchorX;
    const limitY = handle.includes("n") ? anchorY : 1 - anchorY;
    if (width > limitX) {
      width = limitX;
      height = width / ratio;
    }
    if (height > limitY) {
      height = limitY;
      width = height * ratio;
    }
    return {
      x: handle.includes("w") ? anchorX - width : anchorX,
      y: handle.includes("n") ? anchorY - height : anchorY,
      w: width,
      h: height,
    };
  }

  function handleForDraw(anchor, point) {
    return `${point.y < anchor.y ? "n" : "s"}${point.x < anchor.x ? "w" : "e"}`;
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.target?.dataset?.handle || "";
    const point = toNormalized(event);
    if (handle) {
      drag = { mode: "resize", handle, base: { ...rect } };
    } else if (rectEl.contains(event.target)) {
      drag = { mode: "move", base: { ...rect }, origin: point };
    } else {
      drag = { mode: "draw", origin: point, base: { x: point.x, y: point.y, w: 0, h: 0 } };
    }
    area.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!drag) return;
    event.preventDefault();
    const point = toNormalized(event);
    const ratio = normalizedRatio();
    if (drag.mode === "move") {
      const x = clamp(drag.base.x + (point.x - drag.origin.x), 0, 1 - drag.base.w);
      const y = clamp(drag.base.y + (point.y - drag.origin.y), 0, 1 - drag.base.h);
      setRect({ ...drag.base, x, y });
      return;
    }
    if (drag.mode === "draw") {
      const handle = handleForDraw(drag.origin, point);
      setRect(
        ratio ? resizeRatio(handle, point, drag.base, ratio) : resizeFree(handle, point, drag.base),
      );
      return;
    }
    if (ratio && drag.handle.length === 2) {
      setRect(resizeRatio(drag.handle, point, drag.base, ratio));
    } else {
      setRect(resizeFree(drag.handle, point, drag.base));
    }
  }

  function onPointerUp(event) {
    if (drag) area.releasePointerCapture?.(event.pointerId);
    drag = null;
  }

  area.addEventListener("pointerdown", onPointerDown);
  area.addEventListener("pointermove", onPointerMove);
  area.addEventListener("pointerup", onPointerUp);
  area.addEventListener("pointercancel", onPointerUp);
  overlay.addEventListener("pointerdown", event => event.stopPropagation());
  overlay.addEventListener("wheel", event => event.stopPropagation());

  function confirm() {
    const value = [round4(rect.x), round4(rect.y), round4(rect.w), round4(rect.h)];
    close();
    onApply(value);
  }

  function close() {
    drag = null;
    overlay.hidden = true;
    area.removeAttribute("style");
    onClose?.();
  }

  function onKeyDown(event) {
    if (overlay.hidden) return;
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      confirm();
    }
  }
  // ComfyUI 前端在 window 捕获阶段会拦掉 Escape 的 keydown（stopImmediatePropagation），
  // 送到这里的只有 keyup，所以 Esc 取消走 keyup。
  function onKeyUp(event) {
    if (overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);

  function open(saved) {
    overlay.hidden = false;
    applyRatio("自由");
    positionArea();
    if (Array.isArray(saved) && saved.length === 4) {
      setRect({ x: saved[0], y: saved[1], w: saved[2], h: saved[3] });
    } else {
      setRect({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
    }
  }

  return {
    open,
    close,
    confirm,
    relayout: () => {
      if (!overlay.hidden) positionArea();
    },
    isOpen: () => !overlay.hidden,
  };
}
