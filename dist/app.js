"use strict";

const labels = {
  zh: {
    home:"首页", myDevices:"我的设备", deviceEmpty:"选择附近设备，或手动输入 C4 地址。", previous:"返回", menu:"导航菜单", info:"设置说明", online:"在线", always:"常驻停车模式", version:"版本", branch:"分支", commit:"提交", console:"C4 控制台", disconnected:"未连接", connected:"已连接", offline:"离线", lan:"局域网",
    hero:"连接你的 C4", intro:"在同一局域网内配对，直接从浏览器查看和调整 C4 设置。",
    manual:"手动连接", manualHint:"输入 C4 的局域网 IP 或 .local 主机名，默认端口 8765。",
    address:"设备地址", pin:"配对码", pinHint:"在 C4 的 Settings → Device → SunnyConf pairing code 设置配对码。",
    pair:"连接并配对", pairing:"正在配对…", nearby:"附近设备", scanHint:"通过 Bonjour 查找同一网络上的 SunnyConf 设备。",
    scan:"查找设备", scanning:"正在搜索…", scanned:"请选择设备，再输入配对码。", noDevices:"未找到设备。仍可手动输入 IP。",
    noDiscovery:"此电脑没有 Bonjour 浏览工具。请手动输入设备地址。",
    settings:"设备设置", refresh:"刷新", disconnect:"断开", search:"搜索设置", all:"全部", noSettings:"没有匹配的设置。",
    parked:"已停车", onroad:"行驶中", unknown:"状态未知", on:"开启", off:"关闭", locked:"当前不可编辑", readonly:"只读",
    parkedOnly:"仅停车时可编辑", value:"设置值", close:"关闭", save:"保存", saving:"保存中…", saved:"已保存", restart:"已保存。请停车后重启 C4 以应用设置。",
    invalid_address:"请输入正确的局域网 IP、.local 主机名或地址与端口。", invalid_response:"设备返回了无法识别的响应。",
    bad_code:"配对码不正确。", pairing_disabled:"请先在 C4 上设置配对码。", unauthorized:"配对已失效，请重新连接。",
    rate_limited:"尝试次数过多，请稍后重试。", invalid_value:"该值无效，请检查允许的范围或选项。", blocked:"设备不允许修改此设置。",
    offroad_required:"请停车后再修改此设置。", offlineError:"无法连接。请检查 IP、Wi-Fi 及 C4 上的 SunnyConf 服务。",
    error:"操作失败，请重试。", stateChanged:"设置的编辑条件已变化，本次未写入。",
    write_unconfirmed:"C4 已接收修改，但还未读到新值。请点「刷新」确认。",
    directHint:"离线单文件版。请手动输入 C4 的局域网 IP。",
    directOffline:"无法连接 C4。请检查 IP 和 Wi-Fi，并在浏览器提示时允许访问本地网络。若仍被拦截，可使用本地启动版。"
  },
  en: {
    home:"Home", myDevices:"My Devices", deviceEmpty:"Choose a nearby device or enter your C4 address manually.", previous:"Back", menu:"Navigation menu", info:"Setting details", online:"Online", always:"Always offroad", version:"Version", branch:"Branch", commit:"Commit", console:"C4 console", disconnected:"Disconnected", connected:"Connected", offline:"Offline", lan:"Local network",
    hero:"Connect your C4", intro:"Pair over the same local network to view and adjust your C4 settings in the browser.",
    manual:"Manual connection", manualHint:"Enter the C4’s local IP or .local hostname. The default port is 8765.",
    address:"Device address", pin:"Pairing code", pinHint:"Set a code on your C4 under Settings → Device → SunnyConf pairing code.",
    pair:"Connect and pair", pairing:"Pairing…", nearby:"Nearby devices", scanHint:"Use Bonjour to find SunnyConf on your network.",
    scan:"Find devices", scanning:"Searching…", scanned:"Choose a device, then enter its pairing code.", noDevices:"No devices found. You can still enter an IP address.",
    noDiscovery:"Bonjour browsing is unavailable on this computer. Enter the address manually.",
    settings:"Device settings", refresh:"Refresh", disconnect:"Disconnect", search:"Search settings", all:"All", noSettings:"No matching settings.",
    parked:"Parked", onroad:"On road", unknown:"Unknown state", on:"On", off:"Off", locked:"Unavailable", readonly:"Read only",
    parkedOnly:"Editable only while parked", value:"Setting value", close:"Close", save:"Save", saving:"Saving…", saved:"Saved",
    restart:"Saved. Restart your C4 when parked to apply the change.",
    invalid_address:"Enter a valid local IP, .local hostname, or address and port.", invalid_response:"The device returned an unexpected response.",
    bad_code:"The pairing code is incorrect.", pairing_disabled:"Set a pairing code on the C4 first.", unauthorized:"Pairing expired. Connect again.",
    rate_limited:"Too many attempts. Try again in a moment.", invalid_value:"Check the allowed values or range.",
    blocked:"The device does not allow this setting to be changed.", offroad_required:"Park before editing this setting.",
    offlineError:"Couldn’t connect. Check the IP, Wi-Fi, and SunnyConf service on the C4.",
    error:"Something went wrong. Try again.", stateChanged:"The setting’s edit conditions changed. No value was written.",
    write_unconfirmed:"The C4 accepted the change, but the new value has not appeared yet. Select Refresh to confirm it.",
    directHint:"Standalone offline edition. Enter your C4’s local IP address to connect.",
    directOffline:"Couldn’t connect to the C4. Check its IP and Wi-Fi, and allow local network access if prompted. If your browser still blocks the connection, use the launcher edition."
  }
};

