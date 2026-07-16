(function () {
  function getConfig() {
    return window.__SME_ANALYTICS__ || null;
  }

  function uuid() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getSessionId() {
    try {
      var key = "sme_analytics_session_id";
      var id = sessionStorage.getItem(key);
      if (!id) {
        id = uuid();
        sessionStorage.setItem(key, id);
      }
      return id;
    } catch (e) {
      return uuid();
    }
  }

  function getDeviceType() {
    var w = window.innerWidth;
    if (w < 768) return "mobile";
    if (w < 1024) return "tablet";
    return "desktop";
  }

  function solveCapChallenge(apiBaseUrl) {
    if (!window.Cap) return Promise.reject(new Error("Cap widget not loaded"));

    var endpoint =
      apiBaseUrl.replace(/\/$/, "") + "/api/public/analytics/cap/";

    var cap = new window.Cap({
      apiEndpoint: endpoint,
    });

    return cap.solve().then(function (result) {
      return result && result.token ? result.token : null;
    });
  }

  function track(eventType, eventName) {
    var config = getConfig();
    if (!config || !config.projectId) return;

    var apiBaseUrl = (config.apiBaseUrl || "http://localhost:3000").replace(/\/$/, "");
    var endpoint = apiBaseUrl + "/api/public/analytics/track";

    var payload = {
      projectId: config.projectId,
      sessionId: getSessionId(),
      eventType: eventType,
      eventName: eventName,
      url: window.location.href,
      referrer: document.referrer || undefined,
      userAgent: navigator.userAgent,
      deviceType: getDeviceType(),
    };

    var send = function (capToken) {
      if (capToken) payload.capToken = capToken;

      try {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          credentials: "omit",
          keepalive: true,
        }).catch(function () {});
      } catch (e) {
        // no-op
      }
    };

    if (!window.Cap) {
      send(null);
      return;
    }

    solveCapChallenge(apiBaseUrl)
      .then(function (token) {
        send(token);
      })
      .catch(function () {
        send(null);
      });
  }

  if (document.readyState === "complete" || document.readyState === "interactive") {
    track("pageview");
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      track("pageview");
    });
  }
})();