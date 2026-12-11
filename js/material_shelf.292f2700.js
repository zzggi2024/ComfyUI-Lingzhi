// 灵智素材库 · 按原节点写法复刻：单张大图 + 顶部拉手按钮 + 悬停箭头 + 竖排随机
import { app } from "/scripts/app.js";
import { api } from "/scripts/api.js";
import { createCropLayer } from "./material_crop.b3b11ff8.js";

const NODE_NAME = "LZ-Lingzhi_MaterialLibrary";
const ALL_TAG = "全部";
const FAVORITES_TAG = "__favorites__";
const SHELF_HEIGHT = 430;
const UPLOAD_PREFIX = "@upload/";
const FILE_PREFIX = "@file/";
const UPLOAD_FOLDER = "LZ-material";
const CHUNK_SIZE = 120;
const UI_KEY = "lz_material";

function ensureStyles() {
  if (document.getElementById("lingzhi-material-style")) return;
  const style = document.createElement("style");
  style.id = "lingzhi-material-style";
  style.textContent = `
.lz-material{
  --lz-line:#3a3f4a; --lz-panel:#242833; --lz-text:#ddd; --lz-muted:#999; --lz-accent:#d79a3f;
  position:relative; display:flex; flex-direction:column;
  width:100%; height:100%; margin:0; box-sizing:border-box;
  padding:0 0 1px; color:#ccc; font:12px/1.4 "Microsoft YaHei",sans-serif;
  user-select:none; background:transparent; overflow:hidden;
}
.lz-action{display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 4px;flex:0 0 auto;}
.lz-action button{width:100%;height:28px;min-height:28px;padding:0 10px;border:1px solid #6e7581;border-radius:7px;background:#242833;color:#ddd;font:13px/26px "Microsoft YaHei",sans-serif;cursor:pointer;transition:background .2s,border-color .2s;}
.lz-action button:hover{background:#313745;border-color:#9aa3b5}
.lz-action button:active{transform:translateY(1px)}
.lz-action button:disabled{opacity:.6;cursor:default}
.lz-batchbar .lz-stop{flex:0 0 auto;height:20px;padding:0 8px;border:1px solid rgba(201,106,95,.55);border-radius:5px;background:rgba(201,106,95,.12);color:#e6b3ab;font:11px/18px inherit;cursor:pointer;white-space:nowrap;}
.lz-batchbar .lz-stop:hover{color:#ffd9d2;border-color:#c96a5f;background:rgba(201,106,95,.24)}
.lz-batchbar .lz-stop[hidden]{display:none}
.lz-progress{display:flex;align-items:center;gap:8px;flex:0 0 auto;height:20px;margin:0 0 6px;}
.lz-progress[hidden]{display:none}
.lz-progress-text{color:#e2b276;font:11px/1 "Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap;}
.lz-progress-track{flex:1 1 auto;height:4px;border-radius:2px;background:#2b2f38;overflow:hidden;}
.lz-progress-fill{width:0;height:100%;border-radius:2px;background:#d79a3f;transition:width .2s ease;}
.lz-action button{
  flex:1 1 auto;height:30px;min-width:0;padding:0 8px;border:1px solid #6e7581;
  border-radius:8px 8px 0 0;background:#242833;color:#ddd;
  font:13px/28px "Microsoft YaHei",sans-serif;cursor:pointer;
  transition:background .2s,border-color .2s;
}
.lz-action button:hover{background:#313745;border-color:#9aa3b5}
.lz-action button:active{transform:translateY(1px)}
.lz-action .cat{color:#c8955a}
.lz-action .count{color:#8a91a0;font-size:11px;font-variant-numeric:tabular-nums}
.lz-stage{
  position:relative; flex:1 1 auto; min-height:0; width:100%; box-sizing:border-box;
  display:flex; flex-direction:column; align-items:center; padding:2px 0;
}
.lz-figure{position:relative;flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;}
.lz-viewport{display:contents}
.lz-viewport.is-cropped{display:block;position:relative;overflow:hidden;flex:0 0 auto;}
.lz-viewport.is-cropped .lz-preview{position:absolute;max-width:none;max-height:none;}
.lz-preview{display:block;max-width:100%;max-height:100%;object-fit:contain;user-select:none;}
.lz-dims{flex:0 0 auto;text-align:center;color:#999;font-size:11px;line-height:15px;font-variant-numeric:tabular-nums;}
.lz-status{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:7px;padding:16px;text-align:center;color:#9aa0ab;overflow-wrap:anywhere;}
.lz-status strong{color:#e4e7ec;font-size:13px;font-weight:500}
.lz-status button{
  height:28px;padding:0 12px;border:1px solid #6e7581;border-radius:7px;background:#242833;
  color:#ddd;font:inherit;cursor:pointer;transition:background .2s,border-color .2s;
}
.lz-status button:hover{background:#313745;border-color:#9aa3b5}
.lz-hover{position:absolute;inset:0;pointer-events:none;}
.lz-stage:hover .lz-hover,.lz-stage:focus-within .lz-hover{pointer-events:none}
.lz-nav{
  position:absolute;top:50%;transform:translateY(-50%);display:grid;place-items:center;
  width:34px;height:56px;padding:0;border:0;border-radius:0;background:#20252b66;
  color:#fff;font:34px/1 sans-serif;cursor:pointer;pointer-events:auto;
  opacity:0;transition:opacity .12s,background .2s;
}.lz-stage:hover .lz-nav{opacity:1}
.lz-nav:hover{background:#20252bcc}
.lz-nav:active{background:#2a303acc}
.lz-nav.prev{left:0}
.lz-nav.next{right:0}
.lz-toast{
  position:absolute;left:50%;top:6px;transform:translateX(-50%) translateY(-4px);
  padding:5px 11px;border-radius:6px;background:rgba(36,40,51,.94);color:#e3cba4;font-size:11px;
  opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;
}
.lz-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.lz-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(8,9,12,.62);padding:24px;}
.lz-modal[hidden]{display:none}
.lz-modal-panel{
  display:flex;flex-direction:column;gap:8px;width:min(1080px,94vw);height:min(720px,88vh);
  padding:14px 16px 12px;box-sizing:border-box;background:#1a1d23;color:#ddd;
  border:1px solid #333844;border-radius:12px;box-shadow:0 24px 70px rgba(0,0,0,.55);
  font:12px/1.4 "Microsoft YaHei",sans-serif;
}
.lz-modal-head{display:flex;align-items:center;gap:10px;flex:0 0 auto;}
.lz-modal-title{font-size:13px;color:#e6e9ef;letter-spacing:.02em}
.lz-modal-title b{color:#d79a3f;font-weight:500}
.lz-modal-count{color:#8a91a0;font-size:11px;font-variant-numeric:tabular-nums}
.lz-close{
  margin-left:auto;width:26px;height:26px;padding:0;border:1px solid #3a3f4a;border-radius:7px;
  background:#242833;color:#9aa0ab;font:15px/1 sans-serif;cursor:pointer;transition:color .2s,border-color .2s;
}
.lz-close:hover{color:#e6e9ef;border-color:#6e7581}
.lz-g-head{display:flex;align-items:center;gap:6px;min-width:0;flex:0 0 auto;}
.lz-tabs{display:flex;gap:5px;flex:1 1 0;min-width:0;overflow-x:auto;scrollbar-width:none;}
.lz-tabs::-webkit-scrollbar{display:none}
.lz-tab{
  flex:0 0 auto;height:26px;padding:0 10px;border:1px solid #3a3f4a;border-radius:7px;
  background:#242833;color:#9aa0ab;font:inherit;cursor:pointer;white-space:nowrap;
  transition:background .2s,border-color .2s,color .2s;
}
.lz-tab:hover{color:#e6e9ef;border-color:#6e7581}
.lz-tab[aria-pressed="true"]{background:#d79a3f;border-color:#d79a3f;color:#1a1d23;font-weight:500}
.lz-sub-tabs{flex:0 0 auto;gap:4px;padding-top:1px;overflow:visible;}
.lz-sub-tabs[hidden]{display:none}
.lz-crumbs{display:flex;align-items:center;gap:2px;flex:0 0 auto;font-size:11px;color:#767d8c;overflow-x:auto;scrollbar-width:none;}
.lz-crumbs::-webkit-scrollbar{display:none}
.lz-crumbs[hidden]{display:none}
.lz-crumb{border:0;background:none;padding:0 2px;color:#9aa0ab;font:inherit;cursor:pointer;white-space:nowrap;}
.lz-crumb:hover{color:#e6e9ef}
.lz-crumb[aria-pressed="true"]{color:#d79a3f}
.lz-crumb-sep{color:#4b515e;}
.lz-tab.lz-tab-sub{height:22px;padding:0 9px;font-size:11px;border-radius:6px;background:#1b1e25}
.lz-tab.lz-tab-sub[aria-pressed="true"]{background:#d79a3f;border-color:#d79a3f;color:#1a1d23}
.lz-fav{
  flex:0 0 auto;height:26px;padding:0 9px;border:1px solid #3a3f4a;border-radius:7px;
  background:#242833;color:#9aa0ab;font:11px/1 "Microsoft YaHei",sans-serif;cursor:pointer;
  font-variant-numeric:tabular-nums;transition:color .2s,border-color .2s,background .2s;
}
.lz-fav:hover{color:#f2c14e;border-color:#6e7581}
.lz-fav[aria-pressed="true"]{color:#f2c14e;border-color:rgba(242,193,78,.5);background:rgba(242,193,78,.12)}
.lz-search{
.lz-fav-clear{flex:0 0 auto;height:26px;padding:0 8px;border:1px solid #3a3f4a;border-radius:7px;background:#1b1e25;color:#9aa0ab;font:12px/24px "Microsoft YaHei",sans-serif;cursor:pointer;white-space:nowrap;}
.lz-fav-clear:hover{color:#e6b3ab;border-color:rgba(201,106,95,.55);background:rgba(201,106,95,.12)}
.lz-fav-clear[data-armed="true"]{color:#ffd9d2;border-color:#c96a5f;background:rgba(201,106,95,.24)}
.lz-fav-clear[hidden]{display:none}
  flex:0 0 auto;height:30px;padding:0 10px;border:1px solid #3a3f4a;border-radius:7px;
  background:#14161b;color:#ddd;font:inherit;outline:none;transition:border-color .2s;
}
.lz-search::placeholder{color:#636a78}
.lz-search:focus{border-color:#d79a3f}
.lz-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:3px;}
.lz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:9px;align-content:start;}
.lz-tile{
  position:relative;aspect-ratio:3/4;border-radius:7px;overflow:hidden;background:#242833;
  border:1px solid transparent;cursor:pointer;transition:border-color .2s,transform .12s;
}
.lz-tile:hover{border-color:#6e7581;transform:translateY(-1px)}
.lz-tile.is-active{border-color:#d79a3f;box-shadow:inset 0 0 0 1px #d79a3f}
.lz-tile img{display:block;width:100%;height:100%;object-fit:cover;}
.lz-tile.is-broken img{visibility:hidden}
.lz-tile.is-broken::after{content:"读不出";position:absolute;inset:0;display:grid;place-items:center;color:#636a78;font-size:11px}
.lz-star{
  position:absolute;right:3px;bottom:2px;padding:0 2px;color:#9aa0ab;font:14px/1 sans-serif;
  cursor:pointer;text-shadow:0 1px 3px #000c;transition:color .2s,transform .12s;
}
.lz-star:hover{color:#f2c14e}
.lz-star[aria-pressed="true"]{color:#f2c14e}
.lz-badge{
  position:absolute;left:4px;top:4px;padding:0 4px;border-radius:4px;background:rgba(215,154,63,.94);
  color:#1a1d23;font:10px/15px sans-serif;font-weight:500;
}
.lz-sentinel{height:1px}
.lz-empty{display:grid;place-content:center;justify-items:center;gap:8px;flex:1 1 auto;text-align:center;color:#8a91a0;}
.lz-empty[hidden]{display:none}
.lz-empty strong{color:#e4e7ec;font-size:13px;font-weight:500}
.lz-fav-badge{
  position:absolute;top:6px;right:6px;z-index:5;display:grid;place-items:center;
  width:30px;height:30px;padding:0;border:1px solid rgba(255,255,255,.22);border-radius:8px;
  background:rgba(18,20,24,.55);color:#8b93a1;font:18px/1 sans-serif;cursor:pointer;
  transition:color .16s,background .16s,border-color .16s,transform .1s;
}
.lz-fav-badge:hover{color:#f2c14e;border-color:rgba(242,193,78,.5);background:rgba(18,20,24,.82)}
.lz-fav-badge:active{transform:scale(.94)}
.lz-fav-badge[aria-pressed="true"]{color:#f2c14e;border-color:rgba(242,193,78,.62);background:rgba(242,193,78,.16)}
.lz-fav-badge[disabled]{display:none}
.lz-batchbar{display:flex;align-items:center;gap:10px;flex:0 0 auto;height:26px;margin:0 0 6px;padding:0 2px;box-sizing:border-box;font:11px/1 "Microsoft YaHei",sans-serif;color:#c9ced8;}
.lz-batchbar[hidden]{display:none}
.lz-scope{display:flex;gap:2px;}
.lz-scope button{height:20px;padding:0 8px;border:1px solid #3a3f4a;border-radius:5px;background:#1b1e25;color:#9aa0ab;font:11px/18px inherit;cursor:pointer;}
.lz-scope button[aria-pressed="true"]{background:#d79a3f;border-color:#d79a3f;color:#1a1d23;}
.lz-batch-count,.lz-batch-random{display:flex;align-items:center;gap:4px;color:#9aa0ab;white-space:nowrap;}
.lz-batch-count input{width:52px;height:20px;padding:0 4px;border:1px solid #3a3f4a;border-radius:5px;background:#12141a;color:#ddd;font:11px/18px inherit;}
.lz-batch-random input{width:14px;height:14px;margin:0;accent-color:#d79a3f;}
.lz-crop{position:absolute;inset:0;z-index:8;pointer-events:none;}
.lz-crop[hidden]{display:none}
.lz-crop-side{
  position:absolute;left:2px;top:6px;display:flex;flex-direction:column;gap:1px;width:40px;
  padding:3px 0;border-radius:6px;background:rgba(14,16,20,.55);pointer-events:auto;z-index:2;
}
.lz-crop-side button{padding:2px 0;border:0;border-radius:4px;background:transparent;color:#cfd3da;font:11px/16px sans-serif;cursor:pointer;transition:background .2s,color .2s}
.lz-crop-side button:hover{background:rgba(255,255,255,.12);color:#fff}
.lz-crop-side button[aria-pressed="true"]{color:#d79a3f;background:rgba(215,154,63,.2)}
.lz-crop-side .lz-crop-reset{margin-top:6px;color:#c96a5f}
.lz-crop-area{position:absolute;overflow:hidden;cursor:crosshair;touch-action:none;pointer-events:auto;}
.lz-crop-rect{position:absolute;box-sizing:border-box;border:1px solid #d79a3f;box-shadow:0 0 0 9999px rgba(0,0,0,.45);cursor:move;}
.lz-crop-grip{position:absolute;width:11px;height:11px;margin:-6px 0 0 -6px;border:1px solid #101216;border-radius:2px;background:#d79a3f}
.lz-crop-grip-nw{left:0;top:0;cursor:nwse-resize}
.lz-crop-grip-n{left:50%;top:0;cursor:ns-resize}
.lz-crop-grip-ne{left:100%;top:0;cursor:nesw-resize}
.lz-crop-grip-e{left:100%;top:50%;cursor:ew-resize}
.lz-crop-grip-se{left:100%;top:100%;cursor:nwse-resize}
.lz-crop-grip-s{left:50%;top:100%;cursor:ns-resize}
.lz-crop-grip-sw{left:0;top:100%;cursor:nesw-resize}
.lz-crop-grip-w{left:0;top:50%;cursor:ew-resize}
.lz-crop-area[data-ratio="fixed"] .lz-crop-grip-n,.lz-crop-area[data-ratio="fixed"] .lz-crop-grip-s,.lz-crop-area[data-ratio="fixed"] .lz-crop-grip-e,.lz-crop-area[data-ratio="fixed"] .lz-crop-grip-w{display:none}
.lz-crop-tip{position:absolute;right:6px;bottom:2px;color:#d5d9e0;font-size:10px;pointer-events:none;text-shadow:0 1px 3px #000}
`;
  document.head.append(style);
}