const el = id => document.getElementById(id);
const direct = document.documentElement.dataset.transport === "direct";
const storage = {
  read(key) { try { return localStorage.getItem(key); } catch { return null; } },
  write(key,value) { try { localStorage.setItem(key,value); } catch {} }
};
let language = storage.read("sunnyconf.language") === "en" ? "en" : "zh";
const t = key => labels[language][key] ?? labels[language].error;
const deviceText = value => language === "zh" && Object.hasOwn(deviceChinese, value) ? deviceChinese[value] : value;
const state = {peer:"", token:"", status:null, groups:[], values:{}, caps:{}, group:"", sub:"", page:"devices", edit:null, scanCode:"", devices:[], busy:false};
let clientID = storage.read("sunnyconf.client");
if (!clientID) {
  clientID = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2,"0")).join("");
  storage.write("sunnyconf.client", clientID);
}
el("address").value = storage.read("sunnyconf.address") ?? "";

function make(tag, text, classes) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

function notice(id, text, kind = "error") {
  const node = el(id);
  node.textContent = text ?? "";
  node.hidden = !text;
  node.dataset.kind = kind;
}

function errorText(error) { return t(error?.message === "offline" ? (direct ? "directOffline" : "offlineError") : error?.message ?? "error"); }

function localDeviceURL(peer) {
  const raw = peer.trim();
  let address;
  try { address = new URL(raw.includes("://") ? raw : "http://" + raw); }
  catch { throw new Error("invalid_address"); }
  const host = address.hostname.toLowerCase();
  const octets = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host.split(".").map(Number) : [];
  const [first,second] = octets;
  const localIPv4 = first === 10 || first === 127 || (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31) || (first === 169 && second === 254);
  const localName = /^(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+local\.?$/i.test(host) || host === "localhost";
  const localIPv6 = host === "[::1]" || /^\[f[cd][\da-f]{2}:/i.test(host);
  const port = Number(raw.match(/:(\d+)\/?$/)?.[1] ?? 8765);
  if (address.protocol !== "http:" || address.username || address.password || address.pathname !== "/" ||
      address.search || address.hash || !(localIPv4 || localName || localIPv6) || port < 1 || port > 65535) {
    throw new Error("invalid_address");
  }
  address.port = port;
  return address.origin;
}

async function api(path, {method = "GET", payload, peer = state.peer, token = state.token, timeout = 13000} = {}) {
  const target = direct ? localDeviceURL(peer) + path : "/api" + path;
  const headers = direct ? {} : {"X-SunnyConf-Client": "local-web"};
  if (!direct && peer) headers["X-SunnyConf-Device"] = peer;
  if (token) headers.Authorization = "Bearer " + token;
  if (payload) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(target, {
      method, headers, body: payload ? JSON.stringify(payload) : undefined,
      cache:"no-store", redirect:"error", credentials:"omit", signal:AbortSignal.timeout(timeout)
    });
  } catch { throw new Error("offline"); }
  const body = await response.json().catch(() => { throw new Error("invalid_response"); });
  if (!response.ok) throw new Error(body.error || "error");
  return body;
}

function bool(value) {
  if (value === true || ["1","1.0","true","on","yes"].includes(String(value).toLowerCase())) return true;
  if (value === false || ["0","0.0","false","off","no",""].includes(String(value).toLowerCase())) return false;
  return null;
}

function equal(a,b) {
  if (String(a) === String(b)) return true;
  if ([a,b].every(v => v !== "" && Number.isFinite(Number(v)))) return Number(a) === Number(b);
  return bool(a) !== null && bool(a) === bool(b);
}

function rule(condition) {
  if (!condition) return null;
  const c = condition;
  switch (c.type) {
    case "offroad_only": return typeof state.status?.onroad === "boolean" ? !state.status.onroad : null;
    case "not_engaged": return typeof state.status?.engaged === "boolean" ? !state.status.engaged : null;
    case "param": return Object.hasOwn(state.values, c.key) ? equal(state.values[c.key], c.equals) : null;
    case "capability": return Object.hasOwn(state.caps, c.field) ? equal(state.caps[c.field], c.equals) : null;
    case "param_compare": {
      if (!Object.hasOwn(state.values, c.key)) return null;
      const value = state.values[c.key];
      if (c.op === "==" || c.op === "!=") return equal(value, c.value) === (c.op === "==");
      if (value === "" || !Number.isFinite(Number(value)) || !Number.isFinite(Number(c.value))) return null;
      const a = Number(value), b = Number(c.value);
      return ({">": a > b, "<": a < b, ">=": a >= b, "<=": a <= b})[c.op] ?? null;
    }
    case "not": {
      const value = rule(c.condition);
      return value == null ? null : !value;
    }
    case "all":
    case "any": {
      const test = (c.conditions ?? []).map(rule), any = c.type === "any";
      return test.includes(any) ? any : test.includes(null) ? null : !any;
    }
    default: return null;
  }
}

const visible = item => (item.visible_when ?? []).every(condition => rule(condition) === true);
const editable = item => state.status !== null && Object.hasOwn(state.values, item.key) && !item.readonly && !item.blocked &&
  (!item.offroad_only || state.status.onroad === false) && (item.enablement ?? []).every(condition => rule(condition) === true);

function groupItems(group) {
  return [...(group.params ?? []), ...(group.sub_panels ?? [])
    .filter(panel => !panel.trigger || rule(panel.trigger) === true)
    .flatMap(panel => panel.params.map(param => ({...param, section: panel.label || param.section})))]
    .filter(visible);
}

function unit(item) {
  if (typeof item.unit === "string") return item.unit;
  if (item.unit) return (bool(state.values.IsMetric) === false ? item.unit.imperial : item.unit.metric) ?? "";
  return "";
}

function title(item) {
  const suffix = item.title_param_suffix;
  const value = state.values[suffix?.param];
  const option = suffix?.values && value != null && Object.entries(suffix.values).find(([key]) => equal(key, value));
  return deviceText(item.title) + (option ? " " + deviceText(option[1]) : "");
}

function valueLabel(item) {
  const value = state.values[item.key];
  if (value == null || value === "") return "—";
  if (item.type === "bool") return t(bool(value) ? "on" : "off");
  const option = item.options?.find(([key]) => equal(key,value));
  if (option) return deviceText(option[1]);
  return [value, unit(item)].filter(Boolean).join(" ");
}

function lockReason(item) {
  if (item.blocked || item.readonly) return t("readonly");
  if (item.offroad_only && state.status?.onroad !== false) return t("parkedOnly");
  return t("locked");
}

const order = ["device","toggles","models","steering","cruise","visuals","display","vehicle","software","developer","sunnylink"];
const shapes = {
  menu:"M4 6h16M4 12h16M4 18h16",
  home:"m3 10 9-7 9 7v10H3z M9 20v-6h6v6",
  devices:"M4 12h16v7H4z M4 12l3-6h10l3 6 M7 15h1m3 0h1",
  device:"M4 12h16v7H4z M4 12l3-6h10l3 6 M7 15h1m3 0h1",
  toggles:"M4 6h16v12H4z M13 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0z",
  models:"M6 8h12v11H6z M12 8V4H9m0 9v2m6-2v2 M3 12h3m12 0h3",
  steering:"M4 18a9 9 0 1 1 16 0m-8-3 4-5",
  cruise:"M3 7h12a2 2 0 1 0-2-2m-10 7h16a2 2 0 1 0-2-2M3 17h10a2 2 0 1 1-2 2",
  visuals:"M12 3a9 9 0 0 0 0 18c2 0 2-2 1-3s0-2 2-2h2c3 0 4-2 4-4a9 9 0 0 0-9-9z M7 11h.1m2-4h.1m4-1h.1m4 3h.1",
  display:"M3 4h18v12H3z M8 21h8m-4-5v5",
  vehicle:"M5 14h14v4H5z M5 14l2-5h8l4 5m-12 4v2m10-2v2",
  software:"m12 3 8 5v9l-8 4-8-4V8z M4 8l8 5 8-5m-8 5v8m-4-16 8 5",
  developer:"M14 5a5 5 0 0 0-6 6L3 17a2 2 0 0 0 3 3l6-5a5 5 0 0 0 6-6l-3 3-3-3z",
  sunnylink:"M6 18a4 4 0 0 1 0-8 6 6 0 0 1 11-1 5 5 0 0 1 0 9z",
  search:"M15 15l5 5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  swap:"m8 4-4 4 4 4M4 8h15m-3 4 4 4-4 4M5 16h15",
  info:"M12 11v6m0-10h.1 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  more:"M6 7h12M6 12h12M6 17h9"
};

function glyph(name) {
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns,"svg");
  icon.setAttribute("viewBox","0 0 24 24");
  icon.setAttribute("class","glyph");
  icon.setAttribute("aria-hidden","true");
  const path = document.createElementNS(ns,"path");
  path.setAttribute("d",shapes[name] ?? shapes.more);
  path.setAttribute("fill","none");
  path.setAttribute("stroke","currentColor");
  path.setAttribute("stroke-width","1.7");
  path.setAttribute("stroke-linecap","round");
  path.setAttribute("stroke-linejoin","round");
  icon.append(path);
  return icon;
}

