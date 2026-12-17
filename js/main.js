let liveProducts = [];
let allReviewsMap = {};
let selectedMainCategory = "all";
let selectedSubCategory = "all";
let categoryMap = {};
let pendingAction = null;
let currentAuthMode = "login";
let currentOpenProductId = null;
let currentSelectedVariant = null;
let currentSelectedSize = null;
let currentSelectedQty = 1;
let currentApplicablePrice = 0;
let currentApplicableVendorCost = 0;
let selectedReviewStar = 5;
let uploadedReviewBase64 = "";

let activeSeasonalBlend = null;
let prioritizeSeasonalPicks = false;

const HOME_PRODUCTS_PER_PAGE = 12;
let currentHomePage = 1;
let currentHomeFilteredProducts = [];
let hasInitialProductGridRendered = false;

// Ready event animation library (add new event keys here anytime)
const SEASONAL_FX_CONFIG = {
    snow:     { glyph: '❄', anim: 'czFallSnow',   count: 14, sizeMin: 12, sizeMax: 18 },
    cracker:  { glyph: '✦', anim: 'czCrackerPop', count: 14, sizeMin: 13, sizeMax: 20 },
    hearts:   { glyph: '♥', anim: 'czFloatHeart', count: 12, sizeMin: 12, sizeMax: 17 },
    diya:     { glyph: '🪔', anim: 'czFloatHeart', count: 10, sizeMin: 13, sizeMax: 18 },
    holi:     { glyph: '✿', anim: 'czCrackerPop', count: 14, sizeMin: 12, sizeMax: 19 },
    sparkles: { glyph: '✨', anim: 'czSpinSpark',  count: 12, sizeMin: 12, sizeMax: 18 },
    confetti: { glyph: '🎊', anim: 'czFallSnow',   count: 10, sizeMin: 12, sizeMax: 17 },
    petals:   { glyph: '🌸', anim: 'czFallSnow',   count: 12, sizeMin: 12, sizeMax: 18 },
    stars:    { glyph: '★', anim: 'czSpinSpark',  count: 14, sizeMin: 12, sizeMax: 18 },
    bells:    { glyph: '🔔', anim: 'czFloatHeart', count: 10, sizeMin: 12, sizeMax: 17 }
};