function thumbnailUrl(path) {
  return api.apiURL(`/lingzhi/material/thumb?path=${encodeURIComponent(path)}`);
}

function imageUrl(path) {
  const value = String(path || "");
  if (value.startsWith(FILE_PREFIX)) {
    return api.apiURL(
      `/lingzhi/material/file?path=${encodeURIComponent(value.slice(FILE_PREFIX.length))}`,
    );
  }
  if (value.startsWith(UPLOAD_PREFIX)) {
    const rest = value.slice(UPLOAD_PREFIX.length);
    const slash = rest.lastIndexOf("/");
    const name = slash >= 0 ? rest.slice(slash + 1) : rest;
    const subfolder = slash >= 0 ? rest.slice(0, slash) : "";
    return api.apiURL(
      `/view?filename=${encodeURIComponent(name)}&subfolder=${encodeURIComponent(subfolder)}&type=input`,
    );
  }
  return api.apiURL(`/lingzhi/material/image?path=${encodeURIComponent(value)}`);
}

function readJsonObject(text) {
  try {
    const data = JSON.parse(String(text || "").trim() || "{}");
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

function categoryLabel(value) {
  const tag = String(value || ALL_TAG);
  if (tag === ALL_TAG) return ALL_TAG;
  if (tag === FAVORITES_TAG) return "收藏";
  return tag.split("/").filter(Boolean).join(" / ");
}

function topCategory(value) {
  return String(value || ALL_TAG).split("/")[0] || ALL_TAG;
}

async function requestJson(url, options) {
  const response = await api.fetchApi(url, options);
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) throw new Error(data.error || `请求失败：${response.status}`);
  return data;
}

let hoveredShelf = null;

function buildShelf(node, widgets) {
  const state = {
    root: "",
    categories: [],
    items: [],
    view: [],
    favorites: new Set(),
    error: "",
    loading: true,
    rendered: 0,
    previewToken: 0,
  };

  const root = document.createElement("div");
  root.className = "lz-material";


  const action = document.createElement("div");
  action.className = "lz-action";
  const choose = document.createElement("button");
  choose.type = "button";
  choose.className = "lz-choose";
  choose.textContent = "选择其它文件夹";
  choose.addEventListener("click", () => {
    void pickFolder();
  });
  const browse = document.createElement("button");
  browse.type = "button";
  browse.className = "lz-browse";
  const browseCat = document.createElement("span");
  browseCat.className = "cat";
  const browseCount = document.createElement("span");
  browseCount.className = "count";
  browse.append("去图库选择 · ", browseCat, browseCount);
  const stop = document.createElement("button");
  stop.type = "button";
  stop.className = "lz-stop";
  stop.textContent = "停止批量任务";
  stop.hidden = true;
  stop.addEventListener("click", () => {
    void stopBatch();
  });
  action.append(choose, browse);

  const progress = document.createElement("div");
  progress.className = "lz-progress";
  progress.hidden = true;
  const progressText = document.createElement("span");
  progressText.className = "lz-progress-text";
  const progressTrack = document.createElement("div");
  progressTrack.className = "lz-progress-track";
  const progressFill = document.createElement("div");
  progressFill.className = "lz-progress-fill";
  progressTrack.append(progressFill);
  progress.append(progressText, progressTrack);

  const stage = document.createElement("div");
  stage.className = "lz-stage";
  const figure = document.createElement("div");
  figure.className = "lz-figure";
  const viewport = document.createElement("div");
  viewport.className = "lz-viewport";
  const preview = document.createElement("img");
  preview.className = "lz-preview";
  preview.draggable = false;
  preview.alt = "";
  viewport.append(preview);
  figure.append(viewport);
  const dims = document.createElement("div");
  dims.className = "lz-dims";
  const status = document.createElement("div");
  status.className = "lz-status";
  const hover = document.createElement("div");
  hover.className = "lz-hover";
  const prevButton = document.createElement("button");
  prevButton.type = "button";
  prevButton.className = "lz-nav prev";
  prevButton.title = "上一张（←）";
  prevButton.textContent = "‹";
  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "lz-nav next";
  nextButton.title = "下一张（→）";
  nextButton.textContent = "›";
  hover.append(prevButton, nextButton);
  const toast = document.createElement("div");
  toast.className = "lz-toast";
  const favBadge = document.createElement("button");
  favBadge.type = "button";
  favBadge.className = "lz-fav-badge";
  favBadge.title = "收藏当前图像（S）";
  const favIcon = document.createElement("span");
  favIcon.className = "lz-fav-icon";
  favIcon.textContent = "★";
  favBadge.append(favIcon);
  favBadge.addEventListener("click", event => {
    event.stopPropagation();
    const path = String(widgets.image?.value || "");
    if (path) void toggleFavorite(path);
  });
  const batchBar = document.createElement("div");
  batchBar.className = "lz-batchbar";
  batchBar.hidden = true;
  const scopeChips = document.createElement("div");
  scopeChips.className = "lz-scope";
  const scopeAll = document.createElement("button");
  scopeAll.type = "button";
  scopeAll.textContent = "全部";
  scopeAll.dataset.scope = "全部";
  const scopeFav = document.createElement("button");
  scopeFav.type = "button";
  scopeFav.textContent = "收藏";
  scopeFav.dataset.scope = "收藏";
  scopeChips.append(scopeAll, scopeFav);
  const countWrap = document.createElement("label");
  countWrap.className = "lz-batch-count";
  countWrap.title = "0 表示全部输出";
  const countLabel = document.createElement("span");
  countLabel.textContent = "数量";
  const countInput = document.createElement("input");
  countInput.type = "number";
  countInput.min = "0";
  countInput.step = "1";
  countInput.value = "0";
  countWrap.append(countLabel, countInput);
  const randomWrap = document.createElement("label");
  randomWrap.className = "lz-batch-random";
  randomWrap.title = "数量大于 0 时：随机挑还是按顺序取";
  const randomInput = document.createElement("input");
  randomInput.type = "checkbox";
  const randomLabel = document.createElement("span");
  randomLabel.textContent = "随机";
  randomWrap.append(randomInput, randomLabel);
  batchBar.append(stop, scopeChips, countWrap, randomWrap);

  stage.append(figure, dims, status, hover, toast, favBadge);
  root.append(action, progress, batchBar, stage);

  const modal = document.createElement("div");
  modal.className = "lz-modal";
  modal.hidden = true;
  const panel = document.createElement("div");
  panel.className = "lz-modal-panel";
  const modalHead = document.createElement("div");
  modalHead.className = "lz-modal-head";
  const modalTitle = document.createElement("div");
  modalTitle.className = "lz-modal-title";
  const modalCount = document.createElement("div");
  modalCount.className = "lz-modal-count";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "lz-close";
  closeButton.title = "关闭";
  closeButton.textContent = "×";
  modalHead.append(modalTitle, modalCount, closeButton);

  const galleryHead = document.createElement("div");
  galleryHead.className = "lz-g-head";
  const tabs = document.createElement("div");
  tabs.className = "lz-tabs";
  const favButton = document.createElement("button");
  favButton.type = "button";
  favButton.className = "lz-fav";
  favButton.title = "只看收藏";
  const clearFav = document.createElement("button");
  clearFav.type = "button";
  clearFav.className = "lz-fav-clear";
  clearFav.textContent = "取消全部收藏";
  clearFav.hidden = true;
  galleryHead.append(tabs, favButton, clearFav);
  const subTabs = document.createElement("div");
  subTabs.className = "lz-tabs lz-sub-tabs";
  subTabs.hidden = true;
  const crumbs = document.createElement("div");
  crumbs.className = "lz-crumbs";
  crumbs.hidden = true;

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.className = "lz-search";
  searchInput.placeholder = "搜文件名或分类";
  searchInput.autocomplete = "off";
  searchInput.value = String(widgets.search?.value || "");

  const scroll = document.createElement("div");
  scroll.className = "lz-scroll";
  const grid = document.createElement("div");
  grid.className = "lz-grid";
  const sentinel = document.createElement("div");
  sentinel.className = "lz-sentinel";
  scroll.append(grid, sentinel);
  const empty = document.createElement("div");
  empty.className = "lz-empty";
  empty.hidden = true;

  panel.append(modalHead, galleryHead, crumbs, subTabs, searchInput, scroll, empty);
  modal.append(panel);
  document.body.append(modal);

  const cropMap = () => readJsonObject(widgets.crop?.value);
  const writeCropMap = map => {
    if (widgets.crop) widgets.crop.value = JSON.stringify(map);
  };

  const cropLayer = createCropLayer({
    stage,
    preview,
    onApply: rect => {
      const path = String(widgets.image?.value || "");
      if (!path) return;
      const map = cropMap();
      map[path] = rect;
      writeCropMap(map);
      renderGallery();
      applyCropView();
      showToast("已裁剪");
    },
    onReset: () => {
      const path = String(widgets.image?.value || "");
      const map = cropMap();
      delete map[path];
      writeCropMap(map);
      renderGallery();
      applyCropView();
      showToast("已复原");
    },
    onClose: () => {
      dims.hidden = false;
      applyCropView();
    },
  });

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function filteredItems() {
    const category = String(widgets.category?.value || ALL_TAG);
    const term = String(widgets.search?.value || "").trim().toLowerCase();
    let items = state.items;
    if (category === FAVORITES_TAG) {
      items = items.filter(item => state.favorites.has(item.path));
    } else if (category !== ALL_TAG) {
      const prefix = `${category.replace(/\/+$/, "")}/`;
      items = items.filter(item => item.path.startsWith(prefix));
    }
    if (term) {
      items = items.filter(item =>
        `${item.path} ${item.category}`.toLowerCase().includes(term),
      );
    }
    return items;
  }

  function childFolders(prefix) {
    if (!prefix) return [];
    const head = `${prefix.replace(/\/+$/, "")}/`;
    const found = new Set();
    for (const item of state.items) {
      if (!item.path.startsWith(head)) continue;
      const rest = item.path.slice(head.length).split("/");
      if (rest.length > 1 && rest[0]) {
        const name = rest[0];
        if (name.toLowerCase() === "img" || name.toLowerCase() === "thumbs") continue;
        found.add(name);
      }
    }
    return [...found].sort((a, b) => a.localeCompare(b, "zh"));
  }

  function updateDims() {
    const width = preview.naturalWidth;
    const height = preview.naturalHeight;
    dims.textContent = width && height ? `${width} × ${height}` : "";
    hover.hidden = !(width && height);
  }

  function resetCropView() {
    viewport.classList.remove("is-cropped");
    viewport.style.cssText = "";
    preview.style.cssText = "";
    updateDims();
  }

  function applyCropView() {
    const path = String(widgets.image?.value || "");
    const rect = cropMap()[path];
    const width = preview.naturalWidth;
    const height = preview.naturalHeight;
    if (!rect || !width || !height) {
      resetCropView();
      return;
    }
    const cropWidth = Math.max(1, rect[2] * width);
    const cropHeight = Math.max(1, rect[3] * height);
    const box = figure.getBoundingClientRect();
    if (!box.width || !box.height) {
      resetCropView();
      return;
    }
    const scale = Math.min(box.width / cropWidth, box.height / cropHeight);
    viewport.classList.add("is-cropped");
    viewport.style.width = `${Math.round(cropWidth * scale)}px`;
    viewport.style.height = `${Math.round(cropHeight * scale)}px`;
    preview.style.position = "absolute";
    preview.style.width = `${Math.round(width * scale)}px`;
    preview.style.height = `${Math.round(height * scale)}px`;
    preview.style.left = `${-Math.round(rect[0] * width * scale)}px`;
    preview.style.top = `${-Math.round(rect[1] * height * scale)}px`;
    preview.style.maxWidth = "none";
    preview.style.maxHeight = "none";
    dims.textContent = `${Math.round(cropWidth)} × ${Math.round(cropHeight)}`;
    hover.hidden = false;
  }

  function renderStatus() {
    status.replaceChildren();
    status.hidden = false;
    if (state.error) {
      const strong = document.createElement("strong");
      strong.textContent = state.error;
      status.append(strong);
      return;
    }
    if (state.loading) {
      const strong = document.createElement("strong");
      strong.textContent = "正在读取素材库…";
      status.append(strong);
      return;
    }
    if (state.items.length === 0) {
      const strong = document.createElement("strong");
      strong.textContent = "图库为空";
      const path = document.createElement("div");
      path.className = "path";
      path.textContent = `请将图库文件放入：${state.root}`;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "📂 打开素材目录";
      button.addEventListener("click", () => {
        void openFolder(path);
      });
      status.append(strong, path, button);
      return;
    }
    if (!widgets.image?.value) {
      const strong = document.createElement("strong");
      strong.textContent = "还没有选素材";
      const hint = document.createElement("div");
      hint.textContent = "点上面的「去图库选择」，或用 ← → 切换";
      status.append(strong, hint);
      return;
    }
    status.hidden = true;
  }

  function updateBrowse() {
    const view = filteredItems();
    browseCat.textContent = categoryLabel(widgets.category?.value);
    browseCount.textContent = state.items.length ? ` · ${view.length}张` : "";
    modalTitle.replaceChildren("灵智素材库 · ", Object.assign(document.createElement("b"), {
      textContent: categoryLabel(widgets.category?.value),
    }));
    modalCount.textContent = `${view.length} 张`;
  }

  function updateTabs() {
    tabs.replaceChildren();
    const current = String(widgets.category?.value || ALL_TAG);
    const top = topCategory(current);
    const entries = [
      [ALL_TAG, ALL_TAG],
      ...state.categories.map(name => [name, name]),
    ];
    for (const [value, label] of entries) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lz-tab";
      button.textContent = label;
      button.dataset.tag = value;
      button.setAttribute("aria-pressed", String(top === value));
      tabs.append(button);
    }
    const validFavorites = state.items.reduce(
      (total, item) => total + (state.favorites.has(item.path) ? 1 : 0),
      0,
    );
    favButton.textContent = `★ ${validFavorites}`;
    clearFav.hidden = validFavorites === 0;
    favButton.setAttribute("aria-pressed", String(top === FAVORITES_TAG));

    const prefix =
      current === ALL_TAG || current === FAVORITES_TAG ? "" : current.replace(/\/+$/, "");
    crumbs.replaceChildren();
    crumbs.hidden = !prefix;
    if (prefix) {
      const parts = prefix.split("/").filter(Boolean);
      const chain = [
        [ALL_TAG, ALL_TAG],
        ...parts.map((name, index) => [parts.slice(0, index + 1).join("/"), name]),
      ];
      chain.forEach(([value, label], index) => {
        if (index) {
          const separator = document.createElement("span");
          separator.className = "lz-crumb-sep";
          separator.textContent = "›";
          crumbs.append(separator);
        }
        const crumb = document.createElement("button");
        crumb.type = "button";
        crumb.className = "lz-crumb";
        crumb.textContent = label;
        crumb.dataset.tag = value;
        crumb.setAttribute("aria-pressed", String(index === chain.length - 1));
        crumbs.append(crumb);
      });
    }

    subTabs.replaceChildren();
    const children = prefix ? childFolders(prefix) : [];
    subTabs.hidden = !children.length;
    if (!children.length) return;
    for (const [value, label] of [[ALL_TAG, ALL_TAG], ...children.map(name => [name, name])]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lz-tab lz-tab-sub";
      button.textContent = label;
      button.dataset.sub = value;
      button.setAttribute("aria-pressed", String(value === ALL_TAG));
      subTabs.append(button);
    }
  }

  function createTile(item) {
    const tile = document.createElement("div");
    tile.className = "lz-tile";
    tile.dataset.path = item.path;
    tile.title = item.path;
    if (item.path === String(widgets.image?.value || "")) tile.classList.add("is-active");
    if (cropMap()[item.path]) {
      const badge = document.createElement("span");
      badge.className = "lz-badge";
      badge.textContent = "裁";
      tile.append(badge);
    }
    const picture = document.createElement("img");
    picture.loading = "lazy";
    picture.draggable = false;
    picture.alt = item.title || item.name;
    picture.src = thumbnailUrl(item.path);
    picture.addEventListener("error", () => tile.classList.add("is-broken"));
    const star = document.createElement("span");
    star.className = "lz-star";
    star.dataset.star = item.path;
    star.textContent = "★";
    star.title = "收藏";
    star.setAttribute("aria-pressed", String(state.favorites.has(item.path)));
    tile.append(picture, star);
    return tile;
  }

  function appendChunk() {
    if (!state.view.length) return;
    const slice = state.view.slice(state.rendered, state.rendered + CHUNK_SIZE);
    for (const item of slice) grid.append(createTile(item));
    state.rendered += slice.length;
    sentinel.hidden = state.rendered >= state.view.length;
  }

  function renderGallery() {
    state.view = filteredItems();
    state.rendered = 0;
    grid.replaceChildren();
    scroll.scrollTop = 0;
    updateTabs();
    updateBrowse();
    empty.replaceChildren();
    empty.hidden = true;
    if (!state.error && state.items.length && state.view.length === 0) {
      const strong = document.createElement("strong");
      strong.textContent = "没有匹配的素材";
      empty.append(strong);
      empty.hidden = false;
    }
    appendChunk();
  }

  function renderAll() {
    updateTabs();
    updateBrowse();
    renderStatus();
    void loadPreview();
  }

  function markActiveTile() {
    const path = String(widgets.image?.value || "");
    for (const tile of grid.children) {
      tile.classList.toggle("is-active", tile.dataset.path === path);
      const star = tile.querySelector(".lz-star");
      star?.setAttribute("aria-pressed", String(state.favorites.has(tile.dataset.path)));
    }
  }

  async function loadPreview() {
    const path = String(widgets.image?.value || "");
    const token = ++state.previewToken;
    if (!path) {
      preview.removeAttribute("src");
      dims.textContent = "";
      hover.hidden = true;
      renderStatus();
      return;
    }
    const next = new Image();
    next.draggable = false;
    next.alt = path;
    next.src = imageUrl(path);
    try {
      await next.decode();
    } catch {
      if (token !== state.previewToken) return;
      dims.textContent = "";
      state.error = `读不出这张素材：${path}`;
      renderStatus();
      return;
    }
    if (token !== state.previewToken) return;
    state.error = "";
    preview.src = next.src;
    applyCropView();
    renderStatus();
    markActiveTile();
  }

  function select(path) {
    if (!path) return;
    if (widgets.image) widgets.image.value = path;
    updateChooseLabel();
    syncFavBadge();
    markActiveTile();
    void loadPreview();
  }

  function updateChooseLabel() {
    const value = String(widgets.image?.value || "");
    const name = value ? value.split("/").pop() : "";
    choose.title = name ? `当前：${name}（点击换成电脑上的图片）` : "选择电脑上的一张图片";
  }

  function syncFavBadge() {
    const path = String(widgets.image?.value || "");
    const active = Boolean(path) && state.favorites.has(path);
    favBadge.setAttribute("aria-pressed", String(active));
    favBadge.disabled = !path;
    favBadge.title = active ? "取消收藏（S）" : "收藏当前图像（S）";
  }

  function repairWidgets() {
    const image = String(widgets.image?.value ?? "").trim();
    if ((image === "true" || image === "false") && widgets.image) {
      widgets.image.value = "";
    }
    const search = String(widgets.search?.value ?? "").trim();
    const crop = String(widgets.crop?.value ?? "").trim();
    if (search.startsWith("{") && !crop) {
      try {
        const parsed = JSON.parse(search);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          widgets.crop.value = search;
          widgets.search.value = "";
        }
      } catch {
        // 不是裁剪参数，保持原样
      }
    }
    searchInput.value = String(widgets.search?.value || "");
  }

  async function step(delta) {
    const current = String(widgets.image?.value || "");
    if (current.startsWith(FILE_PREFIX)) {
      try {
        const listing = await requestJson(
          `/lingzhi/material/folder?path=${encodeURIComponent(current.slice(FILE_PREFIX.length))}`,
        );
        const paths = Array.isArray(listing.paths) ? listing.paths : [];
        if (!paths.length) return;
        const index = paths.indexOf(current.slice(FILE_PREFIX.length));
        const next = paths[(index + delta + paths.length) % paths.length];
        if (next) select(`${FILE_PREFIX}${next}`);
      } catch (error) {
        state.error = error?.message || String(error);
        showToast(state.error);
      }
      return;
    }
    const view = filteredItems();
    if (!view.length) return;
    const index = view.findIndex(item => item.path === widgets.image?.value);
    const next = view[(index + delta + view.length) % view.length] ?? view[0];
    select(next.path);
  }

  async function pickFolder() {
    const original = choose.textContent;
    choose.disabled = true;
    choose.textContent = "请在弹窗里选择文件夹…";
    try {
      const data = await requestJson("/lingzhi/material/pick-folder", { method: "POST" });
      const folder = String(data.folder || "");
      if (!folder) return;
      const listing = await requestJson(
        `/lingzhi/material/folder?path=${encodeURIComponent(folder)}`,
      );
      const paths = Array.isArray(listing.paths) ? listing.paths : [];
      if (!paths.length) {
        showToast("这个文件夹里没有图片");
        return;
      }
      state.error = "";
      select(`${FILE_PREFIX}${paths[0]}`);
      const name = String(listing.folder || folder).split(/[\\/]/).filter(Boolean).pop() || "";
      showToast(`已载入文件夹：${name}（${paths.length} 张，← → 切换）`);
    } catch (error) {
      state.error = error?.message || String(error);
      showToast(state.error);
    } finally {
      choose.disabled = false;
      choose.textContent = original;
    }
  }

  function stepCategory(delta) {
    const entries = [ALL_TAG, ...state.categories, FAVORITES_TAG];
    const current = topCategory(widgets.category?.value);
    const index = Math.max(0, entries.indexOf(current));
    if (widgets.category) {
      widgets.category.value = entries[(index + delta + entries.length) % entries.length];
    }
    renderGallery();
    const view = filteredItems();
    if (view.length) select(view[0].path);
  }

  async function toggleFavorite(path) {
    if (!path) return;
    const next = !state.favorites.has(path);
    try {
      const data = await requestJson("/lingzhi/material/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, favorite: next }),
      });
      state.favorites = new Set(Array.isArray(data.favorites) ? data.favorites : []);
      showToast(next ? "已收藏" : "已取消收藏");
    } catch (error) {
      state.error = error?.message || String(error);
    }
    updateTabs();
    updateBrowse();
    syncFavBadge();
    markActiveTile();
    if (state.view.length || state.favorites.size) renderGallery();
  }

  async function openFolder(hintElement) {
    try {
      const data = await requestJson("/lingzhi/material/open-folder", { method: "POST" });
      if (hintElement && data.root) {
        hintElement.textContent = `把图片放进这个文件夹：${data.root}`;
      }
    } catch {
      if (hintElement) hintElement.textContent = `请手动打开：${state.root}`;
    }
  }

  function openCrop() {
    const path = String(widgets.image?.value || "");
    if (!path) return;
    closeGallery();
    resetCropView();
    dims.hidden = true;
    window.requestAnimationFrame(() => {
      cropLayer.open(cropMap()[path]);
    });
  }

  function openGallery() {
    modal.hidden = false;
    renderGallery();
    searchInput.focus({ preventScroll: true });
    searchInput.select();
  }

  function closeGallery() {
    modal.hidden = true;
  }

  async function refresh() {
    state.loading = true;
    renderStatus();
    try {
      const data = await requestJson("/lingzhi/material/list");
      state.root = String(data.root || "");
      state.categories = Array.isArray(data.categories) ? data.categories : [];
      state.items = Array.isArray(data.items) ? data.items : [];
      state.items.sort((a, b) => a.path.localeCompare(b.path, "zh", { numeric: true }));
      state.favorites = new Set(Array.isArray(data.favorites) ? data.favorites : []);
      state.error = "";
      const category = String(widgets.category?.value || ALL_TAG);
      const top = topCategory(category);
      if (
        top !== ALL_TAG &&
        top !== FAVORITES_TAG &&
        !state.categories.includes(top)
      ) {
        if (widgets.category) widgets.category.value = ALL_TAG;
      }
      if (!widgets.image?.value && state.items.length) {
        const order = filteredItems();
        if (order.length) select(order[0].path);
      }
    } catch (error) {
      state.error = error?.message || String(error);
    }
    state.loading = false;
    renderAll();
    updateChooseLabel();
    syncFavBadge();
    if (!modal.hidden) renderGallery();
  }

  browse.addEventListener("click", openGallery);
  closeButton.addEventListener("click", closeGallery);
  modal.addEventListener("click", event => {
    if (event.target === modal) closeGallery();
  });
  prevButton.addEventListener("click", () => void step(-1));
  nextButton.addEventListener("click", () => void step(1));

  tabs.addEventListener("click", event => {
    const tab = event.target.closest("[data-tag]");
    if (!tab) return;
    if (widgets.category) widgets.category.value = tab.dataset.tag;
    const view = filteredItems();
    if (view.length) select(view[0].path);
    renderGallery();
  });

  subTabs.addEventListener("click", event => {
    const tab = event.target.closest("[data-sub]");
    if (!tab) return;
    const prefix = String(widgets.category?.value || ALL_TAG).replace(/\/+$/, "");
    if (widgets.category) {
      widgets.category.value =
        tab.dataset.sub === ALL_TAG ? prefix : `${prefix}/${tab.dataset.sub}`;
    }
    const view = filteredItems();
    if (view.length) select(view[0].path);
    renderGallery();
  });

  crumbs.addEventListener("click", event => {
    const crumb = event.target.closest("[data-tag]");
    if (!crumb) return;
    if (widgets.category) widgets.category.value = crumb.dataset.tag;
    const view = filteredItems();
    if (view.length) select(view[0].path);
    renderGallery();
  });

  let clearArmed = false;
  let clearTimer = 0;
  function resetClearFav() {
    clearArmed = false;
    window.clearTimeout(clearTimer);
    clearFav.textContent = "取消全部收藏";
    clearFav.removeAttribute("data-armed");
  }

  clearFav.addEventListener("click", async () => {
    if (!clearArmed) {
      clearArmed = true;
      clearFav.textContent = "确认取消？";
      clearFav.setAttribute("data-armed", "true");
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(resetClearFav, 3000);
      return;
    }
    resetClearFav();
    try {
      const data = await requestJson("/lingzhi/material/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clear: true }),
      });
      state.favorites = new Set(Array.isArray(data.favorites) ? data.favorites : []);
      if (String(widgets.category?.value || ALL_TAG) === FAVORITES_TAG) {
        if (widgets.category) widgets.category.value = ALL_TAG;
      }
      showToast("已取消全部收藏");
      syncFavBadge();
    } catch (error) {
      state.error = error?.message || String(error);
    }
    updateTabs();
    updateBrowse();
    renderGallery();
    markActiveTile();
  });

  favButton.addEventListener("click", () => {
    const active = String(widgets.category?.value || ALL_TAG) === FAVORITES_TAG;
    if (widgets.category) widgets.category.value = active ? ALL_TAG : FAVORITES_TAG;
    const view = filteredItems();
    if (view.length) select(view[0].path);
    renderGallery();
  });

  grid.addEventListener("click", event => {
    const star = event.target.closest("[data-star]");
    if (star) {
      void toggleFavorite(star.dataset.star);
      return;
    }
    const tile = event.target.closest(".lz-tile");
    if (!tile) return;
    select(tile.dataset.path);
    closeGallery();
  });

  let searchTimer = 0;
  searchInput.addEventListener("input", () => {
    if (widgets.search) widgets.search.value = searchInput.value;
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      renderGallery();
      updateBrowse();
    }, 150);
  });

  root.addEventListener("pointerdown", event => event.stopPropagation());
  root.addEventListener("dblclick", event => {
    event.stopPropagation();
    const control = event.target.closest(
      "button, input, label, .lz-action, .lz-batchbar, .lz-fav-badge, .lz-modal, .lz-crop",
    );
    if (control) return;
    openCrop();
  });
  root.addEventListener("wheel", event => event.stopPropagation());

  const scrollObserver = new IntersectionObserver(
    entries => {
      if (entries.some(entry => entry.isIntersecting)) appendChunk();    },
    { root: scroll, rootMargin: "240px" },
  );
  scrollObserver.observe(sentinel);

  function handleKey(key) {
    if (cropLayer.isOpen()) return;
    if (key === "Escape") {
      closeGallery();
      return;
    }
    if (key === "ArrowLeft") void step(-1);
    else if (key === "ArrowRight") void step(1);
    else if (key === "ArrowUp") stepCategory(-1);
    else if (key === "ArrowDown") stepCategory(1);
    else if (key === "s" || key === "S") void toggleFavorite(String(widgets.image?.value || ""));
    else if (key === "x" || key === "X") {
      const path = String(widgets.image?.value || "");
      if (!path) return;
      const map = cropMap();
      if (!map[path]) return;
      delete map[path];
      writeCropMap(map);
      renderGallery();
      applyCropView();
      showToast("已复原");
    }
  }

  function destroy() {
    scrollObserver.disconnect();
    modal.remove();
    root.remove();
  }

  function syncBatchControls() {
    const scope = String(widgets.batchScope?.value || "全部");
    for (const chip of [scopeAll, scopeFav]) {
      chip.setAttribute("aria-pressed", String(chip.dataset.scope === scope));
    }
    const count = Number(widgets.batchCount?.value ?? 0) || 0;
    if (document.activeElement !== countInput) countInput.value = String(count);
    randomInput.checked = Boolean(widgets.batchRandom?.value);
  }

  scopeChips.addEventListener("click", event => {
    const chip = event.target.closest("[data-scope]");
    if (!chip) return;
    if (widgets.batchScope) widgets.batchScope.value = chip.dataset.scope;
    syncBatchControls();
    node.graph?.change?.();
  });

  countInput.addEventListener("change", () => {
    const value = Math.max(0, Math.floor(Number(countInput.value) || 0));
    countInput.value = String(value);
    if (widgets.batchCount) widgets.batchCount.value = value;
    node.graph?.change?.();
  });

  randomInput.addEventListener("change", () => {
    if (widgets.batchRandom) widgets.batchRandom.value = randomInput.checked;
    node.graph?.change?.();
  });

  const api_ = {
    element: root,
    refresh,
    select,
    handleKey,
    destroy,
    isCropping: () => cropLayer.isOpen(),
    closeGallery,
    closeCrop: () => cropLayer.close(),
    setBatchMode: on => {
      stop.hidden = !on;
      batchBar.hidden = !on;
      if (on) syncBatchControls();
      else {
        progress.hidden = true;
        progressFill.style.width = "0%";
      }
    },
    syncBatchControls: () => syncBatchControls(),
    setBatchProgress: (current, total) => {
      if (!current || !total) {
        progress.hidden = true;
        progressFill.style.width = "0%";
        return;
      }
      progress.hidden = false;
      progressText.textContent = `${current} / ${total}`;
      progressFill.style.width = `${Math.round((current / total) * 100)}%`;
    },
    syncWidgets: () => {
      repairWidgets();
      updateChooseLabel();
    },
  };
  root.addEventListener("mouseenter", () => {
    hoveredShelf = api_;
  });
  root.addEventListener("mouseleave", () => {
    if (hoveredShelf === api_) hoveredShelf = null;
  });
  updateChooseLabel();
  return api_;
}