function orderedGroups() {
  const index = id => order.includes(id) ? order.indexOf(id) : order.length;
  return state.groups.filter(group => group.params?.length || group.sub_panels?.length)
    .sort((a,b) => index(a.id)-index(b.id));
}

function buttonWithIcon(label,name,classes) {
  const button = make("button",null,classes);
  button.type = "button";
  button.append(glyph(name),make("span",label));
  return button;
}

function roadState() {
  if (state.status && bool(state.values.OffroadMode) === true) return "always";
  return state.status?.onroad === true ? "onroad" : state.status?.onroad === false ? "parked" : "unknown";
}

function renderStatus() {
  const road = roadState();
  el("top-status").textContent = t(state.status ? road : state.token ? "offline" : "disconnected");
  el("top-status").dataset.kind = road;
  el("device-shortcut").hidden = !state.token;
  el("connection").hidden = state.page !== "devices";
  el("dashboard").hidden = state.page !== "home";
  el("workspace").hidden = state.page !== "settings";
  el("header-title").textContent = state.status?.name || state.status?.model || "SunnyConf";
}

function renderPages() {
  renderStatus();
  const groups = orderedGroups();
  const nav = el("categories"), tiles = el("tiles");
  nav.replaceChildren();
  tiles.replaceChildren();
  function navItem(label, icon, page, group = "") {
    const button = buttonWithIcon(label,icon,"nav-link");
    if (state.page === page && state.group === group) button.setAttribute("aria-current","page");
    button.addEventListener("click", () => navigate(page,group));
    nav.append(button);
  }
  if (state.token) navItem(t("home"),"home","home");
  navItem(t("myDevices"),"devices","devices");
  if (state.token) {
    nav.append(make("p",t("settings"),"nav-label"));
    navItem(t("search"),"search","settings");
    for (const group of groups) {
      navItem(deviceText(group.title),group.id,"settings",group.id);
      const tile = buttonWithIcon(deviceText(group.title),group.id,"tile");
      tile.addEventListener("click", () => navigate("settings",group.id));
      tiles.append(tile);
    }
  }
  if (!el("dashboard").hidden) showDeviceCard();
  if (!el("connection").hidden) renderDevices();
  if (!el("workspace").hidden) renderList();
}