// Ready SVG border motif library (add new motif keys here anytime)
const ALP_KOLKA_MOTIFS = {
    alpona: `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14"><path d="M0,7 Q5.5,0 11,7 T22,7 T33,7 T44,7" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.6"/><circle cx="11" cy="7" r="2" fill="#fde047"/><circle cx="33" cy="7" r="2" fill="#fde047"/></svg>`,
    kolka: `<svg xmlns="http://www.w3.org/2000/svg" width="38" height="14" viewBox="0 0 38 14"><path d="M2,12 C2,4 12,2 16,7 C20,12 12,13 10,8 C8,4 18,2 24,7 C30,12 36,6 36,3" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.6"/><circle cx="24" cy="7" r="1.8" fill="#fef08a"/></svg>`,
    padma: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="14" viewBox="0 0 40 14"><polygon points="20,1 25,7 20,13 15,7" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.5"/><circle cx="20" cy="7" r="2" fill="#fde047"/></svg>`,
    mandala: `<svg xmlns="http://www.w3.org/2000/svg" width="42" height="14" viewBox="0 0 42 14"><circle cx="10" cy="7" r="5" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.4"/><circle cx="21" cy="7" r="3" fill="#fde047"/><circle cx="32" cy="7" r="5" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.4"/></svg>`,
    zigzag: `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="14" viewBox="0 0 36 14"><polyline points="0,11 9,3 18,11 27,3 36,11" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.6"/></svg>`,
    dots: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="14" viewBox="0 0 32 14"><circle cx="8" cy="7" r="2.4" fill="#fde047"/><circle cx="16" cy="7" r="1.6" fill="#ffffff"/><circle cx="24" cy="7" r="2.4" fill="#fde047"/></svg>`
};

// Subtle top/corner garland SVG by event type
function getTopGarlandSvg(fxType, accentColor) {
    if (fxType === 'diya' || fxType === 'holi' || fxType === 'cracker' || fxType === 'petals') {
        return `<svg viewBox="0 0 400 22" preserveAspectRatio="none" style="width:100%; height:16px; display:block; opacity:0.72;">
            <path d="M0,2 Q50,18 100,2 T200,2 T300,2 T400,2" fill="none" stroke="${accentColor}" stroke-width="1.6"/>
            <circle cx="50" cy="10" r="3.5" fill="#fbbf24"/>
            <circle cx="150" cy="10" r="3.5" fill="#fb7185"/>
            <circle cx="250" cy="10" r="3.5" fill="#fbbf24"/>
            <circle cx="350" cy="10" r="3.5" fill="#fb7185"/>
        </svg>`;
    }
    if (fxType === 'snow' || fxType === 'bells' || fxType === 'stars' || fxType === 'sparkles') {
        return `<svg viewBox="0 0 400 22" preserveAspectRatio="none" style="width:100%; height:16px; display:block; opacity:0.72;">
            <path d="M0,2 Q66,14 133,2 T266,2 T400,2" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.4"/>
            <circle cx="66" cy="8" r="2.6" fill="#ffffff"/>
            <circle cx="200" cy="8" r="3" fill="${accentColor}"/>
            <circle cx="333" cy="8" r="2.6" fill="#ffffff"/>
        </svg>`;
    }
    return `<svg viewBox="0 0 400 18" preserveAspectRatio="none" style="width:100%; height:13px; display:block; opacity:0.55;">
        <path d="M0,2 Q100,12 200,2 T400,2" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.3"/>
    </svg>`;
}

function applyThemeBlendStyles() {
    let styleEl = document.getElementById('cz-seasonal-blend-style');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'cz-seasonal-blend-style';
        document.head.appendChild(styleEl);
    }

    if (!activeSeasonalBlend) {
        styleEl.innerHTML = "";
        return;
    }

    const { c1, c2, bColor } = activeSeasonalBlend;
    styleEl.innerHTML = `
        #cz-trending-heading {
            position: relative;
            display: inline-block;
            padding-bottom: 6px;
        }
        #cz-trending-heading::after {
            content: "";
            display: block;
            height: 3px;
            width: 65%;
            margin: 6px auto 0;
            border-radius: 999px;
            background: linear-gradient(90deg, ${c1}, ${c2});
        }
        .category-subnav .cat-pill-btn.active {
            background: linear-gradient(135deg, ${c1}, ${c2}) !important;
            color: #ffffff !important;
            border-color: transparent !important;
        }
        .product-card.cz-season-card-blend {
            border-color: rgba(15, 23, 42, 0.14);
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .product-card.cz-season-card-blend:hover {
            border-color: ${c1};
            box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08), 0 0 0 1px ${bColor}55;
        }
        .cz-occasion-mini-pill {
            display: inline-block;
            font-size: 10px;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 999px;
            background: ${c1}14;
            color: ${c1};
            border: 1px solid ${c1}35;
            margin-bottom: 6px;
        }
        .cz-reset-chip-btn {
            background: #ffffff;
            color: ${c1};
            border: 1px solid ${c1};
            padding: 7px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            white-space: nowrap;
        }
        .cz-reset-chip-btn:hover {
            background: ${c1};
            color: #ffffff;
        }
        .cz-modal-gift-hint {
            margin-top: 8px;
            font-size: 11.5px;
            color: ${c1};
            background: ${c1}0f;
            border-left: 3px solid ${c1};
            padding: 6px 10px;
            border-radius: 4px;
        }
    `;
}

function updateResetFilterChip() {
    const slot = document.getElementById('cz-reset-filter-slot');
    if (!slot) return;

    const searchVal = document.getElementById('home-search-input')?.value.trim() || "";
    const budgetVal = document.getElementById('budget-filter')?.value || "all";
    const sortVal = document.getElementById('sort-by-select')?.value || "default";

    const hasFilter = searchVal !== "" || budgetVal !== "all" || sortVal !== "default" || selectedMainCategory !== "all" || selectedSubCategory !== "all" || prioritizeSeasonalPicks;
    if (!hasFilter) {
        slot.style.display = "none";
        slot.innerHTML = "";
        return;
    }

    slot.innerHTML = `<button type="button" class="cz-reset-chip-btn" onclick="resetAllHomeFilters()">✕ Reset Filters</button>`;
    slot.style.display = "inline-block";
}

function resetAllHomeFilters() {
    selectedMainCategory = "all";
    selectedSubCategory = "all";
    prioritizeSeasonalPicks = false;
    const sInput = document.getElementById('home-search-input');
    const bSelect = document.getElementById('budget-filter');
    const oSelect = document.getElementById('sort-by-select');
    if (sInput) sInput.value = "";
    if (bSelect) bSelect.value = "all";
    if (oSelect) oSelect.value = "default";
    renderCategoryPills();
    filterHomeProducts();
}

function handleSeasonalCtaClick(event, targetLink) {
    if (targetLink && targetLink.startsWith("#")) {
        event.preventDefault();
        prioritizeSeasonalPicks = true;
        filterHomeProducts();
        const targetEl = document.querySelector(targetLink) || document.getElementById('product-list');
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

async function checkSiteMaintenanceMode() {
    try {
        let doc = await db.collection("settings").doc("maintenance").get();
        if (doc.exists && doc.data().enabled === true) {
            let path = window.location.pathname;
            if (!path.includes("maintenance.html") && !path.includes("admin-")) {
                window.location.href = "maintenance.html";
            }
        }
    } catch(e) {}
}

async function checkAndRenderTicker() {
    try {
        let doc = await db.collection("settings").doc("ticker").get();
        if (doc.exists) {
            let data = doc.data();
            if (data.enabled === true && data.text && data.text.trim() !== "") {
                let existingTicker = document.getElementById('cz-announcement-ticker');
                if (!existingTicker) {
                    let tickerDiv = document.createElement('div');
                    tickerDiv.id = 'cz-announcement-ticker';
                    tickerDiv.style.cssText = "background: #e2f0ef; color: #0f172a; padding: 9px 15px; font-size: 13px; font-weight: 700; text-align: center; overflow: hidden; white-space: nowrap; position: relative; z-index: 998; border-bottom: 1px solid #cbd5e1; box-shadow: 0 1px 3px rgba(0,0,0,0.05);";
                    tickerDiv.innerHTML = '<marquee behavior="scroll" direction="left" scrollamount="5"><i class="fas fa-bullhorn" style="margin-right: 8px; color: #28469E;"></i> ' + data.text + '</marquee>';

                    let navbar = document.querySelector('header') || document.querySelector('nav') || document.body.firstChild;
                    if (navbar && navbar.parentNode) {
                        navbar.parentNode.insertBefore(tickerDiv, navbar.nextSibling);
                    } else {
                        document.body.insertBefore(tickerDiv, document.body.firstChild);
                    }
                }
            }
        }
    } catch(e) {}
}

// Seasonal / Occasional Wave Gradient Theme Renderer
async function checkAndRenderSeasonalTheme() {
    const container = document.getElementById('seasonal-theme-container');
    if (!container) return;

    try {
        let doc = await db.collection("settings").doc("seasonal_theme").get();
        if (!doc.exists) {
            activeSeasonalBlend = null;
            applyThemeBlendStyles();
            container.style.display = "none";
            return;
        }

        let data = doc.data();
        if (data.enabled !== true) {
            activeSeasonalBlend = null;
            applyThemeBlendStyles();
            container.style.display = "none";
            return;
        }

        let c1 = data.gradStart || "#db2777";
        let c2 = data.gradEnd || "#fb7185";
        let bStyle = data.borderStyle || "border-stitch-style";
        let bColor = data.borderColor || "#fde047";
        let fxType = data.fxType || "none";
        let tagText = data.tagText || "SEASONAL COLLECTION";
        let titleText = data.titleText || "Festive & Seasonal Sale";
        let subText = data.subText || "Handcrafted & customized gifts made fresh for special occasions";
        let pillsRaw = data.pillsText || "Personalized Gifts, Custom Hampers, Gift Combos";
        let offerText = data.offerText || "Special Offer";
        let btnText = data.btnText || "Shop Now >";
        let btnLink = data.btnLink || "#product-list";
        let manualBadge = (data.cardBadgeText || "").trim();
        let fallbackBadge = tagText.split(" ")[0] ? (tagText.charAt(0).toUpperCase() + tagText.slice(1).toLowerCase().split(" ")[0] + " Pick") : "Seasonal Pick";
        let selectedIds = Array.isArray(data.selectedProductIds) ? data.selectedProductIds : [];

        activeSeasonalBlend = {
            c1,
            c2,
            bColor,
            badgeLabel: manualBadge || fallbackBadge,
            selectedProductIds: selectedIds
        };
        applyThemeBlendStyles();

        let pillsList = pillsRaw.split(",").map(s => s.trim()).filter(Boolean);
        let pillsHtml = pillsList.map(p => `<span class="cz-s-pill">${p}</span>`).join("");

        let alponaUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.alpona)}")`;
        let kolkaUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.kolka)}")`;
        let padmaUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.padma)}")`;
        let mandalaUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.mandala)}")`;
        let zigzagUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.zigzag)}")`;
        let dotsUri = `url("data:image/svg+xml;utf8,${encodeURIComponent(ALP_KOLKA_MOTIFS.dots)}")`;
        let garlandSvg = getTopGarlandSvg(fxType, bColor);

        container.innerHTML = `
            <style>
                .cz-wave-season-section {
                    position: relative;
                    padding: 0 14px 30px;
                    color: #ffffff;
                    background: linear-gradient(180deg, ${c1} 0%, ${c2} 78%, #f8fafc 100%);
                }
                .cz-top-wave-svg {
                    display: block;
                    width: calc(100% + 28px);
                    margin-left: -14px;
                    height: 26px;
                    margin-bottom: 10px;
                }
                .cz-season-card {
                    position: relative;
                    max-width: 960px;
                    margin: 0 auto;
                    background: rgba(15, 23, 42, 0.22);
                    backdrop-filter: blur(6px);
                    border-radius: 16px;
                    padding: 12px 20px 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    overflow: hidden;
                    --b-color: ${bColor};
                }
                .cz-season-garland-top {
                    position: relative;
                    z-index: 2;
                    margin: -2px -6px 2px;
                    pointer-events: none;
                }
                .cz-season-card-inner {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 14px;
                }
                .cz-season-card.border-dashed-style { border: 2px dashed var(--b-color); }
                .cz-season-card.border-double-style { border: 4px double var(--b-color); }
                .cz-season-card.border-solid-glow   { border: 2px solid var(--b-color); box-shadow: 0 0 18px rgba(255,255,255,0.28); }
                .cz-season-card.border-stitch-style {
                    border: 2px solid var(--b-color);
                    outline: 2px dashed rgba(255,255,255,0.65);
                    outline-offset: -6px;
                }
                .cz-season-card.border-alpona-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${alponaUri}, ${alponaUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 44px 12px, 44px 12px;
                }
                .cz-season-card.border-kolka-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${kolkaUri}, ${kolkaUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 38px 12px, 38px 12px;
                }
                .cz-season-card.border-padma-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${padmaUri}, ${padmaUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 40px 12px, 40px 12px;
                }
                .cz-season-card.border-mandala-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${mandalaUri}, ${mandalaUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 42px 12px, 42px 12px;
                }
                .cz-season-card.border-zigzag-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${zigzagUri}, ${zigzagUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 36px 12px, 36px 12px;
                }
                .cz-season-card.border-dots-style {
                    border: 2px solid var(--b-color);
                    box-shadow: inset 0 0 0 8px rgba(255,255,255,0.08);
                    background-image: ${dotsUri}, ${dotsUri};
                    background-repeat: repeat-x, repeat-x;
                    background-position: top center, bottom center;
                    background-size: 32px 12px, 32px 12px;
                }
                .cz-s-content { position: relative; z-index: 2; flex: 1; }
                .cz-s-tag {
                    display: inline-block; background: #fef3c7; color: #78350f;
                    font-size: 10.5px; font-weight: 800; padding: 3px 9px; border-radius: 999px; margin-bottom: 6px;
                }
                .cz-s-title { font-size: 22px; font-weight: 900; line-height: 1.15; margin-bottom: 4px; }
                .cz-s-sub { font-size: 12.5px; opacity: 0.95; margin-bottom: 10px; }
                .cz-s-pills { display: flex; flex-wrap: wrap; gap: 6px; }
                .cz-s-pill {
                    background: #ffffff; color: #0f172a; font-size: 11.5px; font-weight: 700;
                    padding: 4px 10px; border-radius: 999px;
                }
                .cz-s-right {
                    position: relative; z-index: 2; text-align: right;
                    display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0;
                }
                .cz-s-offer { font-size: 18px; font-weight: 900; color: #fef08a; }
                .cz-s-btn {
                    display: inline-block; background: #ffffff; color: #0f172a;
                    padding: 8px 15px; border-radius: 9px; font-size: 12px; font-weight: 800; text-decoration: none;
                }
                .cz-fx-layer { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
                .cz-fx-particle { position: absolute; top: -16px; user-select: none; }

                @keyframes czFallSnow {
                    0%   { transform: translateY(-14px) translateX(0px); opacity: 0.9; }
                    50%  { transform: translateY(65px) translateX(10px); opacity: 1; }
                    100% { transform: translateY(155px) translateX(-8px); opacity: 0; }
                }
                @keyframes czCrackerPop {
                    0%   { transform: translateY(120px) scale(0.4); opacity: 0; }
                    45%  { transform: translateY(35px) scale(1.25); opacity: 1; }
                    100% { transform: translateY(5px) scale(0.7); opacity: 0; }
                }
                @keyframes czFloatHeart {
                    0%   { transform: translateY(130px) scale(0.75); opacity: 0; }
                    50%  { opacity: 0.9; }
                    100% { transform: translateY(-10px) scale(1.05); opacity: 0; }
                }
                @keyframes czSpinSpark {
                    0%   { transform: translateY(110px) rotate(0deg) scale(0.6); opacity: 0; }
                    50%  { opacity: 1; }
                    100% { transform: translateY(0px) rotate(180deg) scale(1.1); opacity: 0; }
                }    

                @media (max-width: 768px) {
                    .cz-season-card { padding: 10px 15px 14px; gap: 6px; }
                    .cz-season-card-inner { flex-direction: column; align-items: flex-start; gap: 10px; }
                    .cz-s-title { font-size: 19px; }
                    .cz-s-right {
                        width: 100%; flex-direction: row; align-items: center;
                        justify-content: space-between; text-align: left; padding-top: 4px;
                    }
                    .cz-s-offer { font-size: 15.5px; }
                }
            </style>

            <section class="cz-wave-season-section">
                <svg class="cz-top-wave-svg" viewBox="0 0 1200 60" preserveAspectRatio="none">
                    <path d="M0,0 L1200,0 L1200,22 C960,54 720,4 480,34 C240,60 100,18 0,32 Z" fill="#f8fafc"></path>
                </svg>

                <div class="cz-season-card ${bStyle}">
                    <div class="cz-fx-layer" id="cz-seasonal-fx-layer"></div>
                    <div class="cz-season-garland-top">${garlandSvg}</div>
                    <div class="cz-season-card-inner">
                        <div class="cz-s-content">
                            <span class="cz-s-tag">${tagText}</span>
                            <div class="cz-s-title">${titleText}</div>
                            <p class="cz-s-sub">${subText}</p>
                            <div class="cz-s-pills">${pillsHtml}</div>
                        </div>
                        <div class="cz-s-right">
                            <div class="cz-s-offer">${offerText}</div>
                            <a href="${btnLink}" class="cz-s-btn" onclick="handleSeasonalCtaClick(event, '${btnLink}')">${btnText}</a>
                        </div>
                    </div>
                </div>
            </section>
        `;
        container.style.display = "block";

        const fxLayer = document.getElementById('cz-seasonal-fx-layer');
        const cfg = SEASONAL_FX_CONFIG[fxType];
        if (fxLayer && cfg) {
            for (let i = 0; i < cfg.count; i++) {
                const el = document.createElement('span');
                el.className = 'cz-fx-particle';
                el.innerText = cfg.glyph;
                const leftPct = Math.round((i * 100) / cfg.count) + (i % 3) * 2;
                const dur = (2.6 + (i % 5) * 0.45).toFixed(2) + 's';
                const delay = ((i % 6) * 0.35).toFixed(2) + 's';
                const fontSize = (cfg.sizeMin + (i % (cfg.sizeMax - cfg.sizeMin + 1))) + 'px';
                el.style.left = `${Math.min(94, leftPct)}%`;
                el.style.fontSize = fontSize;
                el.style.color = (fxType === 'cracker' || fxType === 'stars') ? (i % 2 === 0 ? '#fde047' : '#fb7185') : '#ffffff';
                el.style.animation = `${cfg.anim} ${dur} linear ${delay} infinite`;
                fxLayer.appendChild(el);
            }
        }

        if (liveProducts.length > 0 && !hasInitialProductGridRendered) {
            renderHomeProducts(currentHomeFilteredProducts.length > 0 ? currentHomeFilteredProducts : liveProducts);
        }
    } catch (e) {
        container.style.display = "none";
    }
}

