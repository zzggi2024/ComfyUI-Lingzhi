import { app } from "/scripts/app.js";
import { api } from "/scripts/api.js";

const NODE_TYPES = new Set([
  "LZ-Lingzhi_Image_Save",
  "Lingzhi_Image_Save",
]);
const PATH_WIDGET = "保存路径";
const PICKER_LABEL = "📁 选择文件夹";
const INSTALLED_FLAG = "__lingzhiFolderPickerInstalled";
const LIST_ENDPOINT = "/lingzhi/fs/list";

const state = {
  overlay: null,
  pathLabel: null,
  list: null,
  drivesRow: null,
  errorLabel: null,
  current: "",
  onPick: null,
};

function isTarget(node) {
  return NODE_TYPES.has(String(node?.comfyClass || node?.type || ""));
}

function findPathWidget(node) {
  return Array.isArray(node?.widgets)
    ? node.widgets.find((widget) => widget?.name === PATH_WIDGET)
    : null;
}

async function fetchDirectories(path) {
  const query = encodeURIComponent(String(path ?? ""));
  const response = await fetch(api.apiURL(`${LIST_ENDPOINT}?path=${query}`));
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.error) {
    throw new Error(payload?.error || `无法读取目录（HTTP ${response.status}）`);
  }
  return payload;
}

function joinPath(base, name) {
  return `${String(base || "").replace(/[\\/]+$/, "")}/${name}`;
}

function el(tag, text, style) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (style) node.style.cssText = style;
  return node;
}

function buildDialog() {
  if (state.overlay) return state;

  const overlay = el(
    "div",
    undefined,
    "position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);",
  );
  overlay.addEventListener("mousedown", (event) => {
    if (event.target === overlay) closeDialog();
  });

  const panel = el(
    "div",
    undefined,
    "width:min(720px,92vw);max-height:82vh;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:12px;background:#1d1d26;color:#eceff4;border:1px solid #3a3a4a;box-shadow:0 18px 48px rgba(0,0,0,.55);font:13px/1.5 system-ui,'Microsoft YaHei',sans-serif;",
  );

  const header = el(
    "div",
    undefined,
    "display:flex;align-items:center;justify-content:space-between;gap:12px;",
  );
  header.appendChild(el("div", "选择保存文件夹", "font-size:15px;font-weight:600;"));
  const closeButton = el(
    "button",
    "✕",
    "cursor:pointer;border:none;border-radius:6px;background:transparent;color:#aab;font-size:16px;padding:2px 8px;",
  );
  closeButton.addEventListener("click", closeDialog);
  header.appendChild(closeButton);
  panel.appendChild(header);
  panel.appendChild(
    el(
      "div",
      "以下目录来自运行 ComfyUI 的这台机器（云端即云端服务器），选中的路径会直接用于保存。",
      "color:#9aa4b5;font-size:12px;",
    ),
  );

  state.pathLabel = el(
    "div",
    "",
    "padding:8px 10px;border-radius:8px;background:#14141b;border:1px solid #33334a;word-break:break-all;font-family:Consolas,monospace;",
  );
  panel.appendChild(state.pathLabel);

  state.drivesRow = el("div", undefined, "display:flex;flex-wrap:wrap;gap:6px;");
  panel.appendChild(state.drivesRow);

  state.list = el(
    "div",
    undefined,
    "flex:1;min-height:220px;max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:2px;padding:6px;border-radius:8px;background:#14141b;border:1px solid #33334a;",
  );
  panel.appendChild(state.list);

  state.errorLabel = el("div", "", "color:#ff8a8a;min-height:18px;");
  panel.appendChild(state.errorLabel);

  const footer = el(
    "div",
    undefined,
    "display:flex;justify-content:flex-end;gap:8px;",
  );
  const cancelButton = el(
    "button",
    "取消",
    "cursor:pointer;padding:7px 16px;border-radius:8px;border:1px solid #45455c;background:#262633;color:#dde;",
  );
  cancelButton.addEventListener("click", closeDialog);
  const confirmButton = el(
    "button",
    "选择此文件夹",
    "cursor:pointer;padding:7px 16px;border-radius:8px;border:none;background:#3b82f6;color:#fff;font-weight:600;",
  );
  confirmButton.addEventListener("click", () => {
    const picked = state.current;
    closeDialog();
    if (picked) state.onPick?.(picked);
  });
  footer.append(cancelButton, confirmButton);
  panel.appendChild(footer);

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  state.overlay = overlay;
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.overlay?.style.display === "flex") {
      closeDialog();
    }
  });
  return state;
}