function showDeviceCard() {
  const status = state.status;
  el("device-name").textContent = status?.name || status?.model || state.peer;
  el("device-address").textContent = [status?.serial,state.peer].filter(Boolean).join(" · ");
  el("device-dot").dataset.online = Boolean(status);
  el("device-online").textContent = t(status ? "online" : "offline");
  el("device-online").dataset.kind = status ? "online" : "";
  el("device-road").textContent = t(roadState());
  const fields = [["version",status?.version],["branch",status?.branch],["commit",status?.sunnypilot_commit]];
  const meta = el("device-meta");
  meta.replaceChildren(...fields.map(([key,value]) => {
    const entry = make("div");
    entry.append(make("dt",t(key)),make("dd",value || "—"));
    return entry;
  }));
}

function renderDevices() {
  const list = el("devices");
  list.replaceChildren();
  const recent = storage.read("sunnyconf.address");
  const devices = [...state.devices];
  for (const address of [state.peer,recent]) {
    if (address && !devices.some(item => item.address === address)) {
      devices.push({address,name:address === state.peer ? state.status?.name || address : address});
    }
  }
  for (const item of devices) {
    const row = make("li");
    const button = make("button",null,"device-list-row");
    button.type = "button";
    const caption = make("span");
    caption.append(make("strong",item.name),make("small",item.address));
    button.append(glyph("devices"),caption);
    const active = state.token && item.address === state.peer;
    if (active) button.append(make("span",t("connected"),"small-tag"));
    button.addEventListener("click", () => active ? navigate("home") : openPair(item.address));
    row.append(button);
    list.append(row);
    if (active) {
      const end = make("button",t("disconnect"),"button text-button");
      end.type = "button";
      end.addEventListener("click",disconnect);
      row.append(end);
    }
  }
  el("scan-feedback").textContent = direct ? "" : t(state.scanCode || "deviceEmpty");
  el("scan-feedback").hidden = direct;
}