// Meesho-Style Responsive Flash Sale Banner (Optimized for Mobile & Desktop)
async function checkAndRenderFlashSaleBanner() {
    const container = document.getElementById('meesho-flash-banner-container');
    if (!container) return;

    try {
        let doc = await db.collection("settings").doc("flash_sale_banner").get();
        if (!doc.exists) {
            container.style.display = "none";
            return;
        }

        let data = doc.data();
        if (data.enabled === false || !data.endTime) {
            container.style.display = "none";
            return;
        }

        let bgStart = data.bgStart || "#fde047";
        let bgEnd = data.bgEnd || "#eab308";
        let titleText = data.titleText || "Sale Ends in";
        let badgeText = data.badgeText || "UP TO 80% OFF";
        let targetTime = new Date(data.endTime).getTime();

        container.innerHTML = `
            <style>
                #meesho-flash-banner-container {
                    width: 100%;
                    max-width: 1240px;
                    padding: 0 15px;
                    box-sizing: border-box;
                    margin: 12px auto;
                }
                .meesho-flash-banner {
                    background: linear-gradient(135deg, ${bgStart}, ${bgEnd});
                    padding: 10px 20px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                    border: 2px dashed #ca8a04;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.06);
                    max-width: 800px;
                    margin: 0 auto;
                }
                .mf-badge {
                    background: #7f1d1d;
                    color: #fff;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-weight: 800;
                    font-size: 11px;
                    text-align: center;
                    white-space: nowrap;
                }
                .mf-title {
                    font-weight: 700;
                    color: #1e293b;
                    font-size: 13.5px;
                    flex: 1;
                    text-align: left;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .mf-clock {
                    display: flex;
                    gap: 4px;
                    align-items: center;
                    font-weight: 700;
                    font-size: 12px;
                    color: #1e293b;
                    white-space: nowrap;
                }
                .mf-box {
                    background: #dc2626;
                    color: #fff;
                    padding: 3px 6px;
                    border-radius: 4px;
                    font-size: 12px;
                }
                @media (max-width: 768px) {
                    #meesho-flash-banner-container {
                        padding: 0 10px;
                        margin: 8px auto;
                    }
                    .meesho-flash-banner {
                        max-width: 100%;
                        padding: 8px 12px;
                        gap: 8px;
                    }
                    .mf-badge {
                        padding: 3px 7px;
                        font-size: 9.5px;
                    }
                    .mf-title {
                        font-size: 11px;
                    }
                    .mf-clock {
                        font-size: 10.5px;
                        gap: 2px;
                    }
                    .mf-box {
                        padding: 2px 4px;
                        font-size: 10.5px;
                    }
                }
            </style>

            <div class="meesho-flash-banner">
                <div class="mf-badge">${badgeText}</div>
                <div class="mf-title"><i class="fas fa-bolt" style="color:#dc2626; margin-right:4px;"></i> ${titleText}</div>
                <div class="mf-clock">
                    <span class="mf-box" id="m-days">00</span>d : 
                    <span class="mf-box" id="m-hours">00</span>h : 
                    <span class="mf-box" id="m-mins">00</span>m : 
                    <span class="mf-box" id="m-secs">00</span>s
                </div>
            </div>
        `;
        container.style.display = "block";

        function updateClock() {
            let now = new Date().getTime();
            let distance = targetTime - now;

            if (distance < 0) {
                container.style.display = "none";
                return;
            }

            let days = Math.floor(distance / (1000 * 60 * 60 * 24));
            let hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            let minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            let seconds = Math.floor((distance % (1000 * 60)) / 1000);

            let dEl = document.getElementById('m-days');
            let hEl = document.getElementById('m-hours');
            let mEl = document.getElementById('m-mins');
            let sEl = document.getElementById('m-secs');

            if (dEl) dEl.innerText = days < 10 ? "0" + days : days;
            if (hEl) hEl.innerText = hours < 10 ? "0" + hours : hours;
            if (mEl) mEl.innerText = minutes < 10 ? "0" + minutes : minutes;
            if (sEl) sEl.innerText = seconds < 10 ? "0" + seconds : seconds;
        }

        updateClock();
        setInterval(updateClock, 1000);

    } catch (e) {
        container.style.display = "none";
    }
}

function openMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const overlay = document.getElementById('drawer-overlay');
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.style.display = 'block';
}

function closeMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const overlay = document.getElementById('drawer-overlay');
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
}

function normalizeProductDoc(doc) {
    let prod = doc.data();
    prod.id = doc.id;

    if (!prod.mainCategory) {
        prod.mainCategory = prod.customType === "none" ? "Handmade" : "Customized";
    }

    let prodReviews = allReviewsMap[prod.id] || [];
    if (prodReviews.length > 0) {
        let totalScore = prodReviews.reduce((sum, r) => sum + (parseInt(r.rating) || 5), 0);
        prod.avgRating = (totalScore / prodReviews.length);
        prod.reviewCount = prodReviews.length;
    } else {
        prod.avgRating = 4.5;
        prod.reviewCount = 0;
    }

    return prod;
}

function rebuildCategoryMapFromProducts(productsList) {
    const nextMap = { "Handmade": new Set(), "Customized": new Set() };
    productsList.forEach(prod => {
        let mainCatFormatted = prod.mainCategory.trim();
        mainCatFormatted = mainCatFormatted.charAt(0).toUpperCase() + mainCatFormatted.slice(1);

        if (!nextMap[mainCatFormatted]) {
            nextMap[mainCatFormatted] = new Set();
        }
        if (prod.subCategory && prod.subCategory.trim() !== "") {
            nextMap[mainCatFormatted].add(prod.subCategory.trim());
        }
    });
    categoryMap = nextMap;
}

function updateVisibleCardRatingDom(prod) {
    const container = document.getElementById('product-list');
    if (!container || !prod || !prod.id) return;

    const cardEl = container.querySelector(`.product-card[data-product-id="${prod.id}"]`);
    if (!cardEl) return;

    const ratingRow = cardEl.querySelector('.card-rating-row');
    if (!ratingRow) return;

    let reviewNum = prod.reviewCount || 0;
    let ratingVal = reviewNum > 0 ? (prod.avgRating ? prod.avgRating.toFixed(1) : "5.0") : "4.5";
    let ratingSubText = reviewNum > 0
        ? '(' + reviewNum + ' ' + (reviewNum === 1 ? 'review' : 'reviews') + ')'
        : '(Store Rated)';

    ratingRow.innerHTML = '<span>★ ' + ratingVal + '</span><span style="color:#595959; font-size:11px;">' + ratingSubText + '</span>';
}

function applyReviewsToProducts(reviewsSnapshot) {
    const freshReviewsMap = {};
    if (reviewsSnapshot && !reviewsSnapshot.empty) {
        reviewsSnapshot.forEach(doc => {
            let rev = doc.data();
            rev.id = doc.id;
            if (rev.productId) {
                if (!freshReviewsMap[rev.productId]) {
                    freshReviewsMap[rev.productId] = [];
                }
                freshReviewsMap[rev.productId].push(rev);
            }
        });
    }

    allReviewsMap = freshReviewsMap;
    let changedProductIds = new Set();

    liveProducts.forEach(prod => {
        let prevCount = prod.reviewCount || 0;
        let prevRating = prod.avgRating || 4.5;
        let prodReviews = allReviewsMap[prod.id] || [];

        if (prodReviews.length > 0) {
            let totalScore = prodReviews.reduce((sum, r) => sum + (parseInt(r.rating) || 5), 0);
            prod.avgRating = (totalScore / prodReviews.length);
            prod.reviewCount = prodReviews.length;
        } else {
            prod.avgRating = 4.5;
            prod.reviewCount = 0;
        }

        if (prod.reviewCount !== prevCount || prod.avgRating !== prevRating) {
            changedProductIds.add(prod.id);
        }
    });

    return changedProductIds;
}

async function syncReviewsAndRatings() {
    try {
        const revSnapshot = await db.collection("reviews").get();
        const changedIds = applyReviewsToProducts(revSnapshot);

        if (liveProducts.length > 0 && changedIds.size > 0) {
            changedIds.forEach(prodId => {
                let updatedProd = liveProducts.find(p => p.id === prodId);
                if (updatedProd) updateVisibleCardRatingDom(updatedProd);
            });
        }

        if (currentOpenProductId) {
            let openProd = liveProducts.find(p => p.id === currentOpenProductId);
            const starsEl = document.getElementById('pdm-overall-stars');
            const revCountEl = document.getElementById('pdm-review-count');
            if (openProd && starsEl && revCountEl) {
                let reviewNum = openProd.reviewCount || 0;
                let ratingVal = reviewNum > 0 ? (openProd.avgRating ? openProd.avgRating.toFixed(1) : "5.0") : "4.5";
                starsEl.innerText = ratingVal + " ★";
                revCountEl.innerText = reviewNum > 0
                    ? "(" + reviewNum + (reviewNum === 1 ? " customer review" : " customer reviews") + ")"
                    : "(Store Rated • Be the first to review)";
            }
        }
    } catch (e) {}
}