function setWidgetHiddenState(widget, hidden) {
  if (!widget) return;
  if (!Object.hasOwn(widget, "__lzType")) widget.__lzType = widget.type || "number";
  if (!Object.hasOwn(widget, "__lzHadCompute")) {
    widget.__lzHadCompute = Object.hasOwn(widget, "computeSize");
    widget.__lzCompute = widget.computeSize;
  }
  if (!widget.__lzHiddenCompute) widget.__lzHiddenCompute = () => [0, -4];
  if (hidden) {
    widget.type = "hidden";
    widget.computeSize = widget.__lzHiddenCompute;
  } else {
    widget.type = widget.__lzType;
    if (widget.__lzHadCompute) widget.computeSize = widget.__lzCompute;
    else if (widget.computeSize === widget.__lzHiddenCompute) delete widget.computeSize;
  }
  widget.hidden = hidden;
}

function hideWidget(widget) {
  setWidgetHiddenState(widget, true);
}

app.registerExtension({
  name: "lingzhi.material_shelf",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_NAME) return;

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      onNodeCreated?.apply(this, arguments);
      ensureStyles();
      const node = this;
      const widgets = {
        category: node.widgets?.find(widget => widget.name === "分类"),
        image: node.widgets?.find(widget => widget.name === "图像"),
        batch: node.widgets?.find(widget => widget.name === "批量输出"),
        batchScope: node.widgets?.find(widget => widget.name === "范围"),
        batchCount: node.widgets?.find(widget => widget.name === "输出数量"),
        batchRandom: node.widgets?.find(widget => widget.name === "随机"),
        search: node.widgets?.find(widget => widget.name === "搜索"),
        crop: node.widgets?.find(widget => widget.name === "裁剪"),
      };
      if (!widgets.category || !widgets.image) return;
      if (typeof node.addDOMWidget !== "function") return;
      hideWidget(widgets.category);
      hideWidget(widgets.image);
      hideWidget(widgets.search);
      hideWidget(widgets.crop);
      hideWidget(widgets.batchScope);
      hideWidget(widgets.batchCount);
      hideWidget(widgets.batchRandom);

      const shelf = buildShelf(node, widgets);
      node.__lzShelf = shelf;
      node.__lzWidgets = widgets;

      function syncBatchWidgets() {
        const on = Boolean(widgets.batch?.value);
        if (!on && batchSession?.node === node) void stopBatch();
        node.__lzShelf?.setBatchMode?.(on);
        node.__lzShelf?.syncBatchControls?.();
      }
      if (widgets.batch) {
        const originalCallback = widgets.batch.callback;
        widgets.batch.callback = function () {
          const result = originalCallback?.apply(this, arguments);
          syncBatchWidgets();
          return result;
        };
      }
      node.__lzSyncBatch = syncBatchWidgets;
      syncBatchWidgets();

      const domWidget = node.addDOMWidget("素材架", "lz_material_shelf", shelf.element, {
        serialize: false,
        hideOnZoom: false,
      });
      domWidget.serialize = false;
      domWidget.computeSize = width => [Math.max(Number(width) || 0, 280), SHELF_HEIGHT];
      if (typeof node.setSize === "function") node.setSize([360, 520]);
      else node.size = [360, 520];
      void shelf.refresh();
    };

    const onRemoved = nodeType.prototype.onRemoved;
    nodeType.prototype.onRemoved = function () {
      this.__lzShelf?.destroy();
      this.__lzShelf = null;
      onRemoved?.apply(this, arguments);
    };

    const onConfigure = nodeType.prototype.onConfigure;
    nodeType.prototype.onConfigure = function () {
      const result = onConfigure?.apply(this, arguments);
      const shelf = this.__lzShelf;
      if (shelf) {
        this.__lzSyncBatch?.();
        shelf.syncWidgets();
        void shelf.refresh();
      }
      return result;
    };
  },
});