function drawer(open, focus = false) {
  document.body.classList.toggle("drawer-open",open);
  el("menu").setAttribute("aria-expanded",open);
  el("drawer-scrim").hidden = !open;
  if (open) el("categories").querySelector("button")?.focus();
  if (!open && focus) el("menu").focus();
}

function navigate(page, group = "", sub = "") {
  Object.assign(state,{page,group,sub});
  el("filter").value = "";
  notice("workspace-feedback");
  drawer(false);
  renderPages();
  const focus = page === "devices" ? "discovery-title" : page === "home" ? "home-title" : "settings-title";
  el(focus).focus({preventScroll:true});
  window.scrollTo(0,0);
}

function setPanelDescription(text) {
  el("panel-description").textContent = text || "";
  el("panel-description").hidden = !text;
}

function renderList() {
  const active = orderedGroups().find(group => group.id === state.group);
  const panels = (active?.sub_panels ?? []).filter(panel => !panel.trigger || rule(panel.trigger) === true);
  const sub = panels.find(panel => panel.id === state.sub);
  const query = el("filter").value.trim().toLowerCase();
  const list = el("settings");
  list.replaceChildren();
  el("settings-title").textContent = sub ? deviceText(sub.label) : active ? deviceText(active.title) : t("settings");
  setPanelDescription(!sub && active?.description ? deviceText(active.description) : "");
  el("back-panel").hidden = !state.sub;
  el("back-panel").textContent = active ? t("previous") + " · " + deviceText(active.title) : t("previous");
  const buckets = new Map();

  function bucket(name) {
    if (!buckets.has(name)) buckets.set(name,[]);
    return buckets.get(name);
  }
  function addRows(items, fallback = "") {
    for (const item of items) {
      const match = !query || [title(item),item.title,item.key].join(" ").toLowerCase().includes(query);
      if (visible(item) && match) bucket(fallback || item.section || "").push(settingRow(item));
    }
  }

  if (sub) addRows(sub.params);
  else if (active && !query) {
    addRows(active.params ?? []);
    for (const panel of panels) {
      const jump = buttonWithIcon(deviceText(panel.label),"more","sub-link");
      jump.addEventListener("click", () => navigate("settings",active.id,panel.id));
      bucket(panel.section || "").push(jump);
    }
  } else if (active) addRows(groupItems(active));
  else for (const group of orderedGroups()) addRows(groupItems(group),group.title);

  for (const [name, rows] of buckets) {
    if (name) list.append(make("h2",deviceText(name),"setting-section"));
    const card = make("div",null,"panel");
    card.append(...rows);
    list.append(card);
  }
  if (!buckets.size) list.append(make("p",t("noSettings"),"muted"));
}