async function syncRemainingProductsInBackground(initialIds) {
    try {
        const bgStart = performance.now();
        const fullSnapshot = await db.collection("products").get();
        if (fullSnapshot.empty) return;

        const initialList = [...liveProducts];
        const remainingProducts = [];

        fullSnapshot.forEach(doc => {
            if (!initialIds.has(doc.id)) {
                remainingProducts.push(normalizeProductDoc(doc));
            }
        });

        if (remainingProducts.length === 0) return;

        liveProducts = [...initialList, ...remainingProducts];
        rebuildCategoryMapFromProducts(liveProducts);
        renderCategoryPills();

        const searchVal = document.getElementById('home-search-input')?.value.trim() || "";
        const budgetVal = document.getElementById('budget-filter')?.value || "all";
        const sortVal = document.getElementById('sort-by-select')?.value || "default";
        const hasActiveFilter = searchVal !== "" || budgetVal !== "all" || sortVal !== "default" || selectedMainCategory !== "all" || selectedSubCategory !== "all" || prioritizeSeasonalPicks;

        if (hasActiveFilter) {
            filterHomeProducts();
        } else {
            currentHomeFilteredProducts = [...liveProducts];
            renderHomePaginationBar(currentHomeFilteredProducts.length);
        }

        console.info(`[CZ Perf] background_full_sync=${+(performance.now() - bgStart).toFixed(1)}ms | total_products=${liveProducts.length}`);
    } catch (e) {
        console.error("Background product sync error:", e);
    }
}

async function fetchLiveProducts() {
    const container = document.getElementById('product-list'); 
    if (!container) return;

    const perfStart = performance.now();
    container.innerHTML = "<p style='text-align:center; width:100%; color:#595959; grid-column: 1/-1;'><i class='fas fa-spinner fa-spin'></i> Loading products...</p>";

    try {
        const fetchStart = performance.now();
        const snapshot = await db.collection("products").limit(HOME_PRODUCTS_PER_PAGE).get();
        const fetchMs = +(performance.now() - fetchStart).toFixed(1);

        const processStart = performance.now();
        liveProducts = [];
        allReviewsMap = {};
        categoryMap = { "Handmade": new Set(), "Customized": new Set() };
        const initialIds = new Set();

        if (snapshot.empty) {
            container.innerHTML = "<p style='text-align:center; width:100%; grid-column: 1/-1;'>No products available right now.</p>";
            renderHomePaginationBar(0);
            console.info(`[CZ Perf] first_page_fetch=${fetchMs}ms | process=0ms | render=0ms | total=${+(performance.now() - perfStart).toFixed(1)}ms (empty)`);
            return;
        }

        snapshot.forEach(doc => {
            const prod = normalizeProductDoc(doc);
            initialIds.add(prod.id);
            liveProducts.push(prod);
        });

        rebuildCategoryMapFromProducts(liveProducts);
        renderCategoryPills();
        currentHomeFilteredProducts = [...liveProducts];
        currentHomePage = 1;
        const processMs = +(performance.now() - processStart).toFixed(1);

        const renderStart = performance.now();
        renderHomeProducts(currentHomeFilteredProducts);
        const renderMs = +(performance.now() - renderStart).toFixed(1);

        const totalMs = +(performance.now() - perfStart).toFixed(1);
        console.info(`[CZ Perf] first_page_fetch=${fetchMs}ms | process=${processMs}ms | render=${renderMs}ms | total=${totalMs}ms`);

        updateResetFilterChip();
        renderRecentlyViewedHome();
        checkUrlProductParam();

        setTimeout(() => {
            if (snapshot.size >= HOME_PRODUCTS_PER_PAGE) {
                syncRemainingProductsInBackground(initialIds);
            }
            syncReviewsAndRatings();
        }, 0);

    } catch (error) {
        console.error("Error fetching products:", error);
        container.innerHTML = "<p style='text-align:center; color:red; grid-column: 1/-1;'>Failed to load products. Please check connection.</p>";
    }
}

function saveToRecentlyViewed(product) {
    let recent = JSON.parse(localStorage.getItem('cz_recently_viewed')) || [];
    recent = recent.filter(p => p.id !== product.id);
    let sellingPrice = parseInt(product.discountPrice || product.price) || 0;
    if (product.hasVariants && product.variants && product.variants.length > 0) {
        let vPrices = product.variants.map(v => parseInt(v.price) || sellingPrice).filter(p => p > 0);
        sellingPrice = vPrices.length > 0 ? Math.min(...vPrices) : sellingPrice;
    }
    recent.unshift({
        id: product.id,
        name: product.name,
        price: sellingPrice,
        image: (product.images && product.images.length > 0) ? product.images[0] : 'assets/images/logo.png'
    });
    if (recent.length > 6) recent.pop();
    localStorage.setItem('cz_recently_viewed', JSON.stringify(recent));
    renderRecentlyViewedHome();
}

