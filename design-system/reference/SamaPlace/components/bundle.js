/* @ds-bundle: {"format":4,"namespace":"SamaPlace","components":[{"name":"Button"},{"name":"Field"},{"name":"AmountField"},{"name":"PhoneField"},{"name":"Card"},{"name":"BalanceCard"},{"name":"ProgressBar"},{"name":"Badge"},{"name":"Message"},{"name":"Avatar"},{"name":"ListItem"},{"name":"Steps"},{"name":"BottomNav"},{"name":"TopBar"},{"name":"Sheet"},{"name":"EmptyState"},{"name":"Icon"}]} */
window.SamaPlace = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // build/react-shim.js
  var React;
  var init_react_shim = __esm({
    "build/react-shim.js"() {
      React = window.React;
    }
  });

  // g:react
  var require_react = __commonJS({
    "g:react"(exports, module) {
      init_react_shim();
      module.exports = window.React;
    }
  });

  // project/components/src/index.js
  var index_exports = {};
  __export(index_exports, {
    AmountField: () => AmountField,
    Avatar: () => Avatar,
    Badge: () => Badge,
    BalanceCard: () => BalanceCard,
    BottomNav: () => BottomNav,
    Button: () => Button,
    Card: () => Card,
    EmptyState: () => EmptyState,
    Field: () => Field,
    FieldHelp: () => FieldHelp,
    ICONES: () => ICONES,
    Icon: () => Icon,
    List: () => List,
    ListItem: () => ListItem,
    Message: () => Message,
    NOMS_ICONES: () => NOMS_ICONES,
    PhoneField: () => PhoneField,
    ProgressBar: () => ProgressBar,
    Sheet: () => Sheet,
    Steps: () => Steps,
    TopBar: () => TopBar,
    formatMontant: () => formatMontant,
    formatNombre: () => formatNombre,
    formatTelephone: () => formatTelephone,
    initiales: () => initiales
  });
  init_react_shim();

  // project/components/src/Icon.jsx
  init_react_shim();

  // project/components/src/icones.js
  init_react_shim();
  var ICONES = {
    accueil: {
      plein: "ciel",
      forme: [["path", { d: "M5.5 10.5 12 5.2l6.5 5.3V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" }]],
      trait: [["path", { d: "M3.5 11.5 12 4.5l8.5 7" }], ["path", { d: "M5.5 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9" }], ["path", { d: "M10 20v-5h4v5" }]]
    },
    biens: {
      plein: "ciel",
      forme: [["rect", { x: 4, y: 7, width: 10, height: 13, rx: 1.5 }]],
      trait: [["path", { d: "M4 20V8.5A1.5 1.5 0 0 1 5.5 7h7A1.5 1.5 0 0 1 14 8.5V20" }], ["path", { d: "M14 11h4.5a1.5 1.5 0 0 1 1.5 1.5V20" }], ["path", { d: "M3 20h18M7.5 10.5h1M10 10.5h1M7.5 13.5h1M10 13.5h1M7.5 16.5h1M10 16.5h1M16.5 14.5h1M16.5 17h1" }]]
    },
    locataires: {
      plein: "ciel",
      forme: [["circle", { cx: 9, cy: 8.5, r: 3.5 }]],
      trait: [["circle", { cx: 9, cy: 8.5, r: 3.5 }], ["path", { d: "M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5" }], ["path", { d: "M15.5 5.3a3.2 3.2 0 0 1 0 6.2M17.5 14.8c1.8.6 3 2.2 3.5 4.7" }]]
    },
    payer: {
      plein: "menthe",
      forme: [["rect", { x: 6, y: 3, width: 12, height: 18, rx: 2.5 }]],
      trait: [["rect", { x: 6, y: 3, width: 12, height: 18, rx: 2.5 }], ["path", { d: "M10.5 18h3" }], ["path", { d: "m9.5 10.5 2 2 3.5-4" }]]
    },
    encaisser: {
      plein: "menthe",
      forme: [["rect", { x: 3, y: 6.5, width: 18, height: 11, rx: 2 }]],
      trait: [["rect", { x: 3, y: 6.5, width: 18, height: 11, rx: 2 }], ["circle", { cx: 12, cy: 12, r: 2.5 }], ["path", { d: "M6.5 9.5v.01M17.5 14.5v.01" }]]
    },
    recu: {
      plein: "menthe",
      forme: [["path", { d: "M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" }]],
      trait: [["path", { d: "M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" }], ["path", { d: "M9 8h6M9 11.5h6M9 15h3.5" }]]
    },
    rappel: {
      plein: "ciel",
      forme: [["path", { d: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" }]],
      trait: [["path", { d: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" }], ["path", { d: "M10 20.5a2.2 2.2 0 0 0 4 0" }]]
    },
    signaler: {
      plein: "corail",
      forme: [["path", { d: "M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" }]],
      trait: [["path", { d: "M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" }], ["path", { d: "M12 8.5V12M12 14.5v.01" }]]
    },
    marche: {
      plein: "ciel",
      forme: [["path", { d: "M5 11h14v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }]],
      trait: [["path", { d: "M3.5 9.5 5 4.5h14l1.5 5" }], ["path", { d: "M3.5 9.5a2.75 2.75 0 0 0 5.5 0 3 3 0 0 0 6 0 2.75 2.75 0 0 0 5.5 0" }], ["path", { d: "M5 12v8h14v-8M10 20v-4.5h4V20" }]]
    },
    historique: {
      plein: "ciel",
      forme: [["circle", { cx: 12, cy: 12, r: 7.5 }]],
      trait: [["path", { d: "M4.5 12A7.5 7.5 0 1 0 7 6.4" }], ["path", { d: "M4 4.5V8h3.5" }], ["path", { d: "M12 8v4.5l3 2" }]]
    },
    securite: {
      plein: "menthe",
      forme: [["path", { d: "M12 3.5 19 6v5.5c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z" }]],
      trait: [["path", { d: "M12 3.5 19 6v5.5c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z" }], ["path", { d: "m9 12 2.2 2.2 4.3-4.2" }]]
    },
    aide: {
      plein: "ciel",
      forme: [["circle", { cx: 12, cy: 12, r: 8.5 }]],
      trait: [["circle", { cx: 12, cy: 12, r: 8.5 }], ["path", { d: "M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6" }], ["path", { d: "M12 17v.01" }]]
    },
    oeil: { trait: [["path", { d: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" }], ["circle", { cx: 12, cy: 12, r: 3 }]] },
    "oeil-ferme": { trait: [["path", { d: "M3.5 3.5l17 17" }], ["path", { d: "M10.6 5.6A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.6 7.1C4 8.9 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.5-1.2" }], ["path", { d: "M9.9 9.9a3 3 0 0 0 4.2 4.2" }]] },
    coche: { trait: [["path", { d: "m5 12.5 4.5 4.5L19 7.5", "stroke-width": 2.6 }]] },
    croix: { trait: [["path", { d: "M6.5 6.5l11 11M17.5 6.5l-11 11", "stroke-width": 2.6 }]] },
    info: { trait: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M12 11v5.5M12 7.8v.01" }]] },
    retour: { trait: [["path", { d: "M15 5l-7 7 7 7" }]] },
    plus: { trait: [["path", { d: "M12 5v14M5 12h14" }]] }
  };
  var NOMS_ICONES = Object.keys(ICONES);

  // project/components/src/Icon.jsx
  var camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  var rendre = (els, prefixe) => els.map(([Balise, attrs], i) => {
    const p = {};
    for (const [k, v] of Object.entries(attrs)) p[camel(k)] = v;
    return /* @__PURE__ */ React.createElement(Balise, { key: prefixe + i, ...p });
  });
  function Icon({ nom, libelle, className = "" }) {
    const def = ICONES[nom];
    if (!def) return null;
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        viewBox: "0 0 24 24",
        className: `sp-icone ${className}`.trim(),
        role: libelle ? "img" : void 0,
        "aria-label": libelle,
        "aria-hidden": libelle ? void 0 : true,
        focusable: "false"
      },
      def.forme && /* @__PURE__ */ React.createElement("g", { transform: "translate(1.2 1.2)", className: `sp-icone-plein-${def.plein}` }, rendre(def.forme, "f")),
      /* @__PURE__ */ React.createElement("g", { className: "sp-icone-trait" }, rendre(def.trait, "t"))
    );
  }

  // project/components/src/Button.jsx
  init_react_shim();

  // project/components/src/format.js
  init_react_shim();
  var nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  function formatNombre(n) {
    return nombre.format(Math.round(Number(n) || 0)).replace(/\u202f/g, " ");
  }
  function formatMontant(n, unite = "F") {
    const s = formatNombre(Math.abs(n));
    return (n < 0 ? "−" : "") + s + " " + unite;
  }
  function formatTelephone(chiffres) {
    const d = String(chiffres || "").replace(/\D/g, "").slice(0, 9);
    return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
  }
  function initiales(nom) {
    return String(nom || "").trim().split(/\s+/).slice(0, 2).map((m) => m[0] || "").join("").toUpperCase();
  }
  var classes = (...c) => c.filter(Boolean).join(" ");

  // project/components/src/Button.jsx
  var VARIANTES = {
    primaire: "sp-bouton-primaire",
    secondaire: "sp-bouton-secondaire",
    danger: "sp-bouton-danger",
    discret: "sp-bouton-discret"
  };
  function Button({
    variante = "primaire",
    taille = "normal",
    icone,
    chargement = false,
    reussi = false,
    texteChargement = "Un instant…",
    type = "button",
    className,
    children,
    onClick,
    ...props
  }) {
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type,
        ...props,
        className: classes("sp-bouton", reussi ? "sp-bouton-reussi" : VARIANTES[variante], taille === "compact" && "sp-bouton-compact", className),
        "aria-busy": chargement || void 0,
        onClick: chargement ? (e) => e.preventDefault() : onClick
      },
      chargement ? /* @__PURE__ */ React.createElement("span", { className: "sp-roue", "aria-hidden": "true" }) : reussi ? /* @__PURE__ */ React.createElement(Icon, { nom: "coche" }) : icone ? /* @__PURE__ */ React.createElement(Icon, { nom: icone }) : null,
      /* @__PURE__ */ React.createElement("span", null, chargement ? texteChargement : children)
    );
  }

  // project/components/src/Field.jsx
  init_react_shim();
  var import_react = __toESM(require_react());
  var TONS = { erreur: ["sp-aide-erreur", "signaler"], attente: ["sp-aide-attente", "info"], succes: ["sp-aide-ok", "coche"], aide: ["", "info"] };
  function FieldHelp({ id, ton = "aide", children }) {
    const [cls, icone] = TONS[ton] || TONS.aide;
    return /* @__PURE__ */ React.createElement("p", { id, className: classes("sp-aide", cls), "aria-live": "polite" }, /* @__PURE__ */ React.createElement(Icon, { nom: icone }), /* @__PURE__ */ React.createElement("span", null, children));
  }
  function Field({ libelle, aide, erreur, attente, succes, prefixe, suffixe, className, champClassName, id, ...inputProps }) {
    const auto = (0, import_react.useId)();
    const champId = id || auto;
    const aideId = champId + "-aide";
    const ton = erreur ? "erreur" : attente ? "attente" : succes ? "succes" : aide ? "aide" : null;
    const message = erreur || attente || succes || aide;
    return /* @__PURE__ */ React.createElement("div", { className: classes("sp-champ-bloc", className) }, libelle && /* @__PURE__ */ React.createElement("label", { htmlFor: champId, className: "sp-libelle" }, libelle), /* @__PURE__ */ React.createElement("div", { className: classes("sp-champ", ton === "erreur" && "sp-champ-erreur", ton === "succes" && "sp-champ-ok", champClassName) }, prefixe, /* @__PURE__ */ React.createElement("input", { id: champId, "aria-invalid": erreur ? true : void 0, "aria-describedby": message ? aideId : void 0, ...inputProps }), suffixe && /* @__PURE__ */ React.createElement("span", { className: "sp-champ-suffixe" }, suffixe)), message && /* @__PURE__ */ React.createElement(FieldHelp, { id: aideId, ton }, message));
  }

  // project/components/src/AmountField.jsx
  init_react_shim();
  var import_react2 = __toESM(require_react());
  function AmountField({ libelle = "Combien voulez-vous payer ?", valeur, valeurInitiale = null, onChange, attendu, rapides = [], ...props }) {
    const [interne, setInterne] = (0, import_react2.useState)(valeurInitiale);
    const v = valeur !== void 0 ? valeur : interne;
    const choisir = (n) => {
      if (valeur === void 0) setInterne(n);
      onChange == null ? void 0 : onChange(n);
    };
    let message = {};
    if (v == null) message = attendu ? { aide: `Montant attendu : ${formatMontant(attendu)}.` } : {};
    else if (v === 0) message = { erreur: "Le montant doit être plus grand que 0 F." };
    else if (attendu && v > attendu) message = { erreur: `C'est plus que le montant attendu (${formatMontant(attendu)}). Vérifiez le chiffre : il y a peut-être un zéro en trop.` };
    else if (attendu && v < attendu) message = { attente: `Paiement en partie : il restera ${formatMontant(attendu - v)} à payer.` };
    else if (attendu) message = { succes: "Montant exact. Vous pouvez continuer." };
    return /* @__PURE__ */ React.createElement("div", { className: "sp-champ-bloc" }, /* @__PURE__ */ React.createElement(
      Field,
      {
        ...props,
        ...message,
        libelle,
        className: "sp-champ-montant",
        suffixe: "F",
        inputMode: "numeric",
        autoComplete: "off",
        placeholder: "0",
        value: v == null ? "" : formatNombre(v),
        onChange: (e) => {
          const d = e.target.value.replace(/\D/g, "").slice(0, 9);
          choisir(d === "" ? null : Number(d));
        }
      }
    ), rapides.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "sp-puces", role: "group", "aria-label": "Montants rapides" }, rapides.map((r) => /* @__PURE__ */ React.createElement("button", { key: r.valeur, type: "button", className: "sp-puce", "aria-pressed": v === r.valeur, onClick: () => choisir(r.valeur) }, r.libelle, " · ", formatMontant(r.valeur)))));
  }

  // project/components/src/PhoneField.jsx
  init_react_shim();
  var import_react3 = __toESM(require_react());
  function PhoneField({
    libelle = "Numéro de paiement mobile",
    operateurs = ["Wave", "Orange Money", "Mixx by Yas"],
    operateur,
    onOperateurChange,
    valeur,
    onChange,
    aide = "Les frais de l’opérateur s’affichent avant de valider.",
    ...props
  }) {
    const groupeId = (0, import_react3.useId)();
    const [opInterne, setOpInterne] = (0, import_react3.useState)(operateurs[0]);
    const [numInterne, setNumInterne] = (0, import_react3.useState)("");
    const op = operateur !== void 0 ? operateur : opInterne;
    const d = String(valeur !== void 0 ? valeur : numInterne).replace(/\D/g, "").slice(0, 9);
    let message = { aide };
    if (d.length > 0 && d[0] !== "7") message = { erreur: "Un numéro mobile commence par 7, par exemple 77 123 45 67. Vérifiez le premier chiffre." };
    else if (d.length > 0 && d.length < 9) message = { aide: `Encore ${9 - d.length} chiffre${9 - d.length > 1 ? "s" : ""}. Un numéro a 9 chiffres, par exemple 77 123 45 67.` };
    else if (d.length === 9) message = { succes: `Numéro complet. Vous recevrez la demande ${op} sur ce téléphone.` };
    return /* @__PURE__ */ React.createElement("div", { className: "sp-champ-bloc" }, /* @__PURE__ */ React.createElement("span", { className: "sp-libelle", id: groupeId }, "Moyen de paiement"), /* @__PURE__ */ React.createElement("div", { className: "sp-puces", role: "group", "aria-labelledby": groupeId }, operateurs.map((o) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: o,
        type: "button",
        className: "sp-puce",
        "aria-pressed": o === op,
        onClick: () => {
          if (operateur === void 0) setOpInterne(o);
          onOperateurChange == null ? void 0 : onOperateurChange(o);
        }
      },
      o
    ))), /* @__PURE__ */ React.createElement(
      Field,
      {
        ...props,
        ...message,
        libelle,
        type: "tel",
        inputMode: "tel",
        autoComplete: "tel-national",
        placeholder: "77 123 45 67",
        value: formatTelephone(d),
        onChange: (e) => {
          const n = e.target.value.replace(/\D/g, "").slice(0, 9);
          if (valeur === void 0) setNumInterne(n);
          onChange == null ? void 0 : onChange(n);
        }
      }
    ));
  }

  // project/components/src/Card.jsx
  init_react_shim();
  function Card({ as: Balise = "div", className, ...props }) {
    return /* @__PURE__ */ React.createElement(Balise, { className: classes("sp-carte", className), ...props });
  }

  // project/components/src/BalanceCard.jsx
  init_react_shim();
  var import_react4 = __toESM(require_react());

  // project/components/src/ProgressBar.jsx
  init_react_shim();
  function ProgressBar({ valeur = 0, libelle, className }) {
    const pct = Math.round(Math.max(0, Math.min(1, valeur)) * 100);
    return /* @__PURE__ */ React.createElement("div", { className: classes("sp-progression", className), role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "aria-label": libelle }, /* @__PURE__ */ React.createElement("span", { style: { width: pct + "%" } }));
  }

  // project/components/src/BalanceCard.jsx
  function BalanceCard({ libelle, montant, detail, progression, action, masquable = true, className }) {
    const [cache, setCache] = (0, import_react4.useState)(false);
    return /* @__PURE__ */ React.createElement("section", { className: classes("sp-solde", className), "aria-label": libelle }, /* @__PURE__ */ React.createElement("span", { className: "sp-solde-libelle" }, libelle), /* @__PURE__ */ React.createElement("div", { className: "sp-solde-ligne" }, /* @__PURE__ */ React.createElement("strong", { className: "sp-solde-montant" }, cache ? "••• ••• F" : formatMontant(montant)), masquable && /* @__PURE__ */ React.createElement("button", { type: "button", className: "sp-oeil", "aria-pressed": cache, "aria-label": cache ? "Afficher le montant" : "Masquer le montant", onClick: () => setCache(!cache) }, /* @__PURE__ */ React.createElement(Icon, { nom: cache ? "oeil-ferme" : "oeil" }))), progression != null && /* @__PURE__ */ React.createElement(ProgressBar, { valeur: progression, libelle: detail }), detail && /* @__PURE__ */ React.createElement("p", { className: "sp-solde-detail" }, detail), action);
  }

  // project/components/src/Badge.jsx
  init_react_shim();
  var STATUTS = {
    paye: ["sp-badge-paye", "coche", "Payé"],
    attente: ["sp-badge-attente", "historique", "En attente"],
    retard: ["sp-badge-retard", "info", "En retard"],
    nouveau: ["sp-badge-nouveau", "rappel", "Nouveau"]
  };
  function Badge({ statut = "paye", children }) {
    const [cls, icone, mot] = STATUTS[statut] || STATUTS.paye;
    return /* @__PURE__ */ React.createElement("span", { className: `sp-badge ${cls}` }, /* @__PURE__ */ React.createElement(Icon, { nom: icone }), children || mot);
  }

  // project/components/src/Message.jsx
  init_react_shim();
  var TONS2 = {
    succes: ["sp-message-succes", "securite"],
    attente: ["sp-message-attente", "info"],
    erreur: ["sp-message-erreur", "signaler"],
    info: ["sp-message-info", "info"]
  };
  function Message({ ton = "info", titre, children }) {
    const [cls, icone] = TONS2[ton] || TONS2.info;
    return /* @__PURE__ */ React.createElement("div", { className: `sp-message ${cls}`, role: ton === "erreur" ? "alert" : "status" }, /* @__PURE__ */ React.createElement(Icon, { nom: icone }), /* @__PURE__ */ React.createElement("p", null, titre && /* @__PURE__ */ React.createElement("b", { className: "sp-message-titre" }, titre), children));
  }

  // project/components/src/Avatar.jsx
  init_react_shim();
  function Avatar({ nom, className }) {
    return /* @__PURE__ */ React.createElement("span", { className: classes("sp-avatar", className), "aria-hidden": "true" }, initiales(nom));
  }

  // project/components/src/ListItem.jsx
  init_react_shim();
  function List({ titre, children }) {
    return /* @__PURE__ */ React.createElement("section", { className: "sp-liste", "aria-label": titre }, titre && /* @__PURE__ */ React.createElement("h3", { className: "pt-3 text-aide text-encre-douce" }, titre), /* @__PURE__ */ React.createElement("ul", null, children));
  }
  function ListItem({ nom, titre, sousTitre, montant, statut, debut, onClick }) {
    const contenu = /* @__PURE__ */ React.createElement(React.Fragment, null, debut || nom && /* @__PURE__ */ React.createElement(Avatar, { nom }), /* @__PURE__ */ React.createElement("span", { className: "sp-ligne-texte" }, /* @__PURE__ */ React.createElement("span", { className: "sp-ligne-titre" }, titre || nom), sousTitre && /* @__PURE__ */ React.createElement("span", { className: "sp-ligne-sous-titre" }, sousTitre)), (montant != null || statut) && /* @__PURE__ */ React.createElement("span", { className: "sp-ligne-fin" }, montant != null && /* @__PURE__ */ React.createElement("span", { className: "sp-montant" }, formatMontant(montant)), statut && /* @__PURE__ */ React.createElement(Badge, { statut })));
    return /* @__PURE__ */ React.createElement("li", { className: "sp-ligne" }, onClick ? /* @__PURE__ */ React.createElement("button", { type: "button", onClick, className: "flex w-full items-center gap-3 text-left" }, contenu) : contenu);
  }

  // project/components/src/Steps.jsx
  init_react_shim();
  function Steps({ etapes, courante = 0, onChange }) {
    const n = etapes.length;
    return /* @__PURE__ */ React.createElement("div", { className: "grid gap-3" }, /* @__PURE__ */ React.createElement("ol", { className: "sp-etapes", "aria-label": "Étapes" }, etapes.map((e, i) => {
      const props = {
        className: `sp-etape ${i < courante ? "sp-etape-faite" : ""}`,
        "aria-current": i === courante ? "step" : void 0
      };
      const contenu = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "sp-etape-numero" }, "ÉTAPE ", i + 1), e);
      return /* @__PURE__ */ React.createElement("li", { key: e, className: "grid" }, onChange ? /* @__PURE__ */ React.createElement("button", { type: "button", ...props, onClick: () => onChange(i) }, contenu) : /* @__PURE__ */ React.createElement("div", { ...props }, contenu));
    })), /* @__PURE__ */ React.createElement(ProgressBar, { valeur: (courante + 1) / n, libelle: `Étape ${courante + 1} sur ${n}` }), /* @__PURE__ */ React.createElement("p", { className: "text-corps-fort" }, "Étape ", courante + 1, " sur ", n, "."));
  }

  // project/components/src/BottomNav.jsx
  init_react_shim();
  function BottomNav({ items, actif, onChange, className = "" }) {
    return /* @__PURE__ */ React.createElement("nav", { className: `sp-nav ${className}`.trim(), "aria-label": "Navigation principale" }, items.slice(0, 4).map((it) => {
      const props = { className: "sp-nav-item", "aria-current": it.id === actif ? "page" : void 0 };
      const contenu = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "sp-nav-pastille" }, /* @__PURE__ */ React.createElement(Icon, { nom: it.icone })), it.libelle);
      return it.href ? /* @__PURE__ */ React.createElement("a", { key: it.id, href: it.href, ...props, style: { textDecoration: "none" }, onClick: onChange ? (e) => onChange(it.id, e) : void 0 }, contenu) : /* @__PURE__ */ React.createElement("button", { key: it.id, type: "button", ...props, onClick: () => onChange == null ? void 0 : onChange(it.id) }, contenu);
    }));
  }

  // project/components/src/TopBar.jsx
  init_react_shim();
  function TopBar({ titre, onRetour, action }) {
    return /* @__PURE__ */ React.createElement("header", { className: "sp-entete" }, onRetour ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "sp-entete-bouton", "aria-label": "Retour", onClick: onRetour }, /* @__PURE__ */ React.createElement(Icon, { nom: "retour" })) : /* @__PURE__ */ React.createElement("span", { className: "size-2", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("h1", { className: "sp-entete-titre" }, titre), action);
  }

  // project/components/src/Sheet.jsx
  init_react_shim();
  function Sheet({ titre, lignes = [], children, className }) {
    return /* @__PURE__ */ React.createElement("section", { className: classes("sp-feuille", className), role: "dialog", "aria-label": titre }, /* @__PURE__ */ React.createElement("span", { className: "sp-feuille-poignee", "aria-hidden": "true" }), titre && /* @__PURE__ */ React.createElement("h2", { className: "text-titre-2 text-primaire" }, titre), lignes.length > 0 && /* @__PURE__ */ React.createElement("dl", { className: "sp-recap" }, lignes.map((l) => /* @__PURE__ */ React.createElement("div", { key: l.libelle, className: l.total ? "sp-recap-total" : void 0 }, /* @__PURE__ */ React.createElement("dt", null, l.libelle), /* @__PURE__ */ React.createElement("dd", null, l.valeur)))), children);
  }

  // project/components/src/EmptyState.jsx
  init_react_shim();
  function EmptyState({ icone = "biens", titre, texte, action }) {
    return /* @__PURE__ */ React.createElement("div", { className: "sp-vide" }, /* @__PURE__ */ React.createElement("span", { className: "sp-vide-icone" }, /* @__PURE__ */ React.createElement(Icon, { nom: icone })), /* @__PURE__ */ React.createElement("h2", { className: "sp-vide-titre" }, titre), texte && /* @__PURE__ */ React.createElement("p", { className: "sp-vide-texte" }, texte), action);
  }
  return __toCommonJS(index_exports);
})();