function settingRow(item) {
  const row = make("div",null,"setting-row");
  const caption = make("div",null,"setting-label");
  caption.append(make("strong",title(item)));
  const controls = make("div",null,"setting-controls");
  const allowed = editable(item), label = title(item), raw = state.values[item.key];
  const key = item.key;
  if (!allowed) caption.append(make("span",lockReason(item),"lock"));

  if (item.type === "bool") {
    const toggle = make("button",null,"toggle");
    toggle.type = "button";
    toggle.setAttribute("role","switch");
    toggle.setAttribute("aria-checked",bool(raw) === true);
    toggle.setAttribute("aria-label",label);
    toggle.disabled = !allowed;
    toggle.dataset.control = key;
    const track = make("span",null,"track");
    track.setAttribute("aria-hidden","true");
    toggle.append(track);
    toggle.addEventListener("click", () => saveInline(item,String(bool(raw) !== true),toggle));
    controls.append(toggle);
  } else if (allowed && item.options?.length) {
    const select = make("select");
    select.setAttribute("aria-label",label);
    select.dataset.control = key;
    if (!item.options.some(([value]) => equal(value,raw))) {
      const current = make("option",valueLabel(item)); current.value = raw; current.disabled = true; select.append(current);
    }
    for (const [value,name] of item.options) {
      const option = make("option",deviceText(name));
      option.value = value;
      option.selected = equal(value,raw);
      select.append(option);
    }
    select.addEventListener("change", () => saveInline(item,select.value,select));
    controls.append(select);
  } else if (allowed && ["float","int"].includes(item.type) &&
             Number.isFinite(item.min) && Number.isFinite(item.max) && item.max > item.min &&
             Number.isFinite(item.step) && item.step > 0 && raw !== "" &&
             Number(raw) >= item.min && Number(raw) <= item.max) {
    const slider = make("span",null,"setting-slider");
    const range = make("input");
    range.type = "range";
    range.min = item.min; range.max = item.max; range.step = item.step; range.value = raw;
    range.setAttribute("aria-label",label);
    range.dataset.control = key;
    const amount = make("span",valueLabel(item),"value");
    range.addEventListener("input", () => { amount.textContent = [range.value,unit(item)].filter(Boolean).join(" "); });
    range.addEventListener("change", () => saveInline(item,range.value,range));
    slider.append(range,amount);
    controls.append(slider);
  } else {
    const value = allowed ? make("button",valueLabel(item),"button outline") : make("span",valueLabel(item),"value");
    if (allowed) {
      value.type = "button";
      value.addEventListener("click", () => openEditor(item,value));
    }
    controls.append(value);
  }

  if (item.description || item.details) {
    const info = make("button",null,"icon-button");
    info.type = "button";
    info.setAttribute("aria-label",t("info") + " · " + label);
    info.append(glyph("info"));
    info.addEventListener("click", () => openEditor(item, info, true));
    controls.append(info);
  }
  row.append(caption,controls);
  return row;
}

async function snapshot(connection = {peer:state.peer,token:state.token}) {
  const [status,schema,values] = await Promise.all([
    api("/status",connection),api("/schema",connection),api("/values",connection)
  ]);
  if (!Array.isArray(schema.groups)) throw new Error("invalid_response");
  if (state.token !== connection.token) return;
  Object.assign(state,{status,groups:schema.groups,values,caps:schema.capabilities ?? {}});
}

