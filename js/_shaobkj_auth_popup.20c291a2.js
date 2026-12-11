
import { app } from "/scripts/app.js";
import { api } from "/scripts/api.js";

const PLUGIN_NAME = "ComfyUI-Lingzhi";
const SAFE_PLUGIN_NAME = "ComfyUI-Lingzhi";
const AUTH_API = `/${SAFE_PLUGIN_NAME}/auth`;
let showing = false;
let refreshTimer = null;
let statusTimer = null;
let statusBusy = false;
let closeDialog = null;
let authEpoch = 0;
let restartNotified = false;

async function requestJson(url, options) {
    const response = await api.fetchApi(url, options);
    const data = await response.json();
    if (!response.ok || data?.ok === false) throw new Error(data?.message || "请求失败");
    return data;
}

async function getStatus() {
    return requestJson(`${AUTH_API}/status`);
}

function pageUrl() {
    return `${location.origin}${location.pathname}${location.search}${location.hash}`;
}

function notifyRestartNeeded() {
    if (restartNotified) return;
    restartNotified = true;
    window.alert("授权已续期，请重启一次 ComfyUI 以加载节点。");
}

async function reportInstance() {
    try {
        await requestJson(`${AUTH_API}/instance`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: pageUrl() }),
        });
    } catch (_error) {
    }
}

function clearLegacyAccessKey() {
    try {
        localStorage.removeItem(`Shaobkj_${SAFE_PLUGIN_NAME}_access_key`);
    } catch (_error) {
    }
}

function scheduleRefresh(status) {
    if (refreshTimer) clearTimeout(refreshTimer);
    const expiresAt = Number(status?.expires_at || 0) * 1000;
    if (!expiresAt) return;
    const delay = Math.max(60000, expiresAt - Date.now() - 3600000);
    refreshTimer = setTimeout(refreshOrCheck, delay);
}

async function refreshLease() {
    const data = await requestJson(`${AUTH_API}/refresh`, { method: "POST" });
    scheduleRefresh(data);
    return data;
}

async function readStatus() {
    const response = await api.fetchApi(`${AUTH_API}/status`);
    const data = await response.json();
    return {
        ok: response.ok && data?.ok !== false,
        message: data?.message || "",
        restart_required: Boolean(data?.restart_required),
    };
}

async function checkStatus() {
    if (statusBusy) return;
    statusBusy = true;
    const epoch = authEpoch;
    try {
        const status = await readStatus();
        if (epoch !== authEpoch) return;
        if (!status.ok) {
            showAuthDialog(status.message || "授权需要重新验证");
        } else if (showing && closeDialog) {
            closeDialog();
        }
        if (status.ok && status.restart_required) {
            notifyRestartNeeded();
        }
    } catch (_error) {
    } finally {
        statusBusy = false;
    }
}

function startStatusPolling() {
    if (statusTimer) return;
    statusTimer = setInterval(checkStatus, 30000);
}

async function refreshOrCheck() {
    try {
        const data = await refreshLease();
        if (data?.restart_required) notifyRestartNeeded();
    } catch (_error) {
        try {
            const status = await getStatus();
            if (!status?.ok) {
                showAuthDialog(status?.message || "授权需要重新验证");
            } else if (status?.restart_required) {
                notifyRestartNeeded();
            }
        } catch (_statusError) {
        }
    }
}

function showAuthDialog(initialMessage = "") {
    if (showing) return;
    showing = true;
    const overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:999999;padding:20px;";
    const panel = document.createElement("form");
    panel.style.cssText = "width:min(420px,100%);background:#222;border:1px solid #333;border-radius:10px;padding:18px;color:#fff;box-shadow:0 16px 50px rgba(0,0,0,.45);display:grid;gap:14px;";
    panel.innerHTML = `
        <h3 style="margin:0;font-size:17px;">${PLUGIN_NAME} 授权码</h3>
        <label style="display:grid;gap:6px;">
            <span style="font-size:13px;color:#aaa;">输入授权码</span>
            <input name="access_key" type="password" autocomplete="off" placeholder="请输入授权码..."
                style="width:100%;box-sizing:border-box;padding:9px 12px;border-radius:7px;border:1px solid #555;background:#111;color:#fff;outline:none;font-size:13px;" />
        </label>
        <div data-role="status" style="font-size:12px;min-height:18px;color:#ffb4b4;"></div>
        <div style="font-size:12px;color:#999;">作者微信：tyls11822</div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" data-action="cancel" style="padding:8px 14px;border-radius:8px;border:1px solid #555;background:#333;color:#fff;">取消</button>
            <button type="submit" style="padding:8px 16px;border-radius:8px;border:none;background:#4ec7b9;color:#082420;font-weight:700;">确认</button>
        </div>`;
    const input = panel.querySelector('input[name="access_key"]');
    const status = panel.querySelector('[data-role="status"]');
    const cleanup = () => {
        showing = false;
        closeDialog = null;
        overlay.remove();
    };
    closeDialog = cleanup;
    panel.querySelector('[data-action="cancel"]').addEventListener("click", () => {
        status.textContent = "请先输入正确的授权码。";
        input.focus();
    });
    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
            status.textContent = "请先输入正确的授权码。";
            input.focus();
        }
    });
    panel.addEventListener("submit", async (event) => {
        event.preventDefault();
        const accessKey = input.value.trim();
        if (!accessKey) {
            status.textContent = "授权码不能为空";
            return;
        }
        status.textContent = "正在验证...";
        try {
            const data = await requestJson(`${AUTH_API}/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: accessKey }),
            });
            authEpoch += 1;
            input.value = "";
            cleanup();
            window.alert(data.restart_required ? "授权成功，请重启 ComfyUI 以加载节点" : "授权成功");
        } catch (error) {
            input.value = "";
            status.textContent = error?.message || "授权码错误";
            input.focus();
        }
    });
    if (initialMessage) status.textContent = initialMessage;
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    setTimeout(() => input.focus(), 50);
}

app.registerExtension({
    name: `shaobkj.strong_drm.${SAFE_PLUGIN_NAME}`,
    async setup() {
        clearLegacyAccessKey();
        await reportInstance();
        startStatusPolling();
        if (api?.addEventListener) {
            api.addEventListener("execution_error", (event) => {
                const detail = event?.detail || {};
                const message = String(detail.exception_message || detail.exception_type || "");
                if (/授权|许可证|设备|实例|撤销|停用|上限|完整性|密钥/.test(message)) {
                    showAuthDialog(message);
                }
            });
        }
        try {
            const status = await getStatus();
            if (!status?.ok) {
                showAuthDialog(status?.message || "");
                return;
            }
            if (status.restart_required) notifyRestartNeeded();
            await refreshOrCheck();
        } catch (error) {
            const message = String(error?.message || "");
            showAuthDialog(/授权|许可证|设备|实例|撤销|停用|上限|完整性|密钥/.test(message) ? message : "授权状态检查失败，请重新输入");
        }
    },
});