function closeDialog() {
  if (state.overlay) state.overlay.style.display = "none";
}

function directoryRow(label, onClick) {
  const row = el(
    "button",
    label,
    "cursor:pointer;text-align:left;padding:6px 10px;border-radius:6px;border:none;background:transparent;color:#dbe3f0;font:inherit;",
  );
  row.addEventListener("mouseenter", () => {
    row.style.background = "#26263a";
  });
  row.addEventListener("mouseleave", () => {
    row.style.background = "transparent";
  });
  row.addEventListener("click", onClick);
  return row;
}

function renderPayload(payload) {
  const currentPath = String(payload?.path || "");
  state.current = currentPath;
  state.pathLabel.textContent = currentPath;
  state.list.textContent = "";
  state.drivesRow.textContent = "";
  state.errorLabel.textContent = "";

  if (payload?.parent) {
    state.list.appendChild(
      directoryRow("⬆ 上一级", () => void navigate(payload.parent)),
    );
  }
  const directories = Array.isArray(payload?.directories)
    ? payload.directories
    : [];
  for (const name of directories) {
    state.list.appendChild(
      directoryRow(`📁 ${name}`, () => void navigate(joinPath(currentPath, name))),
    );
  }
  if (!directories.length && !payload?.parent) {
    state.list.appendChild(
      el("div", "（这里没有子文件夹）", "padding:6px 10px;color:#889;"),
    );
  }
  for (const drive of Array.isArray(payload?.drives) ? payload.drives : []) {
    const driveButton = el(
      "button",
      drive,
      "cursor:pointer;padding:3px 10px;border-radius:6px;border:1px solid #3d3d55;background:#22222f;color:#cfd6e4;font:inherit;",
    );
    driveButton.addEventListener("click", () => void navigate(drive));
    state.drivesRow.appendChild(driveButton);
  }
}

async function navigate(path) {
  state.list.textContent = "正在读取…";
  state.errorLabel.textContent = "";
  try {
    renderPayload(await fetchDirectories(path));
  } catch (error) {
    state.list.textContent = "";
    state.errorLabel.textContent = String(error?.message || error);
  }
}

async function openPicker(startPath, onPick) {
  buildDialog();
  state.onPick = onPick;
  state.current = "";
  state.overlay.style.display = "flex";
  await navigate(startPath || "");
  if (!state.current) {
    await navigate("");
  }
}

function installPicker(node) {
  if (!node || node[INSTALLED_FLAG]) return;
  const pathWidget = findPathWidget(node);
  if (!pathWidget) return;
  const button = node.addWidget?.(
    "button",
    PICKER_LABEL,
    null,
    () => {
      const current = String(findPathWidget(node)?.value ?? "");
      void openPicker(current, (picked) => {
        const widget = findPathWidget(node);
        if (!widget || !picked) return;
        widget.value = picked;
        widget.callback?.(picked);
        node.setDirtyCanvas?.(true, true);
      });
    },
    { serialize: false },
  );
  if (!button) return;
  node[INSTALLED_FLAG] = true;
  button.serialize = false;
  button.options = button.options || {};
  button.options.serialize = false;

  const pathIndex = node.widgets.indexOf(pathWidget);
  const buttonIndex = node.widgets.indexOf(button);
  if (pathIndex >= 0 && buttonIndex >= 0) {
    node.widgets.splice(buttonIndex, 1);
    node.widgets.splice(
      pathIndex > buttonIndex ? pathIndex : pathIndex + 1,
      0,
      button,
    );
  }
}

app.registerExtension({
  name: "Lingzhi.FolderPicker",
  beforeRegisterNodeDef(nodeType, nodeData) {
    if (!NODE_TYPES.has(String(nodeData?.name || ""))) return;
    const created = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      const result = created ? created.apply(this, arguments) : undefined;
      installPicker(this);
      setTimeout(() => installPicker(this), 0);
      return result;
    };
  },
  nodeCreated(node) {
    if (isTarget(node)) installPicker(node);
  },
});
