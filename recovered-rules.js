/* Static reconstructions from original XSdk ABC 13.0.1.0, 2026-11-24.
   These functions explain selected compiled branches; they do not call the app. */
(function (root) {
  "use strict";
  const evidence = {
    abcSha256:
      "4f8041f02cee26c61de13d313226b5935203666e59a15ead39805093775dfdc6",
    androidVersion: "3.0.2.320",
    embeddedVersion: "2.0.4.200",
    records: 2096,
    functions: 36679,
    source:
      "Official es2abc 13.0.1.0 static dump; independent symbol index matches all functions.",
  };
  const api = {
    evidence,
    pafWidthThresholds: [0, 320, 440, 600, 840, 1140, 1440],
    gridRowThresholds: [0, 600, 840, 1440],
    windowVp: (px, density) => Math.round(px / density),
    widthBand(width, thresholds) {
      let i = 0;
      thresholds.forEach((n, j) => {
        if (width >= n) i = j;
      });
      return { index: i, from: thresholds[i], to: thresholds[i + 1] ?? null };
    },
    vehicleTab({ logged, hasRealNameVehicle, orderCount, cached }) {
      if (!logged) return "Select";
      if (cached === "Vehicle" && hasRealNameVehicle) return "Vehicle";
      if (cached === "Order" && orderCount > 0) return "Order";
      if (hasRealNameVehicle) return "Vehicle";
      if (orderCount > 0) return "Order";
      return "Select";
    },
    orderedGarageOrders(orders, preferredCode) {
      const sorted = [...orders].sort((a, b) =>
        (b.orderDate ?? "").localeCompare(a.orderDate ?? "")
      );
      const index = sorted.findIndex(order => order.orderCode === preferredCode);
      if (index > 0) sorted.unshift(sorted.splice(index, 1)[0]);
      return sorted;
    },
    remoteButtonEnabled({
      more = false,
      offlineMode = false,
      supportBle = false,
      supportRemote = false,
      bleConnected = false,
    }) {
      if (more) return true;
      if (offlineMode) return supportBle ?? false;
      if (supportRemote) return true;
      return Boolean(bleConnected && supportBle);
    },
    remoteRailWidth(count, isFoldScreen) {
      return count * (56 + 16) + (count - 1) * (isFoldScreen ? 52 : 8) + 16;
    },
    railIndicators(count, fold, scrollX, viewportWidth) {
      const width = api.remoteRailWidth(count, fold);
      const showThird = count >= (fold ? 11 : 8);
      const atEnd = Math.ceil(scrollX) + viewportWidth >= width;
      const middle = showThird ? !atEnd : scrollX + viewportWidth <= width;
      return [
        { visible: count > 4, selected: scrollX <= 0 },
        { visible: count >= (fold ? 6 : 5), selected: scrollX > 0 && middle },
        { visible: showThird, selected: atEnd },
      ];
    },
    temperatureRange(info = {}) {
      return {
        min: info.minACTemp ?? 160,
        max: info.maxACTemp ?? 310,
        step: 5,
      };
    },
    temperatureLabel(value, info = {}) {
      const { min, max } = api.temperatureRange(info);
      return value === min
        ? "LO"
        : value === max
          ? "HI"
          : (value / 10).toFixed(1);
    },
    chargeInterception({ networkConnected, currentCommand }) {
      return !networkConnected ? "network" : currentCommand ? "mutex" : null;
    },
    qrAgeDays(nowMs, timeStampStr) {
      return Math.floor(
        Math.abs(nowMs - Number(timeStampStr)) / 60000 / 60 / 24,
      );
    },
    qrLookupReject(ageDays) {
      return ageDays > 7;
    },
    qrCleanupKeeps(ageDays) {
      return ageDays < 7;
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HimaRecoveredRules = api;
})(typeof window === "undefined" ? globalThis : window);
