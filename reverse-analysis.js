(() => {
  "use strict";
  const r = window.HimaRecoveredRules;
  const byId = (id) => document.getElementById(id);
  const formData = (id) => new FormData(byId(id));
  document.querySelectorAll("[data-tab]").forEach(
    (button) =>
      (button.onclick = () => {
        document
          .querySelectorAll("[data-tab]")
          .forEach((b) =>
            b.setAttribute("aria-selected", String(b === button)),
          );
        document
          .querySelectorAll("[data-panel]")
          .forEach((p) => (p.hidden = p.dataset.panel !== button.dataset.tab));
      }),
  );
  const tabs = [...document.querySelectorAll("[data-tab]")];
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener("click", () => {
      tabs.forEach((t) => (t.tabIndex = t === tab ? 0 : -1));
      if (tab.dataset.tab === "adaptation") rail();
    });
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (event.key === "ArrowLeft")
        next = (i + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  });
  function vehicle() {
    const f = formData("vehicle-form"),
      mode = r.vehicleTab({
        logged: f.has("logged"),
        hasRealNameVehicle: f.has("realName"),
        orderCount: f.has("orders") ? 1 : 0,
        cached: f.get("cached"),
      });
    byId("vehicle-result").textContent = mode;
    byId("vehicle-explanation").textContent = {
      Select: "进入选车状态。账号未登录，或没有可用的车辆与订单数据。",
      Vehicle: "进入车辆状态，展示实名车辆对应的页面。",
      Order: "进入购车订单状态。缓存偏好或车辆数据决定该分支。",
    }[mode];
  }
  function controls() {
    const f = formData("control-form");
    byId("control-feedback").textContent = "";
    const buttons = [
      { name: "车锁", symbol: "⌑", supportBle: true },
      { name: "车窗", symbol: "▱", supportBle: true },
      { name: "远程启动", symbol: "ϟ", supportBle: false },
      { name: "更多", symbol: "···", more: true },
    ];
    byId("control-buttons").replaceChildren();
    buttons.forEach((item) => {
      const enabled = r.remoteButtonEnabled({
        ...item,
        offlineMode: f.has("offline"),
        supportRemote: f.has("remote"),
        bleConnected: f.has("ble"),
      });
      const b = document.createElement("button");
      b.disabled = !enabled;
      b.setAttribute("aria-label", item.name);
      b.innerHTML = `<b>${item.symbol}</b><span>${item.name}</span>`;
      b.onclick = () => {
        byId("control-feedback").textContent =
          item.name + "可点击。此处仅演示按钮状态。";
      };
      byId("control-buttons").append(b);
    });
  }
  let temperature = 205;
  function temp(change) {
    const f = formData("temp-form");
    const input = f.has("fallback")
      ? {}
      : { minACTemp: Number(f.get("min")), maxACTemp: Number(f.get("max")) };
    const range = r.temperatureRange(input);
    const valid =
      (f.has("fallback") ||
        (byId("temp-form").checkValidity() &&
          f.get("min") !== "" &&
          f.get("max") !== "")) &&
      Number.isFinite(range.min) &&
      Number.isFinite(range.max) &&
      range.min < range.max &&
      (range.max - range.min) % 5 === 0;
    byId("temp-range").disabled = !valid;
    if (!valid) {
      byId("temp-plus").disabled = true;
      byId("temp-minus").disabled = true;
      byId("temp-message").textContent =
        "演示输入需要有效上下限，且间隔为0.5°C的整数倍。";
      return;
    }
    temperature = Math.max(
      range.min,
      Math.min(range.max, temperature + (change || 0)),
    );
    const slider = byId("temp-range");
    slider.min = range.min;
    slider.max = range.max;
    slider.step = range.step;
    slider.value = temperature;
    const label = r.temperatureLabel(temperature, input);
    byId("temp-label").textContent = /[0-9]/.test(label) ? label + "°C" : label;
    byId("temp-min-label").textContent = "LO · " + range.min / 10 + "°C";
    byId("temp-max-label").textContent = "HI · " + range.max / 10 + "°C";
    byId("temp-minus").disabled = temperature <= range.min;
    byId("temp-plus").disabled = temperature >= range.max;
    byId("temp-message").textContent = f.has("fallback")
      ? "已使用主空调控件的空值回退 160 / 310。"
      : "当前采用此处输入的车辆配置值。";
  }
  function screen() {
    const f = formData("screen-form"),
      px = Number(f.get("px")),
      density = Number(f.get("density")),
      vp = r.windowVp(px, density),
      band = r.widthBand(vp, r.pafWidthThresholds);
    byId("px-label").textContent = px + " px";
    byId("vp-result").textContent = vp;
    byId("paf-bands").innerHTML = r.pafWidthThresholds
      .map(
        (v, i) =>
          `<div class="${i === band.index ? "active" : ""}" title="${v} vp"></div>`,
      )
      .join("");
    byId("band-label").textContent =
      `逻辑宽度落在 ${band.from} ${band.to === null ? "vp及以上" : `≤ w < ${band.to} vp`} 的区间。`;
  }
  function rail() {
    const f = formData("rail-form"),
      count = Math.max(
        1,
        Math.min(16, Math.trunc(Number(f.get("count"))) || 1),
      ),
      fold = f.has("fold"),
      gap = fold ? 52 : 8,
      width = r.remoteRailWidth(count, fold),
      node = byId("rail-demo");
    node.style.width = width + "px";
    node.style.gap = gap + "px";
    node.style.padding = "0 8px";
    node.replaceChildren();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.textContent = i + 1;
      node.append(dot);
    }
    const viewport = node.parentElement;
    function updateMarkers() {
      const states = r.railIndicators(
        count,
        fold,
        viewport.scrollLeft,
        viewport.clientWidth,
      );
      const visible = states.filter((state) => state.visible);
      byId("rail-markers").replaceChildren(
        ...visible.map((state) => {
          const marker = document.createElement("i");
          marker.classList.toggle("active", state.selected);
          return marker;
        }),
      );
      byId("rail-count").textContent = "指示条显示 " + visible.length + " 段";
    }
    viewport.onscroll = updateMarkers;
    updateMarkers();
    byId("rail-formula").textContent =
      `${count} × (56 + 16) + (${count} − 1) × ${gap} + 16 = ${width}`;
  }
  new ResizeObserver(() =>
    byId("rail-demo").parentElement.onscroll?.(),
  ).observe(byId("rail-demo").parentElement);
  function charge() {
    const f = formData("charge-form"),
      intercept = r.chargeInterception({
        networkConnected: f.has("network"),
        currentCommand: f.has("command") ? "pending" : null,
      });
    byId("charge-result").textContent =
      intercept === "network"
        ? "前置拦截：手机网络不可用"
        : intercept === "mutex"
          ? "前置拦截：已有车控命令，提示互斥"
          : "通过这两个前置检查，继续后续流程";
  }
  function qr() {
    const f = formData("qr-form"),
      days = Number(f.get("days")),
      age = r.qrAgeDays(days * 86400000, "0");
    byId("days-label").textContent = days.toFixed(1) + " 天";
    byId("age-result").textContent = age;
    byId("qr-reject").textContent = r.qrLookupReject(age) ? "是（>7）" : "否";
    byId("qr-keep").textContent = r.qrCleanupKeeps(age) ? "是（<7）" : "否";
  }
  const forms = {
    "vehicle-form": vehicle,
    "control-form": controls,
    "temp-form": () => temp(0),
    "screen-form": screen,
    "rail-form": rail,
    "charge-form": charge,
    "qr-form": qr,
  };
  Object.entries(forms).forEach(([id, render]) => {
    byId(id).oninput = render;
    byId(id).onsubmit = (e) => e.preventDefault();
    render();
  });
  byId("temp-range").oninput = (e) => {
    temperature = Number(e.target.value);
    temp(0);
  };
  byId("temp-minus").onclick = () => temp(-5);
  byId("temp-plus").onclick = () => temp(5);
})();