function renderRecentlyViewedHome() {
    let container = document.getElementById('recently-viewed-home-container');
    if (!container) return;

    let recent = JSON.parse(localStorage.getItem('cz_recently_viewed')) || [];
    if (recent.length === 0) {
        container.style.display = "none";
        return;
    }

    let html = '<h2 class="section-title" style="margin-top:15px; font-size:19px; text-align:left;"><i class="fas fa-history" style="color:var(--blue-primary);"></i> Recently Viewed Products</h2><div class="product-grid">';
    recent.forEach(prod => {
        let fallbackImg = 'assets/images/logo.png';
        html += `
            <div class="product-card" style="position:relative; cursor:pointer;" onclick="openProductDetailsModal('${prod.id}')">
                <div class="product-card-img-wrap">
                    <img src="${prod.image}" decoding="async" onerror="this.src='${fallbackImg}'" alt="${prod.name}">
                </div>
                <h3>${prod.name}</h3>
                <p class="sale-price-highlight" style="margin-bottom:8px;">₹${prod.price}</p>
                <button class="btn-cart-action" onclick="event.stopPropagation(); openProductDetailsModal('${prod.id}')">
                    <i class="fas fa-eye"></i> View Product
                </button>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
    container.style.display = "block";
}

function renderCategoryPills() {
    const nav = document.getElementById('dynamic-cat-nav');
    if (!nav) return;

    let html = '<button class="cat-pill-btn ' + (selectedMainCategory === 'all' ? 'active' : '') + '" onclick="setMainCategoryFilter(\'all\', this)">All</button>';

    for (let mainCat in categoryMap) {
        let isActive = selectedMainCategory.toLowerCase() === mainCat.toLowerCase();
        html += '<button class="cat-pill-btn ' + (isActive ? 'active' : '') + '" onclick="setMainCategoryFilter(\'' + mainCat + '\', this)">' + mainCat + '</button>';
    }

    nav.innerHTML = html;
    renderSubCategoryRow();
}

function renderSubCategoryRow() {
    const subRow = document.getElementById('dynamic-subcat-row');
    if (!subRow) return;

    if (selectedMainCategory === "all" || !categoryMap[selectedMainCategory]) {
        subRow.style.display = "none";
        subRow.innerHTML = "";
        return;
    }

    let subCats = Array.from(categoryMap[selectedMainCategory]);
    if (subCats.length === 0) {
        subRow.style.display = "none";
        return;
    }

    let html = '<span class="subcat-pill ' + (selectedSubCategory === 'all' ? 'active' : '') + '" onclick="setSubCategoryFilter(\'all\')">All ' + selectedMainCategory + '</span>';
    subCats.forEach(sub => {
        html += '<span class="subcat-pill ' + (selectedSubCategory === sub ? 'active' : '') + '" onclick="setSubCategoryFilter(\'' + sub + '\')">' + sub + '</span>';
    });

    subRow.innerHTML = html;
    subRow.style.display = "flex";
}

function setMainCategoryFilter(cat, btn) {
    selectedMainCategory = cat;
    selectedSubCategory = "all";
    renderCategoryPills();
    filterHomeProducts();
}

function setSubCategoryFilter(subCat) {
    selectedSubCategory = subCat;
    renderSubCategoryRow();
    filterHomeProducts();
}

function renderHomeProducts(products) {
    const container = document.getElementById('product-list');
    if (!container) return;

    currentHomeFilteredProducts = products;
    let totalItems = products.length;

    if (totalItems === 0) {
        container.innerHTML = "<p style='text-align:center; width:100%; grid-column: 1/-1; color:#595959; padding:25px;'>No products found matching your search.</p>";
        renderHomePaginationBar(0);
        hasInitialProductGridRendered = true;
        return;
    }

    let totalPages = Math.max(1, Math.ceil(totalItems / HOME_PRODUCTS_PER_PAGE));
    if (currentHomePage > totalPages) currentHomePage = totalPages;

    let startIndex = (currentHomePage - 1) * HOME_PRODUCTS_PER_PAGE;
    let endIndex = Math.min(startIndex + HOME_PRODUCTS_PER_PAGE, totalItems);
    let pageItems = products.slice(startIndex, endIndex);

    let customer = JSON.parse(localStorage.getItem('cz_customer_user'));
    let wishlist = customer && customer.wishlist ? customer.wishlist : [];
    const fallbackImg = "assets/images/logo.png";
    let cardsHtml = "";

    pageItems.forEach(prod => {
        let isOutOfStock = prod.isActive === false;

        let images = prod.images && prod.images.length > 0 ? prod.images : [fallbackImg];
        let mainImg = images[0];
        let isWishlisted = wishlist.some(w => w.id === prod.id);

        let reviewNum = prod.reviewCount || 0;
        let ratingVal = reviewNum > 0 ? (prod.avgRating ? prod.avgRating.toFixed(1) : "5.0") : "4.5";
        let ratingSubText = reviewNum > 0
            ? '(' + reviewNum + ' ' + (reviewNum === 1 ? 'review' : 'reviews') + ')'
            : '(Store Rated)';

        let hasVariants = prod.hasVariants && Array.isArray(prod.variants) && prod.variants.length > 0;
        let actualPrice = parseInt(prod.actualPrice) || 0;
        let sellingPrice = parseInt(prod.discountPrice || prod.price) || 0;

        let displayPriceText = "";
        let effectiveSellingPrice = sellingPrice;

        if (hasVariants) {
            let variantPrices = prod.variants.map(v => parseInt(v.price) || sellingPrice).filter(p => p > 0);
            effectiveSellingPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : sellingPrice;
            displayPriceText = "₹" + effectiveSellingPrice + "+";

            let variantActuals = prod.variants.map(v => parseInt(v.actualPrice) || actualPrice).filter(p => p > 0);
            if (variantActuals.length > 0) actualPrice = Math.max(...variantActuals);
        } else {
            displayPriceText = "₹" + sellingPrice;
        }

        let hasDiscount = actualPrice > 0 && effectiveSellingPrice > 0 && effectiveSellingPrice < actualPrice;
        let discountPct = hasDiscount ? Math.round(((actualPrice - effectiveSellingPrice) / actualPrice) * 100) : 0;

        let priceHtml = "";
        if (hasDiscount) {
            priceHtml = '<div class="price-display-wrapper"><span class="original-price-strike">₹' + actualPrice + '</span><span class="sale-price-highlight">' + displayPriceText + '</span></div><div><span class="discount-badge-pill">🔥 ' + discountPct + '% OFF</span></div>';
        } else {
            priceHtml = '<p class="sale-price-highlight" style="margin-bottom:8px;">' + displayPriceText + '</p>';
        }

        let stockBadgeHtml = isOutOfStock 
            ? '<span style="position:absolute; top:10px; left:10px; background:#dc2626; color:#fff; font-size:10px; font-weight:800; padding:3px 8px; border-radius:4px; z-index:5; box-shadow:0 2px 6px rgba(0,0,0,0.15);">OUT OF STOCK</span>' 
            : '';

        let showSeasonBadge = activeSeasonalBlend && Array.isArray(activeSeasonalBlend.selectedProductIds) && activeSeasonalBlend.selectedProductIds.includes(prod.id);
        let occasionPillHtml = showSeasonBadge
            ? '<span class="cz-occasion-mini-pill">' + activeSeasonalBlend.badgeLabel + '</span><br>'
            : '';

        let cardClass = activeSeasonalBlend ? 'product-card cz-season-card-blend' : 'product-card';

        let btnHtml = isOutOfStock
            ? '<button class="btn-cart-action" style="background:#94a3b8 !important; cursor:not-allowed;" disabled>Out of Stock</button>'
            : '<button class="btn-cart-action" onclick="event.stopPropagation(); handleAddToCart(\'' + prod.id + '\')"><i class="fas fa-shopping-cart"></i> Add to Cart</button>';

        cardsHtml += '<div class="' + cardClass + '" data-product-id="' + prod.id + '" style="' + (isOutOfStock ? 'opacity:0.85; position:relative;' : 'position:relative;') + '" onclick="openProductDetailsModal(\'' + prod.id + '\')">' + stockBadgeHtml + '<div class="card-top-actions"><button class="action-btn-circle" onclick="event.stopPropagation(); shareDirectProduct(\'' + prod.id + '\', event)" title="Share Product"><i class="fas fa-share-alt"></i></button><button class="action-btn-circle wishlist-btn-heart ' + (isWishlisted ? 'active' : '') + '" onclick="event.stopPropagation(); toggleWishlistCloud(\'' + prod.id + '\')" title="Wishlist"><i class="fas fa-heart"></i></button></div><div class="product-card-img-wrap" onclick="event.stopPropagation(); directImageZoom(\'' + mainImg + '\')" title="Click to Zoom Image"><img src="' + mainImg + '" decoding="async" onerror="this.src=\'' + fallbackImg + '\'" alt="' + prod.name + '"></div><h3 style="cursor:pointer;" onclick="openProductDetailsModal(\'' + prod.id + '\')">' + prod.name + '</h3>' + occasionPillHtml + '<div class="card-rating-row"><span>★ ' + ratingVal + '</span><span style="color:#595959; font-size:11px;">' + ratingSubText + '</span></div>' + priceHtml + btnHtml + '</div>';
    });

    container.innerHTML = cardsHtml;
    hasInitialProductGridRendered = true;

    renderHomePaginationBar(totalItems);
}

// UPDATED PAGINATION BAR (Fixed layout & mobile wrapping)
function renderHomePaginationBar(totalItems) {
    let bar = document.getElementById('home-pagination-container');
    const container = document.getElementById('product-list');

    if (!bar && container) {
        bar = document.createElement('div');
        bar.id = 'home-pagination-container';
        bar.style.cssText = "width: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; margin: 25px auto; padding: 15px 10px; clear: both;";
        container.parentNode.insertBefore(bar, container.nextSibling);
    }

    if (!bar) return;

    if (totalItems <= HOME_PRODUCTS_PER_PAGE) {
        bar.innerHTML = "";
        return;
    }

    let totalPages = Math.ceil(totalItems / HOME_PRODUCTS_PER_PAGE);
    let html = "";

    html += '<button onclick="goToHomePage(' + (currentHomePage - 1) + ')" ' + (currentHomePage === 1 ? 'disabled' : '') + ' style="background:#fff; border:1px solid #cbd5e1; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:' + (currentHomePage === 1 ? 'not-allowed' : 'pointer') + '; opacity:' + (currentHomePage === 1 ? '0.5' : '1') + ';">&laquo; Prev</button>';

    let startPage = Math.max(1, currentHomePage - 2);
    let endPage = Math.min(totalPages, currentHomePage + 2);

    for (let i = startPage; i <= endPage; i++) {
        let isAct = i === currentHomePage;
        html += '<button onclick="goToHomePage(' + i + ')" style="background:' + (isAct ? '#28469E' : '#fff') + '; color:' + (isAct ? '#fff' : '#1e293b') + '; border:1px solid ' + (isAct ? '#28469E' : '#cbd5e1') + '; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">' + i + '</button>';
    }

    html += '<button onclick="goToHomePage(' + (currentHomePage + 1) + ')" ' + (currentHomePage === totalPages ? 'disabled' : '') + ' style="background:#fff; border:1px solid #cbd5e1; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:' + (currentHomePage === totalPages ? 'not-allowed' : 'pointer') + '; opacity:' + (currentHomePage === totalPages ? '0.5' : '1') + ';">Next &raquo;</button>';

    bar.innerHTML = html;
}

function goToHomePage(page) {
    let totalPages = Math.ceil(currentHomeFilteredProducts.length / HOME_PRODUCTS_PER_PAGE);
    if (page < 1 || page > totalPages) return;
    currentHomePage = page;
    renderHomeProducts(currentHomeFilteredProducts);

    const pList = document.getElementById('product-list');
    if (pList) pList.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function directImageZoom(imgUrl) {
    const modalZoomImg = document.getElementById('modal-zoomed-img');
    const zoomModal = document.getElementById('image-zoom-modal');
    if (modalZoomImg && zoomModal) {
        modalZoomImg.src = imgUrl;
        zoomModal.classList.add('show-modal');
    }
}

function filterHomeProducts() {
    const searchInput = document.getElementById('home-search-input');
    const budgetSelect = document.getElementById('budget-filter');
    const sortBySelect = document.getElementById('sort-by-select');

    const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const budgetVal = budgetSelect ? budgetSelect.value : "all";
    const sortByVal = sortBySelect ? sortBySelect.value : "default";

    let filtered = liveProducts.filter(prod => {
        let matchName = prod.name.toLowerCase().includes(searchVal);
        let matchMainCat = (selectedMainCategory === "all") || (prod.mainCategory.toLowerCase() === selectedMainCategory.toLowerCase());
        let matchSubCat = (selectedSubCategory === "all") || (prod.subCategory === selectedSubCategory);

        let matchBudget = true;
        let price = parseInt(prod.discountPrice || prod.price) || 0;
        if (prod.hasVariants && prod.variants && prod.variants.length > 0) {
            price = parseInt(prod.variants[0].price) || price;
        }

        if (budgetVal === "199") matchBudget = price <= 199;
        else if (budgetVal === "299") matchBudget = price <= 299;
        else if (budgetVal === "499") matchBudget = price <= 499;
        else if (budgetVal === "500plus") matchBudget = price >= 500;

        return matchName && matchMainCat && matchSubCat && matchBudget;
    });

    const priorityIds = (prioritizeSeasonalPicks && activeSeasonalBlend && Array.isArray(activeSeasonalBlend.selectedProductIds))
        ? activeSeasonalBlend.selectedProductIds
        : [];

    filtered.sort((a, b) => {
        if (priorityIds.length > 0) {
            const rankA = priorityIds.includes(a.id) ? 0 : 1;
            const rankB = priorityIds.includes(b.id) ? 0 : 1;
            if (rankA !== rankB) return rankA - rankB;
        }

        let priceA = parseInt(a.discountPrice || a.price) || 0;
        let priceB = parseInt(b.discountPrice || b.price) || 0;
        if (a.hasVariants && a.variants && a.variants.length > 0) priceA = parseInt(a.variants[0].price) || priceA;
        if (b.hasVariants && b.variants && b.variants.length > 0) priceB = parseInt(b.variants[0].price) || priceB;

        let timeA = a.createdAt?.seconds || 0;
        let timeB = b.createdAt?.seconds || 0;

        if (sortByVal === "low-high") return priceA - priceB;
        if (sortByVal === "high-low") return priceB - priceA;
        if (sortByVal === "newest") return timeB - timeA;
        return 0;
    });

    currentHomePage = 1;
    renderHomeProducts(filtered);
    updateResetFilterChip();
}

function shareDirectProduct(productId, event) {
    if (event) event.stopPropagation();
    let product = liveProducts.find(p => p.id === productId);
    if (!product) return;

    let shareUrl = window.location.origin + "/index.html?product=" + productId;
    let shareText = "Check out this customized \"" + product.name + "\" on Custom Zone! 🎁✨\n" + shareUrl;

    if (navigator.share) {
        navigator.share({ title: product.name, text: shareText, url: shareUrl }).catch(() => {});
    } else {
        const waUrl = "https://api.whatsapp.com/send?text=" + encodeURIComponent(shareText);
        window.open(waUrl, "_blank");
    }
}

function updateModalPriceBox(product, currentPrice, currentActualPrice = null) {
    const priceContainer = document.getElementById('pdm-price-box');
    if (!priceContainer) return;

    let actualPrice = currentActualPrice !== null ? parseInt(currentActualPrice) : (parseInt(product.actualPrice) || 0);
    let sellingPrice = parseInt(currentPrice) || 0;

    let hasDiscount = actualPrice > 0 && sellingPrice > 0 && sellingPrice < actualPrice;
    let discountPct = hasDiscount ? Math.round(((actualPrice - sellingPrice) / actualPrice) * 100) : 0;

    if (hasDiscount) {
        priceContainer.innerHTML = '<div style="display:flex; align-items:center; gap:10px;"><span class="original-price-strike" style="font-size:16px;">₹' + actualPrice + '</span><span style="font-size:24px; font-weight:800; color:var(--blue-primary);">₹<span id="pdm-price">' + sellingPrice + '</span></span><span class="discount-badge-pill" style="margin-bottom:0;">🔥 ' + discountPct + '% OFF</span></div>';
    } else {
        priceContainer.innerHTML = '<div style="font-size:24px; font-weight:800; color:var(--blue-primary);">₹<span id="pdm-price">' + sellingPrice + '</span></div>';
    }
}

function recalculateLinkedPrice(product) {
    let baseVariantPrice = currentSelectedVariant 
        ? parseInt(currentSelectedVariant.price) 
        : (parseInt(product.discountPrice) || parseInt(product.price) || 0);

    let sizeExtra = (currentSelectedSize && currentSelectedSize.extraPrice) ? parseInt(currentSelectedSize.extraPrice) : 0;
    let unitPrice = baseVariantPrice + sizeExtra;

    let baseVariantCost = currentSelectedVariant && currentSelectedVariant.vendorCost !== undefined && currentSelectedVariant.vendorCost !== null && currentSelectedVariant.vendorCost !== ""
        ? parseInt(currentSelectedVariant.vendorCost) || 0
        : (parseInt(product.vendorCost) || 0);

    currentApplicableVendorCost = baseVariantCost;

    if (currentSelectedQty > 1 && product.hasQtyPricing && product.qtyTiers && product.qtyTiers.length > 0) {
        let currentVarName = currentSelectedVariant ? currentSelectedVariant.name : "all";
        let tier = product.qtyTiers.find(t => t.minQty === currentSelectedQty && (t.targetVariant === "all" || t.targetVariant === currentVarName));

        if (tier) {
            let defaultBase = parseInt(product.discountPrice) || 1;
            let ratio = unitPrice / defaultBase;
            currentApplicablePrice = Math.round(tier.price * ratio);
            if (tier.vendorCost !== undefined && tier.vendorCost !== null && tier.vendorCost !== "") {
                currentApplicableVendorCost = parseInt(tier.vendorCost) || 0;
            } else {
                currentApplicableVendorCost = baseVariantCost * currentSelectedQty;
            }
        } else {
            currentApplicablePrice = unitPrice * currentSelectedQty;
            currentApplicableVendorCost = baseVariantCost * currentSelectedQty;
        }
    } else {
        currentApplicablePrice = unitPrice;
        currentApplicableVendorCost = baseVariantCost;
    }

    let actualMRP = currentSelectedVariant ? (currentSelectedVariant.actualPrice || product.actualPrice) : product.actualPrice;
    let finalMRP = actualMRP ? (parseInt(actualMRP) + sizeExtra) : null;

    updateModalPriceBox(product, currentApplicablePrice, finalMRP);
}

function openProductDetailsModal(productId) {
    let product = liveProducts.find(p => p.id === productId);
    if (!product) return;

    currentOpenProductId = productId;
    currentSelectedVariant = null;
    currentSelectedSize = null;
    currentSelectedQty = 1;
    selectedReviewStar = 5;
    uploadedReviewBase64 = "";

    saveToRecentlyViewed(product);

    const modal = document.getElementById('product-details-modal');
    if (!modal) return;

    const fallbackImg = "assets/images/logo.png";
    const defaultImages = product.images && product.images.length > 0 ? product.images : [fallbackImg];

    const mainImgEl = document.getElementById('pdm-main-img');
    const badgeEl = document.getElementById('pdm-badge');
    const titleEl = document.getElementById('pdm-title');
    const starsEl = document.getElementById('pdm-overall-stars');
    const revCountEl = document.getElementById('pdm-review-count');

    if (mainImgEl) {
        mainImgEl.src = defaultImages[0];
        mainImgEl.decoding = "async";
        mainImgEl.style.cssText = "width:100%; max-height:360px; aspect-ratio:1/1; object-fit:contain; background:#ffffff; border-radius:8px; display:block; margin:0 auto;";
        mainImgEl.onclick = () => directImageZoom(mainImgEl.src);
        mainImgEl.title = "Click to Zoom";
        mainImgEl.style.cursor = "zoom-in";
    }

    if (badgeEl) badgeEl.innerText = product.mainCategory + " • " + (product.subCategory || 'Handmade');
    if (titleEl) titleEl.innerText = product.name;

    renderModalGallery(defaultImages);

    const customContainer = document.getElementById('pdm-custom-field-container');
    if (customContainer) customContainer.innerHTML = "";

    if (product.hasSizes && Array.isArray(product.sizes) && product.sizes.length > 0) {
        currentSelectedSize = product.sizes[0];
        let sizeHtml = '<div class="pdm-variant-wrapper" style="margin-bottom:12px;"><div style="font-size:12px; font-weight:bold; color:var(--blue-primary); margin-bottom:6px;"><i class="fas fa-ruler-combined"></i> Select Size / Dimension:</div><div style="display:flex; gap:6px; flex-wrap:wrap;">';
        product.sizes.forEach((s, idx) => {
            sizeHtml += '<button type="button" class="pdm-variant-btn ' + (idx === 0 ? 'active' : '') + '" onclick="onSelectProductSize(\'' + s.name + '\', ' + (s.extraPrice || 0) + ', this)">' + s.name + (s.extraPrice > 0 ? ' (+₹' + s.extraPrice + ')' : '') + '</button>';
        });
        sizeHtml += '</div></div>';
        customContainer.innerHTML += sizeHtml;
    }

    if (product.hasVariants && Array.isArray(product.variants) && product.variants.length > 0) {
        currentSelectedVariant = product.variants[0];
        let variantHtml = '<div class="pdm-variant-wrapper" style="margin-bottom:12px;"><div style="font-size:12px; font-weight:bold; color:var(--blue-primary); margin-bottom:6px;"><i class="fas fa-palette"></i> Select Color / Design:</div><div style="display:flex; gap:6px; flex-wrap:wrap;">';
        product.variants.forEach((v, idx) => {
            let vImages = v.images || (v.image ? [v.image] : []);
            let imgJson = JSON.stringify(vImages).replace(/"/g, '&quot;');
            variantHtml += '<button type="button" class="pdm-variant-btn ' + (idx === 0 ? 'active' : '') + '" onclick="onSelectProductVariant(\'' + v.name + '\', ' + v.price + ', \'' + (v.actualPrice || '') + '\', \'' + (v.vendorCost || '') + '\', \'' + imgJson + '\', this)">' + v.name + ' • ₹' + v.price + '</button>';
        });
        variantHtml += '</div></div>';
        customContainer.innerHTML += variantHtml;

        let firstVarImgs = currentSelectedVariant.images || (currentSelectedVariant.image ? [currentSelectedVariant.image] : []);
        if (firstVarImgs.length > 0) {
            if (mainImgEl) mainImgEl.src = firstVarImgs[0];
            renderModalGallery(firstVarImgs);
        }
    }

    customContainer.innerHTML += '<div id="pdm-bulk-qty-wrapper"></div>';
    renderApplicableBulkPackages(product);

    if (product.customType === "name") {
        customContainer.innerHTML += '<div style="margin-top:10px;"><label style="display:block; font-size:12px; font-weight:bold; margin-bottom:5px; color:var(--blue-primary);">Customize Text / Name to Print:</label><input type="text" id="pdm-custom-input" placeholder="Enter name or text to customize" style="width:100%; padding:9px; border:1px solid var(--card-border); border-radius:4px; box-sizing:border-box; background:#fff; color:var(--text-primary);"></div>';
    } else if (product.customType === "pic") {
        customContainer.innerHTML += '<div style="margin-top:10px;"><p style="font-size:12px; color:var(--blue-primary); background:var(--blue-light); padding:8px; border-radius:4px; border:1px dashed var(--blue-primary);">📷 Photo Customization: Share your photo on WhatsApp after checkout!</p></div>';
    }

    if (activeSeasonalBlend) {
        customContainer.innerHTML += '<div class="cz-modal-gift-hint">🎁 ' + activeSeasonalBlend.badgeLabel + ' — Gift note & special care available on order.</div>';
    }

    recalculateLinkedPrice(product);

    let reviewNum = product.reviewCount || 0;
    let ratingVal = reviewNum > 0 ? (product.avgRating ? product.avgRating.toFixed(1) : "5.0") : "4.5";
    if (starsEl) starsEl.innerText = ratingVal + " ★";
    if (revCountEl) {
        revCountEl.innerText = reviewNum > 0
            ? "(" + reviewNum + (reviewNum === 1 ? " customer review" : " customer reviews") + ")"
            : "(Store Rated • Be the first to review)";
    }

    const btnAdd = document.getElementById('pdm-btn-add');
    const btnBuy = document.getElementById('pdm-btn-buy');
    let isOutOfStock = product.isActive === false;

    if (btnAdd) {
        if (isOutOfStock) {
            btnAdd.disabled = true;
            btnAdd.style.background = "#94a3b8";
            btnAdd.innerText = "Out of Stock";
        } else {
            btnAdd.disabled = false;
            btnAdd.style.background = "var(--blue-primary)";
            btnAdd.style.color = "#fff";
            btnAdd.innerHTML = '<i class="fas fa-shopping-cart"></i> Add to Cart';
            btnAdd.onclick = () => {
                let customVal = document.getElementById('pdm-custom-input') ? document.getElementById('pdm-custom-input').value.trim() : "";
                handleAddToCart(product.id, customVal, currentSelectedVariant, currentSelectedQty, currentApplicablePrice, currentApplicableVendorCost, currentSelectedSize);
                closeProductDetailsModal();
            };
        }
    }

    if (btnBuy) {
        if (isOutOfStock) {
            btnBuy.style.display = "none";
        } else {
            btnBuy.style.display = "block";
            btnBuy.onclick = () => {
                let customer = JSON.parse(localStorage.getItem('cz_customer_user'));
                let customVal = document.getElementById('pdm-custom-input') ? document.getElementById('pdm-custom-input').value.trim() : "";

                if (!customer) {
                    pendingAction = { 
                        type: 'buy_now', 
                        id: product.id, 
                        text: customVal, 
                        variant: currentSelectedVariant, 
                        qty: currentSelectedQty, 
                        price: currentApplicablePrice,
                        vendorCost: currentApplicableVendorCost,
                        size: currentSelectedSize 
                    };
                    closeProductDetailsModal();
                    openAuthModal(true);
                    return;
                }

                handleAddToCart(product.id, customVal, currentSelectedVariant, currentSelectedQty, currentApplicablePrice, currentApplicableVendorCost, currentSelectedSize);
                window.location.href = "cart.html";
            };
        }
    }

    document.querySelectorAll('button').forEach(btn => {
        if (btn.innerText && btn.innerText.includes('Write a Review')) {
            btn.onclick = () => {
                const writeBox = document.getElementById('product-write-review-box');
                if (writeBox) {
                    writeBox.style.display = writeBox.style.display === "block" ? "none" : "block";
                }
            };
        }
    });

    setTimeout(() => {
        const starContainer = document.querySelector('#product-write-review-box') || document.querySelector('.write-review-box');
        if (starContainer) {
            let fileInput = starContainer.querySelector('input[type="file"]');
            if (fileInput) {
                fileInput.onchange = function(e) {
                    if (e.target.files && e.target.files[0]) {
                        let reader = new FileReader();
                        reader.onload = function(uploadEvent) {
                            uploadedReviewBase64 = uploadEvent.target.result;
                        };
                        reader.readAsDataURL(e.target.files[0]);
                    }
                };
            }

            let stars = starContainer.querySelectorAll('.fa-star, span, i');
            stars.forEach((st, idx) => {
                st.style.cursor = "pointer";
                st.onclick = () => {
                    selectedReviewStar = (idx % 5) + 1;
                    stars.forEach((s, sIdx) => {
                        if (sIdx < selectedReviewStar) {
                            s.style.color = "#f39c12";
                            if(s.classList) { s.classList.remove('far'); s.classList.add('fas'); }
                        } else {
                            s.style.color = "#cbd5e1";
                            if(s.classList) { s.classList.remove('fas'); s.classList.add('far'); }
                        }
                    });
                };
            });

            let submitRevBtn = starContainer.querySelector('button[onclick*="submit"], button.btn-submit-review, button');
            if (submitRevBtn) {
                submitRevBtn.onclick = async () => {
                    let commentInput = starContainer.querySelector('textarea, input[type="text"]');
                    let comment = commentInput ? commentInput.value.trim() : "";

                    let customer = JSON.parse(localStorage.getItem('cz_customer_user'));
                    if (!customer) {
                        alert("Please login first to submit a review!");
                        openAuthModal(true);
                        return;
                    }

                    if (!comment) {
                        alert("Please write a short review comment.");
                        return;
                    }

                    submitRevBtn.disabled = true;
                    submitRevBtn.innerText = "Submitting...";

                    try {
                        let reviewData = {
                            productId: currentOpenProductId,
                            productName: product.name || "Product",
                            customerName: customer.name || "Customer",
                            phone: customer.phone,
                            rating: selectedReviewStar,
                            comment: comment,
                            photoUrl: uploadedReviewBase64 || "",
                            date: new Date().toLocaleDateString('en-GB'),
                            timestamp: firebase.firestore.FieldValue.serverTimestamp()
                        };

                        await db.collection("reviews").add(reviewData);
                        alert("✅ Thank you! Your review has been successfully submitted.");
                        if (commentInput) commentInput.value = "";
                        uploadedReviewBase64 = "";
                        starContainer.style.display = "none";
                        loadProductSpecificReviews(currentOpenProductId);
                        syncReviewsAndRatings();
                    } catch(err) {
                        alert("Failed to submit review. Please try again.");
                    } finally {
                        submitRevBtn.disabled = false;
                        submitRevBtn.innerText = "Submit Review";
                    }
                };
            }
        }
    }, 300);

    loadProductSpecificReviews(productId);
    modal.classList.add('show-modal');
}

function renderApplicableBulkPackages(product) {
    const wrapper = document.getElementById('pdm-bulk-qty-wrapper');
    if (!wrapper) return;

    if (!product.hasQtyPricing || !Array.isArray(product.qtyTiers) || product.qtyTiers.length === 0) {
        wrapper.innerHTML = "";
        return;
    }

    let currentVarName = currentSelectedVariant ? currentSelectedVariant.name : "all";
    let matchedTiers = product.qtyTiers.filter(t => t.targetVariant === "all" || t.targetVariant === currentVarName);

    if (matchedTiers.length === 0) {
        wrapper.innerHTML = "";
        currentSelectedQty = 1;
        return;
    }

    let sorted = [...matchedTiers].sort((a, b) => a.minQty - b.minQty);
    let html = '<div class="pdm-qty-tier-wrapper" style="margin-bottom:12px;"><div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span style="font-size:12px; font-weight:bold; color:var(--blue-primary);"><i class="fas fa-boxes"></i> Package Quantity:</span><span style="font-size:11px; color:#16a34a; font-weight:700;">Bulk Discount Available</span></div><div style="display:flex; gap:6px; flex-wrap:wrap;"><button type="button" class="pdm-qty-pill-btn ' + (currentSelectedQty === 1 ? 'active' : '') + '" onclick="onSelectBulkQty(1, this)">1 PC (Standard)</button>';
    sorted.forEach(t => {
        html += '<button type="button" class="pdm-qty-pill-btn ' + (currentSelectedQty === t.minQty ? 'active' : '') + '" onclick="onSelectBulkQty(' + t.minQty + ', this)">' + t.minQty + ' PCS Package</button>';
    });
    html += '</div></div>';
    wrapper.innerHTML = html;
}

function renderModalGallery(imgs) {
    const thumbsContainer = document.getElementById('pdm-thumbs');
    const fallbackImg = "assets/images/logo.png";
    if (!thumbsContainer) return;
    thumbsContainer.innerHTML = "";
    if (imgs && imgs.length > 1) {
        imgs.forEach(img => {
            thumbsContainer.innerHTML += '<img src="' + img + '" decoding="async" onerror="this.src=\'' + fallbackImg + '\'" style="width:55px; height:55px; aspect-ratio:1/1; object-fit:contain; background:#fff; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer;" onclick="document.getElementById(\'pdm-main-img\').src=\'' + img + '\'">';
        });
    }
}

function onSelectProductSize(sizeName, extraPrice, btnEl) {
    currentSelectedSize = { name: sizeName, extraPrice: parseInt(extraPrice) || 0 };
    btnEl.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');

    let product = liveProducts.find(p => p.id === currentOpenProductId);
    if (product) recalculateLinkedPrice(product);
}

function onSelectProductVariant(varName, price, actualPrice, varVendorCost, imagesJsonStr, btnEl) {
    let parsedImgs = [];
    try { parsedImgs = JSON.parse(imagesJsonStr); } catch(e) {}

    currentSelectedVariant = {
        name: varName,
        price: parseInt(price),
        actualPrice: actualPrice ? parseInt(actualPrice) : null,
        vendorCost: varVendorCost !== "" && varVendorCost !== "null" ? parseInt(varVendorCost) : null,
        images: parsedImgs
    };
    btnEl.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');

    if (currentSelectedVariant.images.length > 0) {
        document.getElementById('pdm-main-img').src = currentSelectedVariant.images[0];
        renderModalGallery(currentSelectedVariant.images);
    }

    let product = liveProducts.find(p => p.id === currentOpenProductId);
    if (product) {
        renderApplicableBulkPackages(product);
        recalculateLinkedPrice(product);
    }
}

function onSelectBulkQty(qty, btnEl) {
    currentSelectedQty = parseInt(qty);
    btnEl.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');

    let product = liveProducts.find(p => p.id === currentOpenProductId);
    if (product) recalculateLinkedPrice(product);
}

function closeProductDetailsModal() {
    const modal = document.getElementById('product-details-modal');
    if (modal) modal.classList.remove('show-modal');
    const writeBox = document.getElementById('product-write-review-box');
    if (writeBox) writeBox.style.display = "none";
}

function closeImageZoomModal() {
    const zoomModal = document.getElementById('image-zoom-modal');
    if (zoomModal) zoomModal.classList.remove('show-modal');
}

async function loadProductSpecificReviews(productId) {
    const container = document.getElementById('pdm-reviews-container');
    if (!container) return;
    container.innerHTML = "<p style='text-align:center; color:#595959; font-size:12px;'>Loading reviews...</p>";

    try {
        const snapshot = await db.collection("reviews").where("productId", "==", productId).get();
        if (snapshot.empty) {
            container.innerHTML = "<p style='text-align:center; color:#595959; font-size:12px;'>No reviews yet for this product.</p>";
            return;
        }

        let reviews = [];
        snapshot.forEach(doc => {
            let r = doc.data();
            r.id = doc.id;
            reviews.push(r);
        });

        reviews.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));

        let reviewsHtml = "";
        reviews.forEach(r => {
            let stars = "★".repeat(r.rating || 5) + "☆".repeat(5 - (r.rating || 5));
            let photoHtml = r.photoUrl ? '<img src="' + r.photoUrl + '" decoding="async" class="review-photo" onclick="directImageZoom(\'' + r.photoUrl + '\')" alt="Customer Real Pic">' : "";

            reviewsHtml += '<div class="review-card-item"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;"><strong style="color:var(--blue-primary); font-size:13px;">' + (r.customerName || 'Customer') + '</strong><span style="color:#f39c12; font-size:12px;">' + stars + '</span></div><p style="margin:0; font-size:12px; color:var(--text-primary);">' + (r.comment || '') + '</p>' + photoHtml + '<div style="font-size:10px; color:#595959; margin-top:5px;">' + (r.date || 'Recent') + '</div></div>';
        });

        container.innerHTML = reviewsHtml;

    } catch (e) {
        container.innerHTML = "<p style='color:#595959; font-size:12px;'>Store quality rating: 4.5 ★</p>";
    }
}

function checkUrlProductParam() {
    const urlParams = new URLSearchParams(window.location.search);
    const prodId = urlParams.get('product');
    if (prodId) {
        setTimeout(() => { openProductDetailsModal(prodId); }, 500);
    }
}

function handleAddToCart(productId, customText = "", selectedVariant = null, selectedQty = 1, packagePrice = null, packageVendorCost = null, selectedSize = null) {
    let customer = JSON.parse(localStorage.getItem('cz_customer_user'));

    let product = liveProducts.find(p => p.id === productId);
    if (!product) return;

    if (product.isActive === false) {
        alert("Sorry, this item is currently Out of Stock.");
        return;
    }

    if (!customer) {
        pendingAction = { 
            type: 'cart', 
            id: productId, 
            text: customText, 
            variant: selectedVariant, 
            qty: selectedQty, 
            price: packagePrice,
            vendorCost: packageVendorCost,
            size: selectedSize 
        };
        openAuthModal(true);
        return;
    }

    let finalPackagePrice = packagePrice !== null ? packagePrice : (parseInt(product.discountPrice) || parseInt(product.price) || 0);
    let finalVendorCost = packageVendorCost !== null ? packageVendorCost : (parseInt(product.vendorCost) || 0);

    let finalImg = 'assets/images/logo.png';
    if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
        finalImg = selectedVariant.images[0];
    } else if (selectedVariant && selectedVariant.image) {
        finalImg = selectedVariant.image;
    } else if (product.images && product.images.length > 0) {
        finalImg = product.images[0];
    }

    let specParts = [];
    if (selectedSize && selectedSize.name) specParts.push("Size: " + selectedSize.name);
    if (selectedVariant && selectedVariant.name) specParts.push("Color: " + selectedVariant.name);
    let fullVariantName = specParts.join(' | ');

    let cart = JSON.parse(localStorage.getItem('cz_cart')) || [];
    cart.push({
        id: product.id,
        name: product.name,
        price: finalPackagePrice,
        vendorCost: finalVendorCost,
        vendorName: product.vendorName || "In-House",
        variantName: fullVariantName,
        image: finalImg,
        customType: product.customType,
        userText: customText,
        quantity: selectedQty
    });

    localStorage.setItem('cz_cart', JSON.stringify(cart));
    updateCartCount();
    alert("✅ " + product.name + " (" + selectedQty + " PCS - ₹" + finalPackagePrice + ") added to cart!");
}

async function toggleWishlistCloud(productId) {
    let customer = JSON.parse(localStorage.getItem('cz_customer_user'));
    if (!customer) {
        pendingAction = { type: 'wishlist', id: productId };
        openAuthModal(true);
        return;
    }

    let product = liveProducts.find(p => p.id === productId);
    if (!product) return;

    let wishlist = customer.wishlist || [];
    let index = wishlist.findIndex(w => w.id === productId);

    if (index > -1) {
        wishlist.splice(index, 1);
        alert("Removed from Wishlist.");
    } else {
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.discountPrice || product.price,
            image: product.images ? product.images[0] : 'assets/images/logo.png',
            customType: product.customType
        });
        alert("❤️ Added to Wishlist!");
    }

    customer.wishlist = wishlist;
    localStorage.setItem('cz_customer_user', JSON.stringify(customer));

    try {
        await db.collection("customers").doc(customer.phone).update({ wishlist: wishlist });
    } catch(e) {}

    renderHomeProducts(liveProducts);
}

function switchAuthForm(mode) {
    currentAuthMode = mode;
    const addressField = document.getElementById('signup-address-field');
    const tabLogin = document.getElementById('tab-btn-login');
    const tabSignup = document.getElementById('tab-btn-signup');
    const err = document.getElementById('auth-error-msg');

    if (err) err.style.display = "none";

    if (mode === 'signup') {
        if (addressField) addressField.style.display = "block";
        if (tabSignup) tabSignup.classList.add('active');
        if (tabLogin) tabLogin.classList.remove('active');
    } else {
        if (addressField) addressField.style.display = "none";
        if (tabLogin) tabLogin.classList.add('active');
        if (tabSignup) tabSignup.classList.remove('active');
    }
}

function openAuthModal(isGate = false) {
    switchAuthForm('login');
    const modal = document.getElementById('auth-modal');
    const gateMsg = document.getElementById('auth-gate-alert');
    if (gateMsg) {
        gateMsg.style.display = isGate ? 'block' : 'none';
    }
    if (modal) modal.classList.add('show-modal');
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('show-modal');
}

async function handleCustomerAuthSubmit() {
    const phoneInput = document.getElementById('auth-user-phone');
    const nameInput = document.getElementById('auth-user-name');
    const addressInput = document.getElementById('auth-user-address');
    const err = document.getElementById('auth-error-msg');
    const btn = document.getElementById('btn-submit-auth');

    const phone = phoneInput ? phoneInput.value.replace(/[^0-9]/g, '') : "";
    const name = nameInput ? nameInput.value.trim() : "";
    const address = addressInput ? addressInput.value.trim() : "";

    if (phone.length !== 10) {
        if(err) { err.style.display = "block"; err.innerText = "Please enter a valid 10-digit WhatsApp phone number."; }
        return;
    }

    if (!name) {
        if(err) { err.style.display = "block"; err.innerText = "Please enter your Full Name."; }
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerText = "Verifying...";
    }

    try {
        const customerRef = db.collection("customers").doc(phone);
        const docSnap = await customerRef.get();

        if (currentAuthMode === 'login') {
            if (!docSnap.exists) {
                if(err) { 
                    err.style.display = "block"; 
                    err.innerText = "Account not found for this number. Please click 'Sign Up' to register."; 
                }
                if(btn) { btn.disabled = false; btn.innerText = "Login / Proceed"; }
                return;
            }

            const customerData = docSnap.data();
            customerRef.set({ lastLogin: new Date().toISOString() }, { merge: true }).catch(() => {});

            localStorage.setItem('cz_customer_user', JSON.stringify(customerData));
            closeAuthModal();
            updateNavUserSlot();
            alert("🎉 Welcome back, " + (customerData.name || name) + "!");

        } else {
            if (docSnap.exists) {
                if(err) { 
                    err.style.display = "block"; 
                    err.innerText = "This phone number is already registered! Please switch to 'Login'."; 
                }
                if(btn) { btn.disabled = false; btn.innerText = "Create Account"; }
                return;
            }

            if (!address) {
                if(err) { 
                    err.style.display = "block"; 
                    err.innerText = "Complete delivery address is required for registration."; 
                }
                if(btn) { btn.disabled = false; btn.innerText = "Create Account"; }
                return;
            }

            const autoCustomerId = "CZ-CUST-" + Math.floor(10000 + Math.random() * 90000);

            const newCustomerData = {
                customerId: autoCustomerId,
                name: name,
                phone: phone,
                savedAddress: address,
                isActive: true,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            };

            await customerRef.set(newCustomerData);

            localStorage.setItem('cz_customer_user', JSON.stringify(newCustomerData));
            closeAuthModal();
            updateNavUserSlot();
            alert("🎉 Account created successfully! Customer ID: " + autoCustomerId);
        }

        if (pendingAction) {
            if (pendingAction.type === 'cart') {
                handleAddToCart(pendingAction.id, pendingAction.text || "", pendingAction.variant || null, pendingAction.qty || 1, pendingAction.price || null, pendingAction.vendorCost || null, pendingAction.size || null);
            } else if (pendingAction.type === 'buy_now') {
                handleAddToCart(pendingAction.id, pendingAction.text || "", pendingAction.variant || null, pendingAction.qty || 1, pendingAction.price || null, pendingAction.vendorCost || null, pendingAction.size || null);
                window.location.href = "cart.html";
            } else if (pendingAction.type === 'wishlist') {
                toggleWishlistCloud(pendingAction.id);
            }
            pendingAction = null;
        }

    } catch (e) {
        console.error("Auth Error:", e);
        if(err) { err.style.display = "block"; err.innerText = "Server connection error. Please try again."; }
    } finally {
        if(btn) {
            btn.disabled = false;
            btn.innerText = currentAuthMode === 'login' ? "Login / Proceed" : "Create Account";
        }
    }
}

function updateNavUserSlot() {
    const desktopSlot = document.getElementById('nav-user-slot-desktop');
    const mobileSlot = document.getElementById('nav-user-slot-mobile');
    let customer = JSON.parse(localStorage.getItem('cz_customer_user'));

    let html = "";
    if (customer) {
        html = '<a href="profile.html"><i class="fas fa-user-circle"></i> ' + customer.name.split(" ")[0] + '</a>';
    } else {
        html = '<a href="javascript:void(0)" onclick="openAuthModal()"><i class="fas fa-user"></i> Login</a>';
    }

    if (desktopSlot) desktopSlot.innerHTML = html;
    if (mobileSlot) mobileSlot.innerHTML = html;
}

function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem('cz_cart')) || [];
    let countEls = document.querySelectorAll('.cart-count');
    countEls.forEach(el => el.innerText = cart.length);
}

function displayPopup(data) {
    if (!data || !data.enabled) return;
    const popup = document.getElementById('promo-popup');
    if (!popup) return;

    const titleEl = document.getElementById('promo-title-text');
    const descEl = document.getElementById('promo-desc-text');
    const imgEl = document.getElementById('promo-img-display');

    if (titleEl) titleEl.innerText = data.title || "Special Offer!";
    if (descEl) descEl.innerText = data.description || "";

    if (imgEl && data.imageUrl && data.imageUrl.trim() !== "") {
        imgEl.src = data.imageUrl;
        imgEl.decoding = "async";
        imgEl.style.display = "block";
    }

    const closeBtn = popup.querySelector('.close-popup-btn') || popup.querySelector('.fa-times');
    if (closeBtn) {
        closeBtn.onclick = closePopup;
    }

    const exploreBtn = popup.querySelector('#promo-explore-btn') || popup.querySelector('.btn-promo-action');
    if (exploreBtn) {
        exploreBtn.onclick = () => {
            closePopup();
            const pList = document.getElementById('product-list');
            if (pList) pList.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
    }

    setTimeout(() => { popup.classList.add('show-popup'); }, 1000);
}

function checkPromoPopup() {
    try {
        db.collection("settings").doc("promo").get().then(doc => {
            if (doc.exists) displayPopup(doc.data());
        });
    } catch (e) {}
}

function closePopup() {
    const popup = document.getElementById('promo-popup');
    if (popup) popup.classList.remove('show-modal');
    if (popup) popup.classList.remove('show-popup');
}

function initCustomZoneHome() {
    if (document.getElementById('nav-user-slot-desktop') || document.getElementById('nav-user-slot-mobile')) {
        updateNavUserSlot();
    }
    if (document.querySelectorAll('.cart-count').length > 0) {
        updateCartCount();
    }
    if (document.getElementById('product-list')) {
        fetchLiveProducts();
    }

    setTimeout(() => {
        checkSiteMaintenanceMode();
        checkPromoPopup();
        checkAndRenderTicker();
        checkAndRenderSeasonalTheme();
        checkAndRenderFlashSaleBanner();
    }, 0);
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initCustomZoneHome, { once: true });
} else {
    initCustomZoneHome();
}