function activeShelf(event) {
  const target = event.target;
  if (
    target?.closest?.(
      "input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]",
    )
  ) {
    return null;
  }
  if (document.querySelector("dialog[open]")) return null;
  if (hoveredShelf) return hoveredShelf;
  const selected = Object.values(app.canvas?.selected_nodes || {});
  if (selected.length === 1 && selected[0]?.__lzShelf) return selected[0].__lzShelf;
  return null;
}

window.addEventListener(
  "keydown",
  event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const shelf = activeShelf(event);
    if (!shelf) return;
    const key = event.key;
    const keys = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Escape",
      "s",
      "S",
      "x",
      "X",
    ];
    if (!keys.includes(key)) return;
    if (event.repeat) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    shelf.handleKey(key);
  },
  true,
);

api.addEventListener("executed", event => {
  const detail = event.detail || {};
  const payload = detail.output?.[UI_KEY];
  const path = Array.isArray(payload) ? payload[0]?.path : payload?.path;
  if (!path) return;
  const node =
    app.graph?.getNodeById?.(detail.node) || app.graph?.getNodeById?.(Number(detail.node));
  node?.__lzShelf?.select(String(path));
});

// —— 批量输出：逐条入队（每张图一个任务）——
let batchSession = null;
let rawQueuePrompt = null;