function openPair(address) {
  if (state.busy) return;
  if (address) el("address").value = address;
  el("pin").value = "";
  notice("pair-feedback");
  el("pair-dialog").showModal();
  el(address ? "pin" : "address").focus();
}

el("pair-form").addEventListener("submit",async event => {
  event.preventDefault();
  if (state.busy) return;
  state.busy = true;
  const button = el("connect-button");
  const close = el("close-pair");
  const peer = el("address").value.trim();
  const previous = {peer:state.peer,token:state.token};
  button.disabled = close.disabled = true;
  button.textContent = t("pairing");
  notice("pair-feedback");
  try {
    const response = await api("/pair",{method:"POST",peer,token:"",payload:{pin:el("pin").value,client_id:clientID,label:"SunnyConf Web"}});
    if (typeof response.token !== "string" || !response.token) throw new Error("invalid_response");
    Object.assign(state,{peer,token:response.token});
    try { await snapshot(); }
    catch (error) { Object.assign(state,previous); throw error; }
    storage.write("sunnyconf.address",peer);
    el("pin").value = "";
    el("pair-dialog").close();
    navigate("home");
  } catch(error) { notice("pair-feedback",errorText(error)); }
  finally { state.busy = false; button.disabled = close.disabled = false; button.textContent = t("pair"); }
});

el("scan-button").addEventListener("click",async () => {
  const button = el("scan-button");
  button.disabled = true;
  state.scanCode = "scanning";
  renderDevices();
  try {
    const result = await api("/discover",{peer:"",token:""});
    state.devices = result.devices ?? [];
    state.scanCode = !result.available ? "noDiscovery" : state.devices.length ? "scanned" : "noDevices";
  } catch { state.scanCode = "noDiscovery"; }
  finally { button.disabled = false; renderDevices(); }
});

el("refresh").addEventListener("click",async () => {
  el("refresh").disabled = true;
  notice("workspace-feedback");
  try { await snapshot(); }
  catch (error) {
    state.status = null;
    if (state.token) notice("workspace-feedback",errorText(error));
  } finally { el("refresh").disabled = false; renderPages(); }
});

function disconnect() {
  Object.assign(state,{peer:"",token:"",status:null,groups:[],values:{},caps:{}});
  navigate("devices");
}

function matchesSettingValue(item, actual, wanted) {
  if (actual == null) return false;
  if (String(actual) === String(wanted)) return true;
  if (String(actual).trim() === "" || String(wanted).trim() === "") return false;
  if (item.type === "bool") return bool(actual) !== null && bool(actual) === bool(wanted);
  if (item.type === "enum" && item.options?.some(([option]) => String(option) === String(actual))) return false;
  return ["int","float","enum"].includes(item.type) && Number.isFinite(Number(actual)) && Number(actual) === Number(wanted);
}

async function writeSetting(item,value) {
  const connection = {peer:state.peer,token:state.token};
  // Confirm device state again immediately before sending the write.
  const [status,values] = await Promise.all([api("/status",connection),api("/values",connection)]);
  if (state.token !== connection.token) return null;
  Object.assign(state,{status,values});
  const stillVisible = state.groups.some(group => groupItems(group).some(setting => setting.key === item.key));
  if (!editable(item) || !stillVisible) throw new Error("stateChanged");
  const result = await api("/params/" + encodeURIComponent(item.key),{...connection,method:"PUT",payload:{value}});
  if (state.token !== connection.token) return null;
  const message = result.requires_restart || item.requires_restart ? "restart" : "saved";
  if (matchesSettingValue(item,result.value,value)) {
    state.values[item.key] = result.value;
    return t(message);
  }

  // Params.put queues writes. The daemon's immediate PUT response may still contain the prior value.
  for (const delay of [80,180,350,650]) {
    await new Promise(resolve => setTimeout(resolve,delay));
    if (state.token !== connection.token) return null;
    let latest;
    try { latest = await api("/values",{...connection,timeout:1500}); }
    catch (error) {
      if (error.message !== "offline") throw error;
      continue;
    }
    if (state.token !== connection.token) return null;
    state.values = latest;
    if (matchesSettingValue(item,latest[item.key],value)) return t(message);
  }
  throw new Error("write_unconfirmed");
}

