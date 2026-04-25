/**
 * Halogate Evidence Verification Widget
 *
 * Embeddable standalone script that renders a verification UI for a given
 * certificate ID directly on any third-party page (auditor portals, regulator
 * dashboards, partner sites) without requiring a login.
 *
 * Usage:
 *   <div id="halogate-verify" data-certificate-id="HG-BTC-..."></div>
 *   <script src="https://halogate.io/verify-widget.js" async></script>
 *
 * The widget auto-discovers all elements with id="halogate-verify" on the page.
 * Multiple certificates can be embedded by using different container IDs with
 * the same attribute pattern using class="halogate-verify".
 */

(function () {
  "use strict";

  var API_BASE = "https://halogate.io/api/public/verification";
  var PORTAL_BASE = "https://halogate.io/verify";

  var COLOURS = {
    confirmed: "#10b981",
    simulated: "#f59e0b",
    pending: "#3b82f6",
    error: "#ef4444",
    border: "#e5e7eb",
    bg: "#f9fafb",
    text: "#111827",
    muted: "#6b7280",
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "style" && typeof attrs[k] === "object") {
          Object.keys(attrs[k]).forEach(function (p) {
            node.style[p] = attrs[k][p];
          });
        } else if (k === "textContent") {
          node.textContent = attrs[k];
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function badge(text, color) {
    return el("span", {
      style: {
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "9999px",
        fontSize: "11px",
        fontWeight: "600",
        background: color + "20",
        color: color,
        border: "1px solid " + color + "40",
        letterSpacing: "0.03em",
      },
      textContent: text,
    });
  }

  function row(label, value) {
    return el(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          padding: "6px 0",
          borderBottom: "1px solid " + COLOURS.border,
        },
      },
      [
        el("span", { style: { color: COLOURS.muted, fontSize: "12px" }, textContent: label }),
        el("span", {
          style: {
            color: COLOURS.text,
            fontSize: "12px",
            fontWeight: "500",
            maxWidth: "220px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          },
          textContent: value,
        }),
      ],
    );
  }

  function renderLoading(container) {
    container.innerHTML = "";
    container.appendChild(
      el("div", {
        style: { padding: "16px", textAlign: "center", color: COLOURS.muted, fontSize: "13px" },
        textContent: "Verifying certificate…",
      }),
    );
  }

  function renderError(container, message) {
    container.innerHTML = "";
    container.appendChild(
      el("div", {
        style: {
          padding: "16px",
          border: "1px solid " + COLOURS.error,
          borderRadius: "8px",
          background: "#fef2f2",
          color: COLOURS.error,
          fontSize: "13px",
        },
        textContent: "⚠ " + message,
      }),
    );
  }

  function renderWidget(container, data) {
    var pkg = data.packageJson || data;
    var isSimulated = pkg.isSimulated || data.isSimulated;
    var status = data.verificationStatus || (isSimulated ? "simulated" : "anchored");
    var anchor = pkg.bitcoinAnchor;
    var statusColor =
      status === "anchored"
        ? COLOURS.confirmed
        : status === "simulated"
          ? COLOURS.simulated
          : COLOURS.pending;

    var certLink = el("a", {
      href: PORTAL_BASE + "/" + (pkg.certificateId || data.certificateId),
      target: "_blank",
      rel: "noopener noreferrer",
      style: {
        color: "#2563eb",
        fontSize: "11px",
        textDecoration: "none",
        display: "block",
        marginTop: "10px",
        textAlign: "center",
      },
      textContent: "View full verification report →",
    });

    var vcLink = el("a", {
      href: API_BASE + "/vc/" + (pkg.certificateId || data.certificateId),
      target: "_blank",
      rel: "noopener noreferrer",
      style: {
        color: "#2563eb",
        fontSize: "11px",
        textDecoration: "none",
        display: "block",
        textAlign: "center",
        marginTop: "4px",
      },
      textContent: "Download W3C Verifiable Credential →",
    });

    var rows = [
      row("Certificate ID", pkg.certificateId || data.certificateId || "—"),
      row(
        "Document",
        pkg.documentTitle || (pkg.documentHash && pkg.documentHash.slice(0, 20) + "…") || "—",
      ),
      row("Status", status),
      row("Signing Mode", pkg.signingMode || "—"),
    ];

    if (anchor) {
      rows.push(row("Bitcoin Block", "#" + anchor.blockHeight));
      rows.push(row("Confirmations", anchor.confirmations + " / 6"));
      rows.push(row("Transaction", anchor.txId && anchor.txId.slice(0, 16) + "…"));
    }

    var qrImg = pkg.qrCodeUrl
      ? el("img", {
          src: pkg.qrCodeUrl,
          alt: "Scan to verify",
          style: { width: "80px", height: "80px", display: "block", margin: "10px auto 0" },
        })
      : null;

    container.innerHTML = "";
    container.appendChild(
      el(
        "div",
        {
          style: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            border: "1px solid " + COLOURS.border,
            borderRadius: "10px",
            background: COLOURS.bg,
            padding: "14px 16px",
            maxWidth: "380px",
            boxSizing: "border-box",
          },
        },
        [
          el(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              },
            },
            [
              el("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, [
                el("span", { style: { fontSize: "14px" }, textContent: "🔐" }),
                el("span", {
                  style: { fontWeight: "600", fontSize: "13px", color: COLOURS.text },
                  textContent: "Halogate Verification",
                }),
              ]),
              badge(isSimulated ? "SIMULATION" : status.toUpperCase(), statusColor),
            ],
          ),
          el("div", { style: {} }, rows),
          certLink,
          vcLink,
          qrImg,
          el(
            "div",
            {
              style: {
                marginTop: "10px",
                fontSize: "10px",
                color: COLOURS.muted,
                textAlign: "center",
              },
            },
            [
              "Powered by ",
              el("a", {
                href: "https://halogate.io",
                target: "_blank",
                rel: "noopener noreferrer",
                style: { color: COLOURS.muted },
                textContent: "Halogate",
              }),
              " · Bitcoin-anchored compliance evidence",
            ],
          ),
        ],
      ),
    );
  }

  function initWidget(container) {
    var certId = container.getAttribute("data-certificate-id");
    if (!certId) {
      renderError(container, "Missing data-certificate-id attribute.");
      return;
    }

    renderLoading(container);

    fetch(API_BASE + "/bitcoin/certificate/" + encodeURIComponent(certId))
      .then(function (r) {
        if (!r.ok) throw new Error("Certificate not found (HTTP " + r.status + ")");
        return r.json();
      })
      .then(function (data) {
        renderWidget(container, data);
      })
      .catch(function (err) {
        renderError(container, err.message);
      });
  }

  function init() {
    var containers = [];

    var byId = document.getElementById("halogate-verify");
    if (byId) containers.push(byId);

    var byClass = document.querySelectorAll(".halogate-verify");
    byClass.forEach(function (c) {
      if (containers.indexOf(c) === -1) containers.push(c);
    });

    containers.forEach(initWidget);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