function findBatchNode() {
  for (const node of app.graph?._nodes || []) {
    const widgets = node?.__lzWidgets;
    if (widgets?.batch?.value && String(widgets.image?.value || "").trim()) return node;
  }
  return null;
}

async function fetchBatchValues(node) {
  const widgets = node.__lzWidgets;
  const data = await requestJson("/lingzhi/material/batch-list", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image: String(widgets.image?.value || ""),
      scope: String(widgets.batchScope?.value || "全部"),
      count: Number(widgets.batchCount?.value || 0),
      randomize: Boolean(widgets.batchRandom?.value),
    }),
  });
  return Array.isArray(data.paths) ? data.paths : [];
}

function applyBatchImage(node, value) {
  const widgets = node.__lzWidgets;
  if (widgets?.image) widgets.image.value = value;
  node.__lzShelf?.select(value);
}

function batchProgress(node, current, total) {
  node?.__lzShelf?.setBatchProgress?.(current, total);
}

async function stopBatch() {
  const session = batchSession;
  batchSession = null;
  if (session?.node) batchProgress(session.node, 0, 0);
  try {
    await api.fetchApi("/interrupt", { method: "POST" });
  } catch (error) {
    console.warn("[灵智素材库] 中断当前任务失败：", error);
  }
  try {
    await api.fetchApi("/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clear: true }),
    });
  } catch (error) {
    console.warn("[灵智素材库] 清空排队失败：", error);
  }
  if (session?.node && session.values?.length) {
    applyBatchImage(session.node, session.values[0]);
  }
}

function installBatchQueueHook() {
  if (window.__lzBatchQueueHooked || typeof app.queuePrompt !== "function") return;
  window.__lzBatchQueueHooked = true;
  rawQueuePrompt = app.queuePrompt.bind(app);
  app.queuePrompt = async function (...args) {
    if (batchSession) return rawQueuePrompt(...args);
    const node = findBatchNode();
    if (node) {
      try {
        const values = await fetchBatchValues(node);
        if (values.length > 1) {
          batchSession = { node, values, index: 0 };
          applyBatchImage(node, values[0]);
          batchProgress(node, 1, values.length);
          return await rawQueuePrompt(...args);
        }
      } catch (error) {
        console.warn("[灵智素材库] 批量清单读取失败：", error);
      }
    }
    return rawQueuePrompt(...args);
  };
}

installBatchQueueHook();

api.addEventListener("execution_success", async () => {
  if (!batchSession) return;
  const session = batchSession;
  session.index += 1;
  if (session.index >= session.values.length) {
    batchSession = null;
    batchProgress(session.node, 0, 0);
    return;
  }
  if (!(app.graph?._nodes || []).includes(session.node)) {
    batchSession = null;
    return;
  }
  applyBatchImage(session.node, session.values[session.index]);
  batchProgress(session.node, session.index + 1, session.values.length);
  try {
    await rawQueuePrompt(0);
  } catch (error) {
    console.warn("[灵智素材库] 下一张入队失败：", error);
    batchSession = null;
    batchProgress(session.node, 0, 0);
  }
});

api.addEventListener("execution_error", () => {
  batchSession = null;
});