async function saveInline(item,value,control) {
  if (state.busy) { renderList(); return; }
  state.busy = true;
  control.disabled = true;
  notice("workspace-feedback",t("saving"),"success");
  try {
    const message = await writeSetting(item,value);
    notice("workspace-feedback",message,"success");
  } catch (error) { notice("workspace-feedback",errorText(error)); }
  finally {
    state.busy = false;
    renderStatus();
    renderList();
    [...el("settings").querySelectorAll("[data-control]")].find(button => button.dataset.control === item.key)?.focus();
  }
}

let opener;
function openEditor(item, row, info = false) {
  state.edit = item;
  opener = row;
  el("edit-title").textContent = title(item);
  const description = [item.description,item.details !== item.description ? item.details : ""].filter(Boolean).map(deviceText);
  el("edit-description").textContent = description.join(" ");
  notice("edit-feedback");
  const parent = el("edit-control");
  parent.replaceChildren();
  const writable = !info && editable(item);
  el("save").hidden = !writable;
  if (!writable) {
    parent.append(make("p",valueLabel(item)));
    if (!editable(item)) parent.append(make("p",lockReason(item),"hint"));
  } else {
    const label = make("label",t("value"));
    label.htmlFor = "edit-value";
    const field = make("input");
    field.id = "edit-value";
    field.value = state.values[item.key];
    if (item.type === "int" || item.type === "float") {
      field.type = "number";
      field.step = item.type === "int" ? "1" : "any";
      if (item.min != null) field.min = item.min;
      if (item.max != null) field.max = item.max;
      field.required = true;
    }
    parent.append(label,field);
  }
  el("editor").showModal();
}

el("edit-form").addEventListener("submit",async event => {
  event.preventDefault();
  const item = state.edit, field = el("edit-value");
  if (!item || !field || state.busy) return;
  const save = el("save"), close = el("close-editor");
  state.busy = true; save.disabled = close.disabled = true; save.textContent = t("saving");
  notice("edit-feedback");
  try {
    const message = await writeSetting(item,field.value);
    el("editor").close();
    renderPages();
    notice("workspace-feedback",message,"success");
  } catch (error) { notice("edit-feedback",errorText(error)); }
  finally { state.busy = false; save.disabled = close.disabled = false; save.textContent = t("save"); }
});

el("menu").replaceChildren(glyph("menu"));
el("device-shortcut").replaceChildren(glyph("swap"));
el("menu").addEventListener("click", () => drawer(el("menu").getAttribute("aria-expanded") !== "true"));
el("drawer-scrim").addEventListener("click",() => drawer(false,true));
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && document.body.classList.contains("drawer-open")) drawer(false,true);
});
el("device-shortcut").addEventListener("click",() => navigate("devices"));
el("manual-button").addEventListener("click",() => openPair());
el("close-pair").addEventListener("click",() => el("pair-dialog").close());
el("close-editor").addEventListener("click",() => el("editor").close());
el("editor").addEventListener("close",() => { state.edit = null; if (opener?.isConnected) opener.focus(); });
for (const dialog of [el("editor"),el("pair-dialog")]) {
  dialog.addEventListener("cancel",event => { if (state.busy) event.preventDefault(); });
}
el("back-panel").addEventListener("click",() => navigate("settings",state.group));
el("filter").addEventListener("input",renderList);

function translate() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-t]").forEach(node => { node.textContent = t(node.dataset.t); });
  el("language").textContent = language === "zh" ? "English" : "简体中文";
  el("navigation").setAttribute("aria-label",t("menu"));
  el("menu").setAttribute("aria-label",t("menu"));
  el("drawer-scrim").setAttribute("aria-label",t("close"));
  el("device-shortcut").setAttribute("aria-label",t("myDevices"));
  el("filter").placeholder = t("search");
  el("scan-button").hidden = direct;
  if (direct) document.querySelector('[data-t="scanHint"]').textContent = t("directHint");
  renderPages();
}

el("language").addEventListener("click",() => {
  language = language === "zh" ? "en" : "zh";
  storage.write("sunnyconf.language",language);
  notice("workspace-feedback");
  translate();
});
translate();
