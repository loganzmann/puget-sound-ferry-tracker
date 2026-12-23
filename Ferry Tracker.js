// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: ship;
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: sf:ferry.fill;

// ============================================================
// WSF FERRY TRACKER
// Version 7.23
// TRUE SAILING DELAY DETECTION
// LIVE VESSEL + TERMINAL SCHEDULE MATCHING
// GREEN / YELLOW / RED DELAY INDICATORS
// ============================================================

const RESET_API_KEY = false;
const RESET_CARTO_API_KEY = false;

const API_KEY_NAME = "WSDOT_API_KEY";
const CARTO_API_KEY_NAME = "CARTO_BASEMAP_API_KEY";
const CARTO_KEY_URL = "https://carto.com/basemaps/apikey";

const CACHE_NAME = "wsdot_ferry_cache.json";
const MAP_CACHE_FOLDER = "wsdot_map_tiles_carto_v61";

const API_TIMEOUT = 20;
const REFRESH_MINUTES = 3;

const TILE_ZOOM = 10;
const TILE_CACHE_DAYS = 7;

// ============================================================
// MAP APPEARANCE — CHANGE THIS ONE SETTING
// ============================================================

// Options:
// "voyager_nolabels"  = Standard map (current appearance)
// "dark_nolabels"     = Dark map
// "positron_nolabels" = Light, minimalist map

const CARTO_MAP_STYLE = "dark_nolabels";

const MAX_ROUTE_DISTANCE_KM = 8.5;
const MAX_POSITION_AGE_MINUTES = 20;
const MAX_FUTURE_CLOCK_SKEW_MINUTES = 5;

const TERMINAL_STOP_RADIUS_KM = 1.25;

const DELAY_CHECK_WINDOW_MINUTES = 90;
const DEPARTURE_MATCH_TOLERANCE_MS = 2 * 60 * 1000;

// ============================================================
// VESSEL DISPLAY SCALE
// ============================================================

const FERRY_VISUAL_SCALE = 0.68;

const FERRY_ARROW_LENGTH = 5.0;
const FERRY_ARROW_HALF_HEIGHT = 2.0;

const FERRY_FLAG_WIDTH = 15;
const FERRY_FLAG_HEIGHT = 7;

// ============================================================
// COLORS
// ============================================================

const C = {
    background: "#142B24",
    water: "#244F4B",
    forest: "#294D3B",
    forestDark: "#1C382C",
    forestMid: "#315941",
    dockedGreen: "#245C35",
    black: "#101713",
    white: "#F3F0DF",
    muted: "#C5D1BE",
    subdued: "#9EAF9E",
    route: "#718797",
    boatWindow: "#8BC6BA",
    dockWood: "#B58B58",
    dockLight: "#D4AD75",
    red: "#D94B43",

    hull: "#174B3B",
    hullDark: "#10372D",
    hullLight: "#34735A",
    deckShadow: "#B8C7B8",
    deckWhite: "#F3F0DF",
    deckHighlight: "#FFFFFF",
    window: "#426D70",
    windowLight: "#9AC9C0",
    stack: "#263B34",
    stackTop: "#182720",
    railing: "#D9DDCD",
    wake: "#C1D8D0",

    arrow: "#D4C24E"
};

// ============================================================
// WIDGET DIMENSIONS
// ============================================================

const OUTER_PADDING = 6;

const MAP_IMAGE_WIDTH = 188;
const MAP_IMAGE_HEIGHT = 146;

const PANEL_WIDTH = 132;
const PANEL_HEIGHT = 146;

const WIDGET_WIDTH = 338;
const WIDGET_HEIGHT = 158;

const W = 300;
const H = 233;

// ============================================================
// STATUS FONT
// ============================================================

const STATUS_FONT_SIZE = 5.2;

// ============================================================
// MAP AREA
// ============================================================

const MAP = {
    left: 0,
    top: 0,
    width: 300,
    height: 233,
    minLat: 47.55,
    maxLat: 47.82,
    minLon: -122.72,
    maxLon: -122.25
};

// ============================================================
// TERMINALS
// ============================================================

const TERMINALS = {
    3: {
        name: "Bainbridge",
        short: "BI",
        lat: 47.6225,
        lon: -122.5096
    },
    4: {
        name: "Bremerton",
        short: "BRE",
        lat: 47.5618,
        lon: -122.6242
    },
    7: {
        name: "Seattle",
        short: "SEA",
        lat: 47.6026,
        lon: -122.3393
    },
    8: {
        name: "Edmonds",
        short: "EDM",
        lat: 47.8132,
        lon: -122.3854
    },
    12: {
        name: "Kingston",
        short: "KIN",
        lat: 47.7946,
        lon: -122.4943
    }
};

// ============================================================
// NEARBY TERMINAL DETECTION
// Only recognizes terminals within 2 miles of the phone.
// ============================================================

async function getNearbyTerminal() {
    try {
        const userLocation = await Location.current();

const terminalsToCheck = [
    { id: 3, name: "Bainbridge", lat: 47.6225, lon: -122.5096 },
    { id: 4, name: "Bremerton", lat: 47.5618, lon: -122.6242 },
    { id: 7, name: "Seattle", lat: 47.6026, lon: -122.3393 },
    { id: 8, name: "Edmonds", lat: 47.8132, lon: -122.3854 },
    { id: 12, name: "Kingston", lat: 47.7946, lon: -122.4943 }
];

        function distanceMiles(lat1, lon1, lat2, lon2) {
            const rad = value => value * Math.PI / 180;

            const dLat = rad(lat2 - lat1);
            const dLon = rad(lon2 - lon1);

            const a =
                Math.sin(dLat / 2) ** 2 +
                Math.cos(rad(lat1)) *
                Math.cos(rad(lat2)) *
                Math.sin(dLon / 2) ** 2;

            return 3958.8 * 2 *
                Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        }

        const nearby = terminalsToCheck
            .map(terminal => ({
                ...terminal,
                distance: distanceMiles(
                    userLocation.latitude,
                    userLocation.longitude,
                    terminal.lat,
                    terminal.lon
                )
            }))
            .filter(terminal => terminal.distance <= 2)
            .sort((a, b) => a.distance - b.distance);

        return nearby.length ? nearby[0] : null;

    } catch (error) {
        console.log("Location detection failed: " + error);
        return null;
    }
}

// ============================================================
// FERRY ARRIVAL NOTIFICATIONS
// ============================================================

// ============================================================
// FERRY ARRIVAL NOTIFICATIONS
// ============================================================

async function checkFerryArrivals(data, nearbyTerminal) {
    if (!nearbyTerminal) return;

    if (
        !data ||
        data.status !== "LIVE" ||
        data.vesselsFresh !== true ||
        !Array.isArray(data.vessels)
    ) {
        console.log("Arrival check skipped: data unavailable.");
        return;
    }

    const storageKey = "FERRY_ARRIVAL_HISTORY";

    let history = {};
    let firstRun = !Keychain.contains(storageKey);

    if (!firstRun) {
        try {
            history = JSON.parse(Keychain.get(storageKey));
        } catch (error) {
            console.log("Arrival history reset.");
            firstRun = true;
            history = {};
        }
    }

    const current = {};

    for (const vessel of data.vessels) {

    console.log(JSON.stringify({
    vessel: vessel.VesselName,
    atDock: vessel.AtDock,
    arriving: vessel.ArrivingTerminalID,
    departing: vessel.DepartingTerminalID
}));

    if (isExplicitlyFalse(vessel.InService)) continue;

        const vesselName = vessel.VesselName || "Unknown ferry";
        const vesselId = vesselIdentifier(vessel) || vesselName;

        const arrivingId = Number(
            vessel.ArrivingTerminalID ??
            vessel.ArrivingTerminalId
        );

        const departingId = Number(
            vessel.DepartingTerminalID ??
            vessel.DepartingTerminalId
        );

        const atDock = isTrue(vessel.AtDock);

        const key = String(vesselId);

        current[key] = {
            atDock,
            arrivingId,
            departingId,
            vesselName
        };

        const wasDocked = history[key]?.atDock === true;

        const newlyArrived =
            atDock &&
            !wasDocked &&
            arrivingId === Number(nearbyTerminal.id);

        if (!firstRun && newlyArrived) {
            const notification = new Notification();

            notification.title = "Ferry arrival";
            notification.body =
                vesselName + " has arrived at " +
                nearbyTerminal.name + ".";

            await notification.schedule();
        }
    }

    Keychain.set(storageKey, JSON.stringify(current));

    console.log(
        "Arrival check complete: " + nearbyTerminal.name
    );
}

// ============================================================
// ROUTES
// ============================================================


const ROUTES = [
    {
        name: "Bainbridge Island",
        short: "BI",
        ids: [3, 7],
        path: [
            [47.622513, -122.509411],
            [47.620988, -122.499819],
            [47.619145, -122.496315],
            [47.615960, -122.494226],
            [47.608540, -122.490733],
            [47.606426, -122.487920],
            [47.605154, -122.482545],
            [47.605325, -122.464840],
            [47.607450, -122.431554],
            [47.608287, -122.400720],
            [47.607136, -122.377684],
            [47.602903, -122.339756]
        ]
    },
    {
        name: "Bremerton",
        short: "BRE",
        ids: [4, 7],
        path: [
            [47.561754, -122.624915],
            [47.558194, -122.614436],
            [47.576301, -122.589133],
            [47.588724, -122.565960],
            [47.593636, -122.550829],
            [47.586136, -122.541511],
            [47.572002, -122.533835],
            [47.565048, -122.514756],
            [47.572491, -122.482123],
            [47.600210, -122.407870],
            [47.603177, -122.378748],
            [47.602028, -122.339856]
        ]
    },
    {
        name: "Kingston",
        short: "KIN",
        ids: [12, 8],
        path: [
            [47.794992, -122.494550],
            [47.793240, -122.490146],
            [47.792277, -122.484509],
            [47.792319, -122.479983],
            [47.794426, -122.470995],
            [47.800515, -122.452296],
            [47.807950, -122.433675],
            [47.813600, -122.416918],
            [47.815896, -122.406476],
            [47.816207, -122.398166],
            [47.815296, -122.391517],
            [47.813368, -122.385479]
        ]
    }
];


// ============================================================
// FILE SYSTEM
// ============================================================

const fm = FileManager.local();
const root = fm.documentsDirectory();

const cachePath = fm.joinPath(root, CACHE_NAME);
const mapCachePath = fm.joinPath(root, MAP_CACHE_FOLDER);

if (!fm.fileExists(mapCachePath)) {
    fm.createDirectory(mapCachePath);
}

// ============================================================
// SCRIPTABLE URL ACTIONS
// ============================================================

function runningScriptURL(parameters = {}) {
    let url = URLScheme.forRunningScript();
    const query = [];

    for (const key in parameters) {
        query.push(
            encodeURIComponent(key) +
            "=" +
            encodeURIComponent(String(parameters[key]))
        );
    }

    if (query.length > 0) {
        url +=
            (url.includes("?") ? "&" : "?") +
            query.join("&");
    }

    return url;
}

// ============================================================
// MAP PROJECTION
// ============================================================

function mercatorY(lat) {
    const radians = lat * Math.PI / 180;

    return (
        1 -
        Math.log(
            Math.tan(radians) +
            1 / Math.cos(radians)
        ) / Math.PI
    ) / 2;
}

function worldPixelX(lon, zoom) {
    return (
        (lon + 180) / 360
    ) * 256 * Math.pow(2, zoom);
}

function worldPixelY(lat, zoom) {
    return (
        mercatorY(lat) *
        256 * Math.pow(2, zoom)
    );
}

function getMapProjection() {
    const leftWorld = worldPixelX(MAP.minLon, TILE_ZOOM);
    const rightWorld = worldPixelX(MAP.maxLon, TILE_ZOOM);
    const topWorld = worldPixelY(MAP.maxLat, TILE_ZOOM);
    const bottomWorld = worldPixelY(MAP.minLat, TILE_ZOOM);

    const worldWidth = rightWorld - leftWorld;
    const worldHeight = bottomWorld - topWorld;

    const scale = Math.min(
        MAP.width / worldWidth,
        MAP.height / worldHeight
    );

    return {
        leftWorld,
        rightWorld,
        topWorld,
        bottomWorld,
        scale,
        offsetX:
            (MAP.width - worldWidth * scale) / 2,
        offsetY:
            (MAP.height - worldHeight * scale) / 2
    };
}

const PROJECTION = getMapProjection();

// ============================================================
// API KEY MANAGEMENT
// ============================================================

async function getApiKey() {
    if (Keychain.contains(API_KEY_NAME)) {
        const saved = Keychain.get(API_KEY_NAME);
        if (saved && saved.trim()) return saved.trim();
    }

    if (config.runsInWidget) {
        throw new Error(
            "Open Scriptable once to enter your WSDOT API key."
        );
    }

    while (true) {
        const alert = new Alert();

        alert.title = "WSDOT API Setup";
        alert.message =
            "Enter your free WSDOT API access code.\n\n" +
            "Your key is saved privately in iOS Keychain.";

        alert.addTextField("WSDOT API Access Code", "");
        alert.addAction("Save Key");
        alert.addAction("Get Free Key");

        const result = await alert.presentAlert();

        if (result === 1) {
            Safari.open("https://wsdot.wa.gov/traffic/api/");
            continue;
        }

        const value = alert.textFieldValue(0).trim();

        if (!value) {
            const warning = new Alert();
            warning.title = "Missing API Key";
            warning.message = "Please enter your WSDOT access code.";
            warning.addAction("OK");
            await warning.presentAlert();
            continue;
        }

        Keychain.set(API_KEY_NAME, value);
        return value;
    }
}

async function getCartoApiKey() {
    if (Keychain.contains(CARTO_API_KEY_NAME)) {
        const saved = Keychain.get(CARTO_API_KEY_NAME);
        if (saved && saved.trim()) return saved.trim();
    }

    if (config.runsInWidget) {
        throw new Error(
            "Open Scriptable once to complete CARTO map setup."
        );
    }

    while (true) {
        const alert = new Alert();

        alert.title = "Map Setup — CARTO";
        alert.message =
            "Your WSDOT key is separate and unchanged.\n\n" +
            "Enter your free CARTO map key.";

        alert.addTextField("Paste CARTO API Key", "");
        alert.addAction("Save Map Key");
        alert.addAction("Get Free Map Key");
        alert.addCancelAction("Not Now");

        const result = await alert.presentAlert();

        if (result === 0) {
            const value = alert.textFieldValue(0).trim();

            if (!value) {
                const warning = new Alert();
                warning.title = "Missing Map Key";
                warning.message = "Paste your CARTO API key before saving.";
                warning.addAction("OK");
                await warning.presentAlert();
                continue;
            }

            Keychain.set(CARTO_API_KEY_NAME, value);
            return value;
        }

        if (result === 1) {
            Safari.open(CARTO_KEY_URL);
            continue;
        }

        throw new Error("CARTO map setup was postponed.");
    }
}

async function resetApiKey() {
    if (!RESET_API_KEY) return;

    if (Keychain.contains(API_KEY_NAME)) {
        Keychain.remove(API_KEY_NAME);
    }

    if (config.runsInWidget) {
        throw new Error(
            "Run this script in Scriptable to enter a replacement WSDOT key."
        );
    }

    return await getApiKey();
}

async function resetCartoApiKey() {
    if (!RESET_CARTO_API_KEY) return;

    if (Keychain.contains(CARTO_API_KEY_NAME)) {
        Keychain.remove(CARTO_API_KEY_NAME);
    }

    if (config.runsInWidget) {
        throw new Error(
            "Run this script in Scriptable to enter a replacement CARTO key."
        );
    }

    return await getCartoApiKey();
}

// ============================================================
// DATA CACHE
// ============================================================

function readCache() {
    try {
        if (!fm.fileExists(cachePath)) return null;

        const data = JSON.parse(fm.readString(cachePath));

        if (
            !Array.isArray(data.vessels) ||
            !Array.isArray(data.terminals)
        ) {
            return null;
        }

        return data;

    } catch (e) {
        console.log("Cache error: " + e);
        return null;
    }
}

function saveCache(
    vessels,
    terminals,
    vesselTimestamp,
    terminalTimestamp
) {
    const now = Date.now();

    fm.writeString(
        cachePath,
        JSON.stringify({
            timestamp: now,
            vessels,
            terminals,
            vesselTimestamp:
                vesselTimestamp || now,
            terminalTimestamp:
                terminalTimestamp || now
        })
    );
}

// ============================================================
// WSDOT REQUESTS
// ============================================================

async function apiRequest(endpoint, key, endpointName) {
    const request = new Request(
        endpoint + "?apiaccesscode=" + encodeURIComponent(key)
    );

    request.method = "GET";
    request.timeoutInterval = API_TIMEOUT;
    request.headers = { Accept: "application/json" };

    let responseText;

    try {
        responseText = await request.loadString();

    } catch (error) {
        throw new Error(
            endpointName +
            " request failed: " +
            String(error)
        );
    }

    const response = request.response;
    const statusCode = response
        ? Number(response.statusCode)
        : null;

    if (
        statusCode !== null &&
        Number.isFinite(statusCode) &&
        (statusCode < 200 || statusCode >= 300)
    ) {
        const body = String(responseText || "")
            .replace(/\s+/g, " ")
            .slice(0, 180);

        throw new Error(
            endpointName +
            " returned HTTP " +
            statusCode +
            (body ? " — " + body : "")
        );
    }

    let data;

    try {
        data = JSON.parse(responseText);

    } catch (error) {
        throw new Error(
            endpointName +
            " returned invalid JSON" +
            (statusCode ? " (HTTP " + statusCode + ")" : "") +
            ": " +
            String(error)
        );
    }

    if (!Array.isArray(data)) {
        throw new Error(
            endpointName +
            " returned an unexpected response format" +
            (statusCode ? " (HTTP " + statusCode + ")" : "")
        );
    }

    return data;
}

// ============================================================
// INDEPENDENT ENDPOINT REFRESH
// ============================================================

async function loadData(key) {
    const cached = readCache();

    const vesselEndpoint =
        "https://www.wsdot.wa.gov/ferries/api/vessels/rest/vessellocations";

    const terminalEndpoint =
        "https://www.wsdot.wa.gov/ferries/api/terminals/rest/terminalsailingspace";

    const now = Date.now();

    let vessels = cached ? cached.vessels : null;
    let terminals = cached ? cached.terminals : null;

    let vesselTimestamp = cached
        ? (
            cached.vesselTimestamp ||
            cached.timestamp ||
            0
        )
        : 0;

    let terminalTimestamp = cached
        ? (
            cached.terminalTimestamp ||
            cached.timestamp ||
            0
        )
        : 0;

    let vesselsFresh = false;
    let terminalsFresh = false;

    let vesselError = null;
    let terminalError = null;

    try {
        vessels = await apiRequest(
            vesselEndpoint,
            key,
            "VESSEL LOCATIONS"
        );

        vesselTimestamp = now;
        vesselsFresh = true;

        console.log(
            "WSDOT VESSELS: LIVE — " +
            vessels.length +
            " records"
        );

    } catch (error) {
        vesselError = error;

        console.log(
            "WSDOT VESSEL ENDPOINT FAILED: " +
            String(error)
        );
    }

    try {
        terminals = await apiRequest(
            terminalEndpoint,
            key,
            "TERMINAL SAILING SPACE"
        );

        terminalTimestamp = now;
        terminalsFresh = true;

        console.log(
            "WSDOT TERMINALS: LIVE — " +
            terminals.length +
            " records"
        );

    } catch (error) {
        terminalError = error;

        console.log(
            "WSDOT TERMINAL ENDPOINT FAILED: " +
            String(error)
        );
    }

    if (!Array.isArray(vessels)) {
        throw new Error(
            "Unable to retrieve vessel locations.\n\n" +
            String(vesselError || "No vessel cache is available.")
        );
    }

    if (!Array.isArray(terminals)) {
        throw new Error(
            "Unable to retrieve terminal sailing information.\n\n" +
            String(terminalError || "No terminal cache is available.")
        );
    }

    let status;

    if (vesselsFresh && terminalsFresh) {
        status = "LIVE";

    } else if (vesselsFresh || terminalsFresh) {
        status = "PARTIAL";

    } else {
        status = "CACHED";
    }

    saveCache(
        vessels,
        terminals,
        vesselTimestamp,
        terminalTimestamp
    );

    const timestamps = [
        vesselTimestamp,
        terminalTimestamp
    ].filter(value =>
        Number.isFinite(value) && value > 0
    );

    const displayTimestamp = timestamps.length
        ? Math.min(...timestamps)
        : Date.now();

    console.log(
        "WSDOT OVERALL STATUS: " + status
    );

    if (vesselError) {
        console.log("VESSEL DATA SOURCE: CACHED");
    }

    if (terminalError) {
        console.log("TERMINAL DATA SOURCE: CACHED");
    }

    console.log(
        "WSDOT DATA SUMMARY: " +
        vessels.length +
        " vessels, " +
        terminals.length +
        " terminals"
    );

    return {
        vessels,
        terminals,
        status,
        offline: status !== "LIVE",
        timestamp: displayTimestamp,
        vesselTimestamp,
        terminalTimestamp,
        vesselsFresh,
        terminalsFresh,
        vesselError: vesselError
            ? String(vesselError)
            : null,
        terminalError: terminalError
            ? String(terminalError)
            : null
    };
}

// ============================================================
// GENERAL HELPERS
// ============================================================

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function isTrue(value) {
    if (value === true || value === 1) return true;

    if (value === null || value === undefined) return false;

    const normalized = String(value).trim().toLowerCase();

    return [
        "1",
        "true",
        "yes",
        "y",
        "inservice",
        "in service"
    ].includes(normalized);
}

function isExplicitlyFalse(value) {
    if (value === false || value === 0) return true;

    if (value === null || value === undefined || value === "") {
        return false;
    }

    const normalized = String(value).trim().toLowerCase();

    return [
        "0",
        "false",
        "no",
        "n",
        "outofservice",
        "out of service"
    ].includes(normalized);
}

function parseWsdotTimestamp(value) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    if (typeof value === "number") {
        let numeric = value;

        if (numeric > 0 && numeric < 100000000000) {
            numeric *= 1000;
        }

        return Number.isFinite(numeric) ? numeric : null;
    }

    const raw = String(value).trim();

    const dotNetMatch = raw.match(
        /^\/Date\((-?\d+)(?:[+-]\d{4})?\)\/$/
    );

    if (dotNetMatch) {
        const milliseconds = Number(dotNetMatch[1]);
        return Number.isFinite(milliseconds) ? milliseconds : null;
    }

    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? parsed : null;
}

// ============================================================
// DEVICE TIME FORMAT
// ============================================================

function formatDeviceTime(timestamp) {
    if (!timestamp) return "--";

    const date = new Date(timestamp);

    try {
        const hourCycle = new Intl.DateTimeFormat(
            undefined,
            { hour: "numeric" }
        ).resolvedOptions().hourCycle;

        return new Intl.DateTimeFormat(
            undefined,
            {
                hour: "numeric",
                minute: "2-digit",
                hourCycle: hourCycle
            }
        ).format(date);

    } catch (e) {
        return date.toLocaleTimeString(
            undefined,
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );
    }
}

// ============================================================
// DEPARTURE ENGINE — TRUE DELAY DETECTION
// ============================================================

function terminalDataById(terminals, id) {
    return terminals.find(item =>
        Number(item.TerminalID) === Number(id)
    ) || null;
}

function departureMatchesDestination(departure, destinationId) {
    const arrivals = Array.isArray(
        departure.SpaceForArrivalTerminals
    )
        ? departure.SpaceForArrivalTerminals
        : [];

    return arrivals.some(arrival => {
        if (
            Number(arrival.TerminalID) ===
            Number(destinationId)
        ) {
            return true;
        }

        const ids = Array.isArray(arrival.ArrivalTerminalIDs)
            ? arrival.ArrivalTerminalIDs
            : [];

        return ids.some(id =>
            Number(id) === Number(destinationId)
        );
    });
}

function vesselMatchesDirection(
    vessel,
    originId,
    destinationId
) {
    const departing = Number(
        vessel.DepartingTerminalID ??
        vessel.DepartingTerminalId
    );

    const arriving = Number(
        vessel.ArrivingTerminalID ??
        vessel.ArrivingTerminalId
    );

    return (
        departing === Number(originId) &&
        arriving === Number(destinationId)
    );
}

function vesselScheduledDeparture(vessel) {
    const fields = [
        "ScheduledDeparture",
        "ScheduledDepartureTime",
        "Departure"
    ];

    for (const field of fields) {
        const timestamp = parseWsdotTimestamp(
            vessel[field]
        );

        if (timestamp !== null) {
            return timestamp;
        }
    }

    return null;
}

function vesselIdentifier(record) {
    const fields = [
        "VesselID",
        "VesselId",
        "VesselIDNumber"
    ];

    for (const field of fields) {
        const value = record[field];

        if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
        ) {
            return String(value).trim();
        }
    }

    return null;
}

function delayColor(delayMinutes) {
    if (delayMinutes < 15) {
        return "#55C878";
    }

    if (delayMinutes < 30) {
        return "#E8C94A";
    }

    return "#E45A50";
}

function findOverdueDockedDeparture(
    route,
    originId,
    destinationId,
    vessels
) {
    const now = Date.now();

    const maxOverdue =
        DELAY_CHECK_WINDOW_MINUTES * 60 * 1000;

    let best = null;

    for (const vessel of vessels) {
        if (isExplicitlyFalse(vessel.InService)) {
            continue;
        }

        if (!isTrue(vessel.AtDock)) {
            continue;
        }

        if (!vesselMatchesDirection(
            vessel,
            originId,
            destinationId
        )) {
            continue;
        }

        const scheduledTimestamp =
            vesselScheduledDeparture(vessel);

        if (scheduledTimestamp === null) {
            continue;
        }

        const overdueMilliseconds =
            now - scheduledTimestamp;

        if (
            overdueMilliseconds <= 0 ||
            overdueMilliseconds > maxOverdue
        ) {
            continue;
        }

        const delayMinutes = Math.floor(
            overdueMilliseconds / 60000
        );

        if (
            !best ||
            scheduledTimestamp > best.timestamp
        ) {
            best = {
                timestamp: scheduledTimestamp,
                originId,
                destinationId,
                vessel: vessel.VesselName || "",
                vesselId: vesselIdentifier(vessel),
                delayMinutes,
                timeColor: delayColor(delayMinutes),
                delayConfirmed: true
            };
        }
    }

    return best;
}

function findMatchingFutureVessel(
    departure,
    vessels
) {
    if (!departure) return null;

    const terminalVesselId =
        departure.vesselId || null;

    let best = null;
    let bestDifference = Infinity;

    for (const vessel of vessels) {
        if (isExplicitlyFalse(vessel.InService)) {
            continue;
        }

        if (!isTrue(vessel.AtDock)) {
            continue;
        }

        if (!vesselMatchesDirection(
            vessel,
            departure.originId,
            departure.destinationId
        )) {
            continue;
        }

        const liveScheduled =
            vesselScheduledDeparture(vessel);

        if (liveScheduled === null) {
            continue;
        }

        const difference = Math.abs(
            liveScheduled - departure.timestamp
        );

        if (
            difference >
            DEPARTURE_MATCH_TOLERANCE_MS
        ) {
            continue;
        }

        const liveVesselId =
            vesselIdentifier(vessel);

        if (
            terminalVesselId &&
            liveVesselId &&
            terminalVesselId !== liveVesselId
        ) {
            continue;
        }

        if (difference < bestDifference) {
            bestDifference = difference;
            best = vessel;
        }
    }

    return best;
}

function getNextRouteDeparture(
    route,
    terminals,
    reverse,
    vessels,
    canClassifyDelays
) {
    const originId = reverse ? route.ids[1] : route.ids[0];
    const destinationId = reverse ? route.ids[0] : route.ids[1];

    const terminal = terminalDataById(
        terminals,
        originId
    );

    if (!terminal) return null;

    const overdue = canClassifyDelays
        ? findOverdueDockedDeparture(
            route,
            originId,
            destinationId,
            vessels
        )
        : null;

    if (overdue) {
        return overdue;
    }

    const departures = Array.isArray(terminal.DepartingSpaces)
        ? terminal.DepartingSpaces
        : [];

    const now = Date.now();
    let best = null;

    for (const departure of departures) {
        if (isTrue(departure.IsCancelled)) continue;

        if (
            !departureMatchesDestination(
                departure,
                destinationId
            )
        ) {
            continue;
        }

        const timestamp = parseWsdotTimestamp(
            departure.Departure
        );

        if (timestamp === null || timestamp <= now) continue;

        if (!best || timestamp < best.timestamp) {
            best = {
                timestamp,
                originId,
                destinationId,
                vessel: departure.VesselName || "",
                vesselId: vesselIdentifier(departure),
                delayConfirmed: false,
                timeColor: C.white
            };
        }
    }

    if (!best) return null;

    if (canClassifyDelays) {
        const matchedVessel =
            findMatchingFutureVessel(best, vessels);

        if (matchedVessel) {
            best.vessel =
                matchedVessel.VesselName ||
                best.vessel;

            best.vesselId =
                vesselIdentifier(matchedVessel) ||
                best.vesselId;

            best.timeColor = "#55C878";
            best.delayConfirmed = true;
        }
    }

    return best;
}

function buildDepartureInfo(data) {
    const terminals = data.terminals;
    const vessels = data.vessels;

    const canClassifyDelays =
        data.status === "LIVE" &&
        data.vesselsFresh === true &&
        data.terminalsFresh === true;

    return ROUTES.map(route => {
        const forward = getNextRouteDeparture(
            route,
            terminals,
            false,
            vessels,
            canClassifyDelays
        );

        const reverse = getNextRouteDeparture(
            route,
            terminals,
            true,
            vessels,
            canClassifyDelays
        );

        const origin = TERMINALS[route.ids[0]];
        const destination = TERMINALS[route.ids[1]];

        return {
            route,
            name: route.name,
            short: route.short,

            forward: {
                from: origin.name,
                to: destination.name,
                fromShort: origin.short,
                toShort: destination.short,
                departure: forward,
                text: forward
                    ? formatDeviceTime(forward.timestamp)
                    : "--",
                timeColor: forward
                    ? (forward.timeColor || C.white)
                    : C.white
            },

            reverse: {
                from: destination.name,
                to: origin.name,
                fromShort: destination.short,
                toShort: origin.short,
                departure: reverse,
                text: reverse
                    ? formatDeviceTime(reverse.timestamp)
                    : "--",
                timeColor: reverse
                    ? (reverse.timeColor || C.white)
                    : C.white
            }
        };
    });
}

// ============================================================
// CARTO TILE CACHE
// ============================================================

function tileCacheFile(z, x, y) {
    return fm.joinPath(
        mapCachePath,
        CARTO_MAP_STYLE + "_" +
        z + "_" + x + "_" + y + ".png"
    );
}

async function loadMapTile(z, x, y, cartoKey) {
    const path = tileCacheFile(z, x, y);

    try {
        if (fm.fileExists(path)) {
            const modified = fm.modificationDate(path);
            const age = Date.now() - modified.getTime();

            const maxAge =
                TILE_CACHE_DAYS * 24 * 60 * 60 * 1000;

            if (age < maxAge) {
                const cachedImage = fm.readImage(path);
                if (cachedImage) return cachedImage;
            }
        }
    } catch (e) {
        console.log("Tile cache read error: " + e);
    }

    const url =
        "https://basemaps.cartocdn.com/rastertiles/" +
        CARTO_MAP_STYLE + "/" +
        z + "/" + x + "/" + y + ".png" +
        "?key=" + encodeURIComponent(cartoKey);

    try {
        const request = new Request(url);
        request.method = "GET";
        request.timeoutInterval = 10;

        const image = await request.loadImage();

        if (image) {
            try {
                fm.writeImage(path, image);
            } catch (e) {
                console.log("Tile cache write error: " + e);
            }

            return image;
        }

    } catch (e) {
        console.log(
            "Tile unavailable " +
            z + "/" + x + "/" + y + ": " + e
        );
    }

    try {
        if (fm.fileExists(path)) {
            return fm.readImage(path);
        }
    } catch (e) {}

    return null;
}

// ============================================================
// MAP TILE RENDER
// ============================================================

async function buildMapImage(cartoKey) {
    const p = PROJECTION;

    const firstX = Math.floor(p.leftWorld / 256);
    const lastX = Math.floor((p.rightWorld - 1) / 256);
    const firstY = Math.floor(p.topWorld / 256);
    const lastY = Math.floor((p.bottomWorld - 1) / 256);

    const mapContext = new DrawContext();

    mapContext.size = new Size(MAP.width, MAP.height);
    mapContext.opaque = true;
    mapContext.respectScreenScale = true;

    mapContext.setFillColor(new Color(C.water));

    mapContext.fillRect(
        new Rect(0, 0, MAP.width, MAP.height)
    );

    const jobs = [];

    for (let x = firstX; x <= lastX; x++) {
        for (let y = firstY; y <= lastY; y++) {
            jobs.push({ x, y });
        }
    }

    const loaded = await Promise.all(
        jobs.map(async tile => ({
            x: tile.x,
            y: tile.y,
            image: await loadMapTile(
                TILE_ZOOM,
                tile.x,
                tile.y,
                cartoKey
            )
        }))
    );

    let count = 0;

    for (const tile of loaded) {
        if (!tile.image) continue;

        const drawX =
            (tile.x * 256 - p.leftWorld) *
            p.scale +
            p.offsetX;

        const drawY =
            (tile.y * 256 - p.topWorld) *
            p.scale +
            p.offsetY;

        mapContext.drawImageInRect(
            tile.image,
            new Rect(
                drawX,
                drawY,
                256 * p.scale,
                256 * p.scale
            )
        );

        count++;
    }

    console.log(
        "Map tiles loaded: " + count + "/" + jobs.length
    );

    if (count === 0) {
        throw new Error(
            "Unable to load map tiles. Check your CARTO key."
        );
    }

    return mapContext.getImage();
}

// ============================================================
// DRAWING ENGINE
// ============================================================

const ctx = new DrawContext();

ctx.size = new Size(W, H);
ctx.opaque = true;
ctx.respectScreenScale = true;

function color(hex, alpha = 1) {
    return new Color(hex, alpha);
}

function rect(x, y, w, h, fill) {
    ctx.setFillColor(color(fill));
    ctx.fillRect(new Rect(x, y, w, h));
}

function roundedRect(x, y, w, h, fill, radius) {
    ctx.setFillColor(color(fill));

    const path = new Path();
    path.addRoundedRect(
        new Rect(x, y, w, h),
        radius,
        radius
    );

    ctx.addPath(path);
    ctx.fillPath();
}

function line(x1, y1, x2, y2, fill, width = 1) {
    const path = new Path();

    path.move(new Point(x1, y1));
    path.addLine(new Point(x2, y2));

    ctx.addPath(path);
    ctx.setStrokeColor(color(fill));
    ctx.setLineWidth(width);
    ctx.strokePath();
}

function drawPolygon(points, fill, alpha = 1) {
    if (!points || points.length < 3) return;

    const path = new Path();

    path.move(new Point(points[0].x, points[0].y));

    for (let i = 1; i < points.length; i++) {
        path.addLine(
            new Point(points[i].x, points[i].y)
        );
    }

    path.closeSubpath();

    ctx.addPath(path);
    ctx.setFillColor(color(fill, alpha));
    ctx.fillPath();
}

function drawText(
    value,
    x,
    y,
    w,
    h,
    size,
    fill,
    bold = false,
    align = "left"
) {
    ctx.setFont(
        bold
            ? Font.boldSystemFont(size)
            : Font.systemFont(size)
    );

    ctx.setTextColor(color(fill));

    if (align === "center") {
        ctx.setTextAlignedCenter();
    } else if (align === "right") {
        ctx.setTextAlignedRight();
    } else {
        ctx.setTextAlignedLeft();
    }

    ctx.drawTextInRect(
        String(value),
        new Rect(x, y, w, h)
    );
}

// ============================================================
// MAP COORDINATES
// ============================================================

function mapPoint(lat, lon) {
    const p = PROJECTION;

    const worldX = worldPixelX(lon, TILE_ZOOM);
    const worldY = worldPixelY(lat, TILE_ZOOM);

    return {
        x:
            MAP.left +
            p.offsetX +
            (worldX - p.leftWorld) * p.scale,

        y:
            MAP.top +
            p.offsetY +
            (worldY - p.topWorld) * p.scale
    };
}

// ============================================================
// MAP BACKGROUND
// ============================================================

async function drawMapBackground(cartoKey) {
    const mapImage = await buildMapImage(cartoKey);

    ctx.drawImageInRect(
        mapImage,
        new Rect(
            MAP.left,
            MAP.top,
            MAP.width,
            MAP.height
        )
    );
}


// ============================================================
// SPACE NEEDLE — TALL, SLIM ARCHITECTURAL LANDMARK
// ============================================================

const SPACE_NEEDLE = {
    lat: 47.6205,
    lon: -122.3493
};

function drawSpaceNeedle() {
    const p = mapPoint(
        SPACE_NEEDLE.lat,
        SPACE_NEEDLE.lon
    );

    const x = p.x;
    const baseY = p.y;

    if (
        x < MAP.left + 12 ||
        x > MAP.left + MAP.width - 12 ||
        baseY < MAP.top + 42 ||
        baseY > MAP.top + MAP.height - 5
    ) {
        return;
    }

    // Much taller and narrower than the previous version.
    // The saucer is deliberately kept slim, while the
    // central tower and antenna create a tall silhouette.
    const s = 1.45;

    const shadow = "#172E2B";
    const steelDark = "#435B57";
    const steelMid = "#718780";
    const steelLight = "#BCC8BA";
    const steelBright = "#E7E5D7";
    const glassDark = "#294D4D";
    const glassMid = "#527B78";
    const glassLight = "#9BBDB0";
    const roof = "#D4D5C7";
    const roofLight = "#F0EBDD";
    const underside = "#394F49";

    function P(dx, dy) {
        return {
            x: x + dx * s,
            y: baseY + dy * s
        };
    }

    function L(x1, y1, x2, y2, fill, width) {
        line(
            x + x1 * s,
            baseY + y1 * s,
            x + x2 * s,
            baseY + y2 * s,
            fill,
            width * s
        );
    }

    function Poly(points, fill, alpha = 1) {
        drawPolygon(
            points.map(point => P(point[0], point[1])),
            fill,
            alpha
        );
    }

    // --------------------------------------------------------
    // BASE AND GROUND SHADOW
    // --------------------------------------------------------

    L(-4.5, 1.5, 4.5, 1.5, shadow, 1.0);
    L(-3.3, 0.9, 3.3, 0.9, steelDark, 0.8);

    Poly(
        [
            [-2.1, -0.2],
            [2.1, -0.2],
            [2.8, 0.8],
            [-2.8, 0.8]
        ],
        steelDark
    );

    L(-2.8, 0.7, 2.8, 0.7, steelLight, 0.55);

    // --------------------------------------------------------
    // REAR SUPPORT LEGS
    // --------------------------------------------------------

    Poly(
        [
            [0.35, -13.0],
            [0.95, -13.0],
            [4.0, 0.4],
            [3.0, 0.4]
        ],
        steelDark
    );

    L(0.65, -12.8, 3.45, 0.2, steelMid, 0.45);

    Poly(
        [
            [-0.95, -13.0],
            [-0.35, -13.0],
            [-3.0, 0.4],
            [-4.0, 0.4]
        ],
        steelDark
    );

    L(-0.65, -12.8, -3.5, 0.2, steelMid, 0.45);

    // --------------------------------------------------------
    // FRONT SUPPORT LEGS
    // --------------------------------------------------------

    Poly(
        [
            [-0.45, -13.6],
            [0.0, -13.6],
            [-1.5, 0.3],
            [-2.8, 0.3]
        ],
        steelLight
    );

    L(-0.25, -13.2, -2.15, 0.1, steelBright, 0.45);

    Poly(
        [
            [0.0, -13.6],
            [0.45, -13.6],
            [2.8, 0.3],
            [1.5, 0.3]
        ],
        steelMid
    );

    L(0.2, -13.2, 2.15, 0.1, steelLight, 0.45);

    // Fine structural cross-bracing.
    L(-2.0, -4.5, 2.0, -4.5, steelDark, 0.55);
    L(-1.6, -7.0, 1.6, -7.0, steelMid, 0.4);

    // --------------------------------------------------------
    // CENTRAL TOWER SHAFT
    // --------------------------------------------------------

    // Narrow rear shaded face.
    Poly(
        [
            [-0.48, -15.0],
            [0.48, -15.0],
            [0.58, -1.4],
            [0.25, -0.8],
            [-0.25, -0.8],
            [-0.58, -1.4]
        ],
        steelDark
    );

    // Main front-facing steel surface.
    Poly(
        [
            [-0.28, -15.0],
            [0.10, -15.0],
            [0.22, -0.9],
            [-0.22, -0.9]
        ],
        steelLight
    );

    // Thin vertical highlights make the shaft read as tall.
    L(-0.22, -14.6, -0.13, -1.0, steelBright, 0.45);
    L(0.27, -14.6, 0.42, -1.3, steelMid, 0.4);
    L(-0.02, -13.0, 0.02, -2.0, "#8FA49A", 0.25);

    // --------------------------------------------------------
    // LOWER DECK SUPPORT COLLAR
    // --------------------------------------------------------

    Poly(
        [
            [-1.0, -15.0],
            [1.0, -15.0],
            [1.25, -14.1],
            [-1.25, -14.1]
        ],
        steelDark
    );

    L(-1.05, -14.7, 1.05, -14.7, steelBright, 0.45);

    // --------------------------------------------------------
    // OBSERVATION DECK — SLIM UNDERSIDE
    // --------------------------------------------------------

    Poly(
        [
            [-8.1, -16.7],
            [-6.0, -17.7],
            [-3.0, -18.3],
            [0.5, -18.5],
            [4.0, -18.1],
            [6.7, -17.3],
            [8.1, -16.6],
            [6.3, -15.7],
            [3.0, -15.3],
            [-3.2, -15.3],
            [-6.5, -15.8]
        ],
        underside
    );

    L(-7.0, -16.0, -3.0, -15.6, steelMid, 0.5);
    L(-3.0, -15.6, 3.0, -15.6, steelLight, 0.5);
    L(3.0, -15.6, 7.0, -16.1, steelDark, 0.5);

    // --------------------------------------------------------
    // OBSERVATION DECK — GLASS WALL
    // --------------------------------------------------------

    Poly(
        [
            [-7.6, -16.7],
            [-5.8, -17.5],
            [-2.8, -18.0],
            [0.5, -18.2],
            [3.8, -17.9],
            [6.3, -17.2],
            [7.6, -16.6],
            [6.0, -16.0],
            [3.0, -15.7],
            [-3.2, -15.7],
            [-6.1, -16.1]
        ],
        glassDark
    );

    // Glass panels: narrow sections around the saucer.
    Poly(
        [
            [-6.8, -16.7],
            [-4.8, -17.4],
            [-3.6, -17.7],
            [-3.5, -16.0],
            [-6.0, -16.2]
        ],
        glassMid
    );

    Poly(
        [
            [-3.1, -17.8],
            [-0.5, -18.1],
            [-0.4, -15.8],
            [-3.0, -15.8]
        ],
        glassDark
    );

    Poly(
        [
            [0.2, -18.1],
            [3.0, -17.9],
            [3.1, -15.8],
            [0.2, -15.8]
        ],
        glassMid
    );

    Poly(
        [
            [3.4, -17.8],
            [5.5, -17.3],
            [6.9, -16.7],
            [6.0, -16.2],
            [3.4, -15.9]
        ],
        glassDark
    );

    // Individual vertical window mullions.
    L(-6.1, -16.3, -5.8, -17.2, steelLight, 0.4);
    L(-4.2, -16.0, -4.0, -17.6, steelMid, 0.4);
    L(-2.5, -15.9, -2.4, -17.9, steelLight, 0.4);
    L(-0.8, -15.8, -0.8, -18.1, steelMid, 0.4);
    L(0.9, -15.8, 0.9, -18.1, steelLight, 0.4);
    L(2.6, -15.9, 2.5, -17.9, steelMid, 0.4);
    L(4.3, -16.0, 4.1, -17.6, steelLight, 0.4);
    L(6.0, -16.3, 5.7, -17.1, steelMid, 0.4);

    // Subtle reflections in the glazing.
    L(-5.1, -16.9, -3.8, -17.3, glassLight, 0.35);
    L(-2.0, -17.2, -0.8, -17.5, glassLight, 0.3);
    L(1.2, -17.5, 2.5, -17.3, glassLight, 0.3);
    L(4.0, -17.3, 5.5, -16.8, glassLight, 0.35);

    // --------------------------------------------------------
    // TOP ROOF — FLATTENED, NARROW SAUCER
    // --------------------------------------------------------

    Poly(
        [
            [-8.4, -17.0],
            [-6.3, -18.0],
            [-3.2, -18.7],
            [0.3, -19.0],
            [3.8, -18.7],
            [6.5, -17.9],
            [8.4, -17.0],
            [6.4, -16.5],
            [3.1, -16.2],
            [-3.3, -16.2],
            [-6.5, -16.6]
        ],
        roof
    );

    // Curved-looking roof highlights.
    L(-7.8, -17.0, -6.0, -17.8, roofLight, 0.65);
    L(-6.0, -17.8, -3.0, -18.4, roofLight, 0.65);
    L(-3.0, -18.4, 0.3, -18.7, roofLight, 0.65);
    L(0.3, -18.7, 3.5, -18.4, roofLight, 0.65);
    L(3.5, -18.4, 6.2, -17.7, steelLight, 0.6);
    L(6.2, -17.7, 7.8, -17.0, steelMid, 0.6);

    // Thin front lip and darker underside edge.
    L(-6.8, -16.7, -3.2, -16.3, steelBright, 0.5);
    L(-3.2, -16.3, 3.2, -16.3, steelBright, 0.5);
    L(3.2, -16.3, 6.8, -16.7, steelMid, 0.5);

    L(-8.2, -17.0, -6.9, -16.3, steelDark, 0.5);
    L(8.2, -17.0, 6.9, -16.3, steelDark, 0.5);

    // --------------------------------------------------------
    // ANTENNA AND TALL MAST
    // --------------------------------------------------------

    Poly(
        [
            [-0.45, -18.7],
            [0.45, -18.7],
            [0.28, -19.4],
            [-0.28, -19.4]
        ],
        steelDark
    );

    // Long, thin mast.
    L(0, -19.1, 0, -34.5, steelDark, 0.85);
    L(-0.18, -19.3, -0.18, -33.9, steelBright, 0.35);

    // Antenna sections.
    L(0, -23.0, 0, -25.0, steelLight, 0.55);
    L(0, -25.0, 0, -28.5, steelDark, 0.7);
    L(0, -28.5, 0, -31.0, steelLight, 0.55);
    L(0, -31.0, 0, -34.5, steelBright, 0.4);

    // Small cross-members.
    L(-0.55, -23.5, 0.55, -23.5, steelLight, 0.4);
    L(-0.42, -26.0, 0.42, -26.0, steelMid, 0.35);
    L(-0.3, -29.0, 0.3, -29.0, steelLight, 0.35);

    // Fine antenna tip.
    L(0, -34.5, 0, -36.0, steelBright, 0.45);

    // --------------------------------------------------------
    // FINAL STRUCTURAL HIGHLIGHTS
    // --------------------------------------------------------

    L(-0.8, -14.8, -0.4, -13.8, steelBright, 0.4);
    L(0.8, -14.8, 0.4, -13.8, steelLight, 0.4);

    L(-2.8, 0.3, -3.5, 0.8, steelLight, 0.55);
    L(-1.5, 0.3, -1.9, 0.8, steelBright, 0.45);
    L(1.5, 0.3, 1.9, 0.8, steelLight, 0.45);
    L(2.8, 0.3, 3.5, 0.8, steelMid, 0.55);
}

// ============================================================
// ROUTE LINES
// ============================================================

function drawDashedPolyline(points) {
    const DASH_LENGTH = 5.6;
    const GAP_LENGTH = 2.4;
    const PATTERN_LENGTH = DASH_LENGTH + GAP_LENGTH;

    let totalDistance = 0;

    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const segmentLength = Math.sqrt(dx * dx + dy * dy);

        if (segmentLength === 0) continue;

        const segmentStart = totalDistance;
        const segmentEnd = totalDistance + segmentLength;

        const firstDash = Math.floor(
            segmentStart / PATTERN_LENGTH
        );

        const lastDash = Math.floor(
            segmentEnd / PATTERN_LENGTH
        );

        for (let j = firstDash; j <= lastDash; j++) {
            const dashStart = j * PATTERN_LENGTH;
            const dashEnd = dashStart + DASH_LENGTH;

            const drawStart = Math.max(
                segmentStart,
                dashStart
            );

            const drawEnd = Math.min(
                segmentEnd,
                dashEnd
            );

            if (drawEnd <= drawStart) continue;

            const t1 =
                (drawStart - segmentStart) / segmentLength;

            const t2 =
                (drawEnd - segmentStart) / segmentLength;

            line(
                a.x + dx * t1,
                a.y + dy * t1,
                a.x + dx * t2,
                a.y + dy * t2,
                C.route,
                0.8
            );
        }

        totalDistance = segmentEnd;
    }
}

function drawRoutes() {
    for (const route of ROUTES) {
        const points = route.path.map(point =>
            mapPoint(point[0], point[1])
        );

        drawDashedPolyline(points);
    }
}

// ============================================================
// TERMINAL DOCKS
// ============================================================

function drawDock(x, y) {
    roundedRect(x - 6, y - 2, 13, 5, "#173C35", 1);
    roundedRect(x - 7, y - 3, 13, 4, C.dockWood, 1);

    line(x - 3, y - 2, x - 3, y, C.dockLight, 0.6);
    line(x + 1, y - 2, x + 1, y, C.dockLight, 0.6);

    roundedRect(x + 4, y - 5, 4, 8, C.dockWood, 1);
    roundedRect(x - 2, y + 3, 6, 2, C.white, 1);

    rect(x, y + 3, 2, 1, C.boatWindow);
}

// ============================================================
// TERMINAL LABELS
// ============================================================

function drawTerminalLabel(label, centerX, y, width) {
    const minX = MAP.left + 3;
    const maxX = MAP.left + MAP.width - width - 3;

    const x = clamp(centerX - width / 2, minX, maxX);

    const safeY = clamp(
        y,
        MAP.top + 3,
        MAP.top + MAP.height - 13
    );

    roundedRect(x, safeY, width, 11, C.forestDark, 3);

    drawText(
        label,
        x + 1,
        safeY + 1,
        width - 2,
        9,
        6.5,
        C.white,
        true,
        "center"
    );
}

function drawTerminal(id, label, placement) {
    const terminal = TERMINALS[id];

    const p = mapPoint(terminal.lat, terminal.lon);

    if (
        p.x < MAP.left ||
        p.x > MAP.left + MAP.width ||
        p.y < MAP.top ||
        p.y > MAP.top + MAP.height
    ) {
        return;
    }

    drawDock(p.x, p.y);

    const width = label.length * 4.5 + 9;

    let labelX = p.x;
    let labelY = p.y - 16;

    if (placement === "above") {
        labelY = p.y - 20;

    } else if (placement === "below") {
        labelY = p.y + 9;

    } else if (placement === "left") {
        labelX = p.x - 13 - width / 2;
        labelY = p.y - 5;

    } else if (placement === "right") {
        labelX = p.x + 13 + width / 2;
        labelY = p.y - 5;
    }

    drawTerminalLabel(label, labelX, labelY, width);
}

function drawTerminals() {
    drawTerminal(3, "BI", "above");
    drawTerminal(4, "BRE", "above");
    drawTerminal(12, "KIN", "left");
    drawTerminal(8, "EDM", "right");
    drawTerminal(7, "SEA", "above");
}

// ============================================================
// VESSEL ROUTE IDENTIFICATION
// ============================================================

function routeForVessel(vessel) {
    const departing = Number(
        vessel.DepartingTerminalID ??
        vessel.DepartingTerminalId
    );

    const arriving = Number(
        vessel.ArrivingTerminalID ??
        vessel.ArrivingTerminalId
    );

    return ROUTES.find(route => {
        const a = route.ids[0];
        const b = route.ids[1];

        return (
            (departing === a && arriving === b) ||
            (departing === b && arriving === a)
        );
    }) || null;
}

function vesselEastbound(vessel) {
    const departing = Number(
        vessel.DepartingTerminalID ??
        vessel.DepartingTerminalId
    );

    const arriving = Number(
        vessel.ArrivingTerminalID ??
        vessel.ArrivingTerminalId
    );

    const start = TERMINALS[departing];
    const end = TERMINALS[arriving];

    if (!start || !end) return true;

    return end.lon > start.lon;
}

// ============================================================
// VESSEL CLASS IDENTIFICATION
// ============================================================

function vesselClassForName(name) {
    const normalized = String(name || "")
        .toLowerCase()
        .replace(/[^a-z]/g, "");

    const classes = {
        jumbomarkii: [
            "tacoma",
            "wenatchee",
            "puyallup"
        ],

        jumbo: [
            "spokane",
            "wallawalla"
        ],

        super: [
            "kaleetan",
            "yakima"
        ],

        olympic: [
            "tokitae",
            "samish",
            "chimacum",
            "suquamish"
        ],

        issaquah: [
            "issaquah",
            "kitsap",
            "kittitas",
            "cathlamet",
            "chelan",
            "sealth"
        ],

        kwaditabil: [
            "chetzemoka",
            "salish",
            "kennewick"
        ],

        evergreen: [
            "tillikum",
            "tilikum"
        ]
    };

    for (const className in classes) {
        if (classes[className].some(vesselName =>
            vesselName.replace(/[^a-z]/g, "") === normalized
        )) {
            return className;
        }
    }

    return "standard";
}

// ============================================================
// FERRY CLASS PROFILES
// ============================================================

function ferryProfile(className) {
    const profiles = {
        jumbomarkii: {
            length: 21,
            hullHeight: 4.7,
            decks: 3,
            windows: 7,
            stacks: 2,
            bridgeHeight: 3.5,
            wide: true
        },

        jumbo: {
            length: 20,
            hullHeight: 4.5,
            decks: 3,
            windows: 6,
            stacks: 2,
            bridgeHeight: 3.4,
            wide: true
        },

        super: {
            length: 18.5,
            hullHeight: 4.2,
            decks: 2,
            windows: 6,
            stacks: 1,
            bridgeHeight: 3.1,
            wide: false
        },

        olympic: {
            length: 18,
            hullHeight: 4,
            decks: 2,
            windows: 6,
            stacks: 1,
            bridgeHeight: 3.0,
            wide: false
        },

        issaquah: {
            length: 17.5,
            hullHeight: 3.8,
            decks: 2,
            windows: 5,
            stacks: 1,
            bridgeHeight: 2.9,
            wide: false
        },

        kwaditabil: {
            length: 15.5,
            hullHeight: 3.6,
            decks: 2,
            windows: 4,
            stacks: 1,
            bridgeHeight: 2.8,
            wide: false
        },

        evergreen: {
            length: 15,
            hullHeight: 3.4,
            decks: 2,
            windows: 4,
            stacks: 1,
            bridgeHeight: 2.7,
            wide: false
        },

        standard: {
            length: 17.5,
            hullHeight: 3.9,
            decks: 2,
            windows: 5,
            stacks: 1,
            bridgeHeight: 2.9,
            wide: false
        }
    };

    return profiles[className] || profiles.standard;
}

// ============================================================
// FERRY DRAWING COORDINATE HELPERS
// ============================================================

function ferryX(x, localX, direction) {
    return (
        x +
        localX * FERRY_VISUAL_SCALE * direction
    );
}

function ferryRect(
    x,
    y,
    localX,
    localY,
    width,
    height,
    fill,
    direction
) {
    const scale = FERRY_VISUAL_SCALE;

    const screenX = direction === 1
        ? x + localX * scale
        : x - (localX + width) * scale;

    rect(
        screenX,
        y + localY * scale,
        width * scale,
        height * scale,
        fill
    );
}

function ferryLine(
    x,
    y,
    x1,
    y1,
    x2,
    y2,
    fill,
    width,
    direction
) {
    line(
        ferryX(x, x1, direction),
        y + y1 * FERRY_VISUAL_SCALE,
        ferryX(x, x2, direction),
        y + y2 * FERRY_VISUAL_SCALE,
        fill,
        Math.max(0.3, width * FERRY_VISUAL_SCALE)
    );
}

function ferryPolygon(
    x,
    y,
    points,
    fill,
    direction
) {
    const scale = FERRY_VISUAL_SCALE;

    const transformed = points.map(point => ({
        x: ferryX(x, point.x, direction),
        y: y + point.y * scale
    }));

    drawPolygon(transformed, fill);
}

// ============================================================
// FERRY WAKE
// ============================================================

function drawFerryWake(x, y, direction, length) {
    ferryLine(
        x, y,
        -length * 0.72, 5.8,
        -length * 0.48, 7.2,
        C.wake, 0.65, direction
    );

    ferryLine(
        x, y,
        -length * 0.95, 4.9,
        -length * 0.62, 5.5,
        C.wake, 0.55, direction
    );

    ferryLine(
        x, y,
        -length * 0.7, 7.8,
        -length * 0.4, 8.2,
        C.wake, 0.45, direction
    );
}

// ============================================================
// FERRY HULL
// ============================================================

function drawFerryHull(x, y, profile, direction) {
    const half = profile.length / 2;

    ferryPolygon(
        x, y,
        [
            { x: -half + 1, y: 4.4 },
            { x: half - 2, y: 4.4 },
            { x: half, y: 2.5 },
            { x: half - 1.5, y: 7.0 },
            { x: -half + 2, y: 7.0 },
            { x: -half - 1, y: 5.6 }
        ],
        C.hullDark,
        direction
    );

    ferryPolygon(
        x, y,
        [
            { x: -half + 1.5, y: 2.6 },
            { x: half - 2.5, y: 2.6 },
            { x: half, y: 1.2 },
            { x: half - 1.5, y: 5.7 },
            { x: -half + 2, y: 5.7 },
            { x: -half - 0.5, y: 4.5 }
        ],
        C.hull,
        direction
    );

    ferryLine(
        x, y,
        -half + 2, 3.1,
        half - 2, 3.1,
        C.hullLight, 0.75, direction
    );

    ferryLine(
        x, y,
        -half + 2, 6.1,
        half - 2, 6.1,
        C.hullDark, 0.7, direction
    );

    ferryLine(
        x, y,
        half - 2, 2.7,
        half - 0.5, 4.8,
        C.hullLight, 0.55, direction
    );

    ferryLine(
        x, y,
        -half + 2, 2.7,
        -half - 0.2, 4.8,
        C.hullLight, 0.55, direction
    );
}

// ============================================================
// FERRY VEHICLE DECK + SUPERSTRUCTURE
// ============================================================

function drawFerryVehicleDeck(x, y, profile, direction) {
    const half = profile.length / 2;

    ferryPolygon(
        x, y,
        [
            { x: -half + 2, y: 1.7 },
            { x: half - 3, y: 1.7 },
            { x: half - 1.7, y: 0.1 },
            { x: -half + 1, y: 0.1 }
        ],
        C.deckShadow,
        direction
    );

    ferryPolygon(
        x, y,
        [
            { x: -half + 1.7, y: 1.3 },
            { x: half - 3.2, y: 1.3 },
            { x: half - 2.2, y: -0.1 },
            { x: -half + 1, y: -0.1 }
        ],
        C.deckWhite,
        direction
    );

    ferryRect(
        x, y,
        -half + 3,
        0.1,
        profile.length - 7,
        0.8,
        C.window,
        direction
    );

    for (let i = 0; i < 4; i++) {
        const px = -half + 5 + i * 2.7;

        ferryLine(
            x, y,
            px, 0.1,
            px, 0.8,
            "#72928A", 0.35, direction
        );
    }

    ferryLine(
        x, y,
        -half + 1.5, -0.15,
        half - 2.2, -0.15,
        C.deckHighlight, 0.6, direction
    );
}

// ============================================================
// FERRY PASSENGER DECKS
// ============================================================

function drawFerryPassengerDecks(x, y, profile, direction) {
    const half = profile.length / 2;

    ferryPolygon(
        x, y,
        [
            { x: -half + 3.2, y: -0.2 },
            { x: half - 4, y: -0.2 },
            { x: half - 4.7, y: -2.1 },
            { x: -half + 4, y: -2.1 }
        ],
        C.deckWhite,
        direction
    );

    const lowerCount = profile.windows;

    for (let i = 0; i < lowerCount; i++) {
        const spacing =
            (profile.length - 10) /
            Math.max(1, lowerCount - 1);

        const px = -half + 5 + i * spacing;

        ferryRect(
            x, y,
            px,
            -1.55,
            1.05,
            0.85,
            C.window,
            direction
        );

        ferryRect(
            x, y,
            px + 0.12,
            -1.43,
            0.22,
            0.18,
            C.windowLight,
            direction
        );
    }

    ferryLine(
        x, y,
        -half + 3.5, -0.15,
        half - 4, -0.15,
        C.deckShadow, 0.55, direction
    );

    if (profile.decks >= 3) {
        ferryPolygon(
            x, y,
            [
                { x: -half + 5, y: -2.15 },
                { x: half - 5.5, y: -2.15 },
                { x: half - 6.2, y: -3.6 },
                { x: -half + 6, y: -3.6 }
            ],
            C.deckWhite,
            direction
        );

        const upperCount = Math.max(
            4,
            profile.windows - 2
        );

        for (let i = 0; i < upperCount; i++) {
            const spacing =
                (profile.length - 12) /
                Math.max(1, upperCount - 1);

            const px = -half + 6.8 + i * spacing;

            ferryRect(
                x, y,
                px,
                -3.05,
                0.9,
                0.65,
                C.window,
                direction
            );
        }

        ferryLine(
            x, y,
            -half + 5.8, -3.65,
            half - 6, -3.65,
            C.deckHighlight, 0.7, direction
        );

    } else {
        ferryLine(
            x, y,
            -half + 4.2, -2.2,
            half - 5, -2.2,
            C.deckHighlight, 0.7, direction
        );
    }
}

// ============================================================
// FERRY BRIDGES / PILOTHOUSES
// ============================================================

function drawFerryBridge(x, y, profile, direction) {
    const half = profile.length / 2;

    const bridgeX = half - 7;

    ferryPolygon(
        x, y,
        [
            { x: bridgeX - 2.4, y: -3.5 },
            { x: bridgeX + 2.2, y: -3.5 },
            { x: bridgeX + 2.4, y: -profile.bridgeHeight },
            { x: bridgeX - 2.0, y: -profile.bridgeHeight }
        ],
        C.deckWhite,
        direction
    );

    ferryRect(
        x, y,
        bridgeX - 1.7,
        -profile.bridgeHeight + 0.45,
        3.5,
        0.85,
        C.window,
        direction
    );

    ferryRect(
        x, y,
        bridgeX - 1.35,
        -profile.bridgeHeight + 0.55,
        0.7,
        0.22,
        C.windowLight,
        direction
    );

    ferryLine(
        x, y,
        bridgeX - 2.3, -profile.bridgeHeight,
        bridgeX + 2.5, -profile.bridgeHeight,
        C.deckHighlight, 0.8, direction
    );

    ferryPolygon(
        x, y,
        [
            { x: -half + 3.3, y: -2.1 },
            { x: -half + 6.4, y: -2.1 },
            { x: -half + 6.1, y: -3.05 },
            { x: -half + 3.5, y: -3.05 }
        ],
        C.deckWhite,
        direction
    );

    ferryRect(
        x, y,
        -half + 3.8,
        -2.8,
        1.9,
        0.45,
        C.window,
        direction
    );
}

// ============================================================
// FERRY STACKS + MASTS
// ============================================================

function drawFerryStacks(x, y, profile, direction) {
    const half = profile.length / 2;

    const stackPositions = profile.stacks === 2
        ? [-2.2, 2.0]
        : [0.8];

    for (const stackX of stackPositions) {
        ferryRect(
            x, y,
            stackX - 0.65,
            -4.0,
            1.4,
            0.75,
            C.stack,
            direction
        );

        ferryRect(
            x, y,
            stackX - 0.5,
            -4.35,
            1.1,
            0.4,
            C.stackTop,
            direction
        );

        ferryLine(
            x, y,
            stackX - 0.45, -4.25,
            stackX + 0.35, -4.25,
            "#64776B", 0.35, direction
        );
    }

    ferryLine(
        x, y,
        half - 5.2, -3.6,
        half - 5.2, -6.0,
        C.railing, 0.55, direction
    );

    ferryLine(
        x, y,
        half - 6.0, -5.45,
        half - 4.3, -5.45,
        C.railing, 0.4, direction
    );

    ferryPolygon(
        x, y,
        [
            { x: half - 5.1, y: -5.9 },
            { x: half - 3.8, y: -5.55 },
            { x: half - 5.1, y: -5.25 }
        ],
        C.red,
        direction
    );
}

// ============================================================
// FERRY RAILINGS + DECK DETAILS
// ============================================================

function drawFerryDetails(x, y, profile, direction) {
    const half = profile.length / 2;

    ferryLine(
        x, y,
        -half + 2.5, -2.2,
        half - 4.7, -2.2,
        C.railing, 0.45, direction
    );

    for (let i = 0; i < 5; i++) {
        const px = -half + 4 + i * 2.2;

        ferryLine(
            x, y,
            px, -2.2,
            px, -1.9,
            C.railing, 0.35, direction
        );
    }

    ctx.setFillColor(color(C.hull));

    ctx.fillEllipse(
        new Rect(
            ferryX(x, -1.1, direction) -
                0.65 * FERRY_VISUAL_SCALE,
            y - 0.95 * FERRY_VISUAL_SCALE,
            1.3 * FERRY_VISUAL_SCALE,
            1.3 * FERRY_VISUAL_SCALE
        )
    );

    ctx.setFillColor(color(C.deckWhite));

    ctx.fillEllipse(
        new Rect(
            ferryX(x, -1.1, direction) -
                0.35 * FERRY_VISUAL_SCALE,
            y - 0.65 * FERRY_VISUAL_SCALE,
            0.7 * FERRY_VISUAL_SCALE,
            0.7 * FERRY_VISUAL_SCALE
        )
    );

    ferryRect(
        x, y,
        half - 2.1,
        0.6,
        0.7,
        0.5,
        C.red,
        direction
    );
}

// ============================================================
// VESSEL DIRECTION ARROW
// ============================================================

function drawVesselArrow(x, y, direction, vesselLength) {
    const halfLength =
        vesselLength * FERRY_VISUAL_SCALE / 2;

    const baseX =
        x + direction * (halfLength - 0.1);

    const tipX =
        x + direction * (
            halfLength + FERRY_ARROW_LENGTH
        );

    const h = FERRY_ARROW_HALF_HEIGHT;

    drawPolygon(
        [
            { x: baseX, y: y - h },
            { x: tipX, y: y },
            { x: baseX, y: y + h },
            { x: baseX + direction * 1.0, y: y }
        ],
        C.forestDark
    );

    const innerBase =
        baseX + direction * 0.8;

    const innerTip =
        tipX - direction * 0.85;

    drawPolygon(
        [
            { x: innerBase, y: y - h * 0.62 },
            { x: innerTip, y: y },
            { x: innerBase, y: y + h * 0.62 }
        ],
        C.arrow
    );
}

// ============================================================
// WAVING DESTINATION FLAG
// ============================================================

function drawDestinationFlag(
    x,
    y,
    destinationShort,
    offsetX = 0,
    offsetY = 0
) {
    if (!destinationShort) return;

    const flagWidth = FERRY_FLAG_WIDTH;
    const flagHeight = FERRY_FLAG_HEIGHT;

    const flagX =
        x - flagWidth / 2 + offsetX;

    const flagY =
        y - 8.2 + offsetY;

    line(
        flagX,
        flagY - 1.2,
        flagX,
        flagY + flagHeight + 0.3,
        C.deckWhite,
        0.8
    );

    drawPolygon(
        [
            { x: flagX, y: flagY },
            { x: flagX + flagWidth * 0.48, y: flagY + 0.7 },
            { x: flagX + flagWidth, y: flagY + 0.1 },
            { x: flagX + flagWidth - 0.3, y: flagY + flagHeight - 0.5 },
            { x: flagX + flagWidth * 0.48, y: flagY + flagHeight - 0.1 },
            { x: flagX, y: flagY + flagHeight }
        ],
        C.forestDark
    );

    line(
        flagX + 0.5,
        flagY + flagHeight - 0.2,
        flagX + flagWidth * 0.48,
        flagY + flagHeight - 0.3,
        C.arrow,
        0.55
    );

    line(
        flagX + flagWidth * 0.48,
        flagY + flagHeight - 0.3,
        flagX + flagWidth - 0.5,
        flagY + flagHeight - 0.7,
        C.arrow,
        0.55
    );

    drawText(
        destinationShort,
        flagX + 0.5,
        flagY + 0.8,
        flagWidth - 1.2,
        flagHeight - 1.3,
        4.7,
        C.white,
        true,
        "center"
    );
}

// ============================================================
// FLAG OVERLAP DETECTION
// ============================================================

function destinationFlagsOverlap(a, b) {
    const gap = 2.5;

    return !(
        a.right + gap <= b.left ||
        a.left >= b.right + gap ||
        a.bottom + gap <= b.top ||
        a.top >= b.bottom + gap
    );
}

function destinationFlagOverlapArea(a, b) {
    const left = Math.max(a.left, b.left);
    const right = Math.min(a.right, b.right);
    const top = Math.max(a.top, b.top);
    const bottom = Math.min(a.bottom, b.bottom);

    if (right <= left || bottom <= top) return 0;

    return (right - left) * (bottom - top);
}

// ============================================================
// DESTINATION FLAG POSITIONING
// ============================================================


function positionDestinationFlags(items) {
    const placed = [];

    const mapRight = MAP.left + MAP.width;
    const mapBottom = MAP.top + MAP.height;

    // Flags can only go above or below their boat.
    // These offsets leave clear space around the illustration.
    const aboveOffsets = [-5, -10, -15, -20, -25, -30, -35];
    const belowOffsets = [14, 19, 24, 29, 34, 39, 44];

    const movingItems = items.filter(item => !item.docked);

    const sortedItems = [...movingItems].sort((a, b) => {
        if (Math.abs(a.p.y - b.p.y) > 0.5) {
            return a.p.y - b.p.y;
        }

        return a.p.x - b.p.x;
    });

    for (const item of items) {
        item.flagOffsetX = 0;
        item.flagOffsetY = 0;
        item.flagVisible = false;
    }

    for (const item of sortedItems) {
        if (!item.destinationShort) continue;

        const candidates = [];

        for (const offsetY of aboveOffsets) {
            candidates.push(offsetY);
        }

        for (const offsetY of belowOffsets) {
            candidates.push(offsetY);
        }

        let chosen = null;
        let bestScore = Infinity;

        for (const offsetY of candidates) {
            const left =
                item.p.x - FERRY_FLAG_WIDTH / 2;

            const top =
                item.p.y - 8.2 + offsetY;

            const candidate = {
                left,
                right: left + FERRY_FLAG_WIDTH,
                top,
                bottom: top + FERRY_FLAG_HEIGHT
            };

            // Keep the entire flag and pole inside the map.
            if (
                candidate.left < MAP.left + 1 ||
                candidate.right > mapRight - 1 ||
                candidate.top - 1.2 < MAP.top + 1 ||
                candidate.bottom + 0.3 > mapBottom - 1
            ) {
                continue;
            }

            let overlapCount = 0;
            let overlapArea = 0;

            for (const existing of placed) {
                if (destinationFlagsOverlap(candidate, existing)) {
                    overlapCount++;
                }

                overlapArea +=
                    destinationFlagOverlapArea(
                        candidate,
                        existing
                    );
            }

            const score =
                overlapCount * 100000 +
                overlapArea * 1000 +
                Math.abs(offsetY);

            if (score < bestScore) {
                bestScore = score;
                chosen = {
                    x: 0,
                    y: offsetY,
                    ...candidate
                };
            }

            // A collision-free position is always preferred.
            if (overlapCount === 0) {
                break;
            }
        }

        // If neither above nor below fits, hide the flag.
        // Never put it over the boat as a fallback.
        if (!chosen) continue;

        item.flagOffsetX = chosen.x;
        item.flagOffsetY = chosen.y;
        item.flagVisible = true;

        placed.push(chosen);
    }
}


// ============================================================
// DOCKED VESSEL INDICATOR
// ============================================================

function drawDockedCircle(x, y) {
    ctx.setFillColor(color(C.black));

    ctx.fillEllipse(
        new Rect(x - 8.5, y - 8.5, 17, 17)
    );

    ctx.setFillColor(color(C.dockedGreen));

    ctx.fillEllipse(
        new Rect(x - 7.6, y - 7.6, 15.2, 15.2)
    );
}

// ============================================================
// COMPLETE FERRY ILLUSTRATION
// ============================================================

function drawPixelBoat(
    x,
    y,
    eastbound,
    boatColor,
    docked = false,
    vesselName = "",
    destinationShort = "",
    flagOffsetX = 0,
    flagOffsetY = 0
) {
    const direction = eastbound ? 1 : -1;

    const className = vesselClassForName(vesselName);
    const profile = ferryProfile(className);

    if (docked) {
        drawDockedCircle(x, y);
    } else {
        drawFerryWake(
            x,
            y,
            direction,
            profile.length
        );
    }

    drawFerryHull(
        x,
        y,
        profile,
        direction
    );

    drawFerryVehicleDeck(
        x,
        y,
        profile,
        direction
    );

    drawFerryPassengerDecks(
        x,
        y,
        profile,
        direction
    );

    drawFerryBridge(
        x,
        y,
        profile,
        direction
    );

    drawFerryStacks(
        x,
        y,
        profile,
        direction
    );

    drawFerryDetails(
        x,
        y,
        profile,
        direction
    );

    if (!docked) {
        drawVesselArrow(
            x,
            y + 1.2 * FERRY_VISUAL_SCALE,
            direction,
            profile.length
        );

        drawDestinationFlag(
            x,
            y,
            destinationShort,
            flagOffsetX,
            flagOffsetY
        );
    }
}

// ============================================================
// VESSEL SPEED AND TERMINAL STATUS
// ============================================================

function getVesselSpeed(vessel) {
    const fields = [
        "Speed",
        "VesselSpeed",
        "SpeedOverGround"
    ];

    for (const field of fields) {
        if (
            vessel[field] !== undefined &&
            vessel[field] !== null &&
            vessel[field] !== ""
        ) {
            const value = Number(vessel[field]);

            if (Number.isFinite(value)) {
                return value;
            }
        }
    }

    return null;
}

function localKm(lat, lon, referenceLat) {
    const kmPerDegreeLat = 111.32;

    const kmPerDegreeLon =
        111.32 * Math.cos(referenceLat * Math.PI / 180);

    return {
        x: lon * kmPerDegreeLon,
        y: lat * kmPerDegreeLat
    };
}

function distanceBetweenCoordinates(
    lat1,
    lon1,
    lat2,
    lon2
) {
    const referenceLat = (lat1 + lat2) / 2;

    const a = localKm(lat1, lon1, referenceLat);
    const b = localKm(lat2, lon2, referenceLat);

    const dx = a.x - b.x;
    const dy = a.y - b.y;

    return Math.sqrt(dx * dx + dy * dy);
}

function isStoppedAtTerminal(vessel, route) {
    const speed = getVesselSpeed(vessel);

    if (speed !== 0) return false;

    const lat = Number(vessel.Latitude);
    const lon = Number(vessel.Longitude);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon)
    ) {
        return false;
    }

    for (const terminalId of route.ids) {
        const terminal = TERMINALS[terminalId];

        const distance = distanceBetweenCoordinates(
            lat,
            lon,
            terminal.lat,
            terminal.lon
        );

        if (distance <= TERMINAL_STOP_RADIUS_KM) {
            return true;
        }
    }

    return false;
}

// ============================================================
// VESSEL POSITION VALIDATION
// ============================================================

function validateVesselPosition(vessel, route) {
    const lat = Number(vessel.Latitude);
    const lon = Number(vessel.Longitude);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon)
    ) {
        return {
            valid: false,
            reason: "invalid coordinates"
        };
    }

    if (
        lat < 46.5 ||
        lat > 49.0 ||
        lon < -125.0 ||
        lon > -121.0
    ) {
        return {
            valid: false,
            reason: "outside regional range"
        };
    }

    return {
        valid: true,
        distanceKm: null,
        ageMinutes: null
    };
}

// ============================================================
// DRAW ACTIVE VESSELS
// ============================================================

function drawVessels(vessels) {
    let activeCount = 0;

    const diagnostics = {
        received: vessels.length,
        explicitlyOutOfService: 0,
        unknownRoute: 0,
        rejected: 0,
        accepted: 0,
        docked: 0,
        classes: {}
    };

    const activeVessels = [];

    for (const vessel of vessels) {
        if (isExplicitlyFalse(vessel.InService)) {
            diagnostics.explicitlyOutOfService++;
            continue;
        }

        const route = routeForVessel(vessel);

        if (!route) {
            diagnostics.unknownRoute++;

            console.log(
                "VESSEL ROUTE NOT MATCHED: " +
                (vessel.VesselName || "Unknown") +
                " | departing=" +
                vessel.DepartingTerminalID +
                " | arriving=" +
                vessel.ArrivingTerminalID
            );

            continue;
        }

        const validation = validateVesselPosition(
            vessel,
            route
        );

        if (!validation.valid) {
            diagnostics.rejected++;

            console.log(
                "VESSEL REJECTED: " +
                (vessel.VesselName || "Unknown") +
                " — " +
                validation.reason
            );

            continue;
        }

        const lat = Number(vessel.Latitude);
        const lon = Number(vessel.Longitude);

        const p = mapPoint(lat, lon);

        const docked = isStoppedAtTerminal(
            vessel,
            route
        );

        const vesselName = vessel.VesselName || "";
        const className = vesselClassForName(vesselName);

        const arrivingTerminal = TERMINALS[
            Number(vessel.ArrivingTerminalID)
        ];

        const destinationShort = arrivingTerminal
            ? arrivingTerminal.short
            : "";

        activeVessels.push({
            p,
            docked,
            vesselName,
            className,
            eastbound: vesselEastbound(vessel),
            destinationShort
        });

        diagnostics.classes[className] =
            (diagnostics.classes[className] || 0) + 1;

        diagnostics.accepted++;

        if (docked) {
            diagnostics.docked++;
        }
    }

    positionDestinationFlags(activeVessels);

    for (const item of activeVessels) {
        drawPixelBoat(
            item.p.x,
            item.p.y,
            item.eastbound,
            C.white,
            item.docked,
            item.vesselName,
            item.flagVisible
                ? item.destinationShort
                : "",
            item.flagOffsetX,
            item.flagOffsetY
        );

        activeCount++;
    }

    console.log(
        "VESSEL VALIDATION: " +
        JSON.stringify(diagnostics)
    );

    return {
        count: activeCount,
        diagnostics
    };
}

// ============================================================
// MAP RENDER
// ============================================================

async function renderMap(data, cartoKey) {
    rect(0, 0, W, H, C.water);

    await drawMapBackground(cartoKey);


    drawRoutes();
    drawTerminals();

    const vesselInfo = drawVessels(data.vessels);
    
// MAP DATA ATTRIBUTION

// MAP DATA ATTRIBUTION — BOTTOM RIGHT

const creditWidth = 135;
const creditHeight = 11;

const creditX = MAP.left + MAP.width - creditWidth - 5;
const creditY = MAP.top + MAP.height - creditHeight;

roundedRect(
    creditX,
    creditY,
    creditWidth,
    creditHeight,
    C.forestDark,
    2
);

drawText(
    "© OpenStreetMap contributors  © CARTO",
    creditX + 3,
    creditY + 1,
    creditWidth - 6,
    7,
    6,
    "#FFFFFF",
    false,
    "right"
);
    return {
        image: ctx.getImage(),
        vesselCount: vesselInfo.count
    };
}

// ============================================================
// SYSTEM FONT
// ============================================================

function widgetFont(size, bold = false) {
    return bold
        ? Font.boldSystemFont(size)
        : Font.systemFont(size);
}

// ============================================================
// WIDGET TEXT HELPER
// ============================================================

function addText(
    stack,
    value,
    size,
    textColor,
    bold = false
) {
    const element = stack.addText(String(value));

    element.font = widgetFont(size, bold);
    element.textColor = color(textColor);
    element.lineLimit = 1;

    return element;
}

// ============================================================
// API ERROR DISPLAY HELPER
// ============================================================

function compactApiError(value) {
    return String(value || "Unknown error")
        .replace(/\s+/g, " ")
        .replace(/^VESSEL LOCATIONS\s*/i, "")
        .replace(/^TERMINAL SAILING SPACE\s*/i, "")
        .slice(0, 72);
}

// ============================================================
// ENDPOINT DIAGNOSTICS PANEL
// ============================================================

function addEndpointDiagnostics(parent, data) {
    if (data.status === "LIVE") {
        return;
    }

    parent.addSpacer(1);

    const diagnostics = parent.addStack();

    diagnostics.layoutVertically();

    diagnostics.setPadding(2, 3, 2, 3);

    diagnostics.backgroundColor = color(C.forestDark);
    diagnostics.cornerRadius = 4;

    const sourceLine = addText(
        diagnostics,
        "VESSELS " +
        (data.vesselsFresh ? "LIVE" : "CACHED") +
        "  •  TERMINALS " +
        (data.terminalsFresh ? "LIVE" : "CACHED"),
        4.2,
        C.arrow,
        true
    );

    sourceLine.lineLimit = 1;
    sourceLine.minimumScaleFactor = 0.5;

    if (data.vesselError) {
        const vesselErrorLine = addText(
            diagnostics,
            "V: " + compactApiError(data.vesselError),
            4.0,
            C.white,
            false
        );

        vesselErrorLine.lineLimit = 1;
        vesselErrorLine.minimumScaleFactor = 0.45;
    }

    if (data.terminalError) {
        const terminalErrorLine = addText(
            diagnostics,
            "T: " + compactApiError(data.terminalError),
            4.0,
            C.white,
            false
        );

        terminalErrorLine.lineLimit = 1;
        terminalErrorLine.minimumScaleFactor = 0.45;
    }
}

// ============================================================
// DIRECTION COLUMN
// ============================================================

function addDirectionColumn(parent, direction) {
    const column = parent.addStack();

    column.layoutVertically();
    column.centerAlignContent();

    column.setPadding(1, 0, 0, 0);

    const from = addText(
        column,
        direction.from.toUpperCase() + " →",
        5.7,
        C.muted,
        true
    );

    from.lineLimit = 1;

    const to = addText(
        column,
        direction.to.toUpperCase(),
        4.7,
        C.muted,
        true
    );

    to.lineLimit = 1;

    column.addSpacer(0);

    const time = addText(
        column,
        direction.text,
        9.6,
        direction.timeColor || C.white,
        true
    );

    time.lineLimit = 1;

    return column;
}

// ============================================================
// TWO-DIRECTION ROUTE CARD
// ============================================================

function addDepartureCard(parent, item, isLast) {
    const card = parent.addStack();

    card.layoutVertically();
    card.setPadding(2, 5, 2, 5);

    card.backgroundColor = color(C.forestDark);
    card.cornerRadius = 6;

    const routeName =
        item.short === "BI"
            ? "BAINBRIDGE ISLAND"
            : item.short === "BRE"
                ? "BREMERTON"
                : "KINGSTON";

    const heading = addText(
        card,
        routeName,
        6.8,
        C.white,
        true
    );

    heading.lineLimit = 1;

    card.addSpacer(1);

    const directions = card.addStack();

    directions.layoutHorizontally();
    directions.centerAlignContent();

    directions.addSpacer(2);

    const forward = addDirectionColumn(
        directions,
        item.forward
    );

    forward.size = new Size(49, 21);

    directions.addSpacer(3);

    const divider = directions.addStack();

    divider.size = new Size(1, 18);
    divider.backgroundColor = color("#476653");

    directions.addSpacer(5);

    const reverse = addDirectionColumn(
        directions,
        item.reverse
    );

    reverse.size = new Size(49, 21);

    if (!isLast) {
        parent.addSpacer(3);
    }
}

// ============================================================
// MAIN WIDGET
// ============================================================

async function main() {
    try {
        await resetApiKey();
        await resetCartoApiKey();

        const apiKey = await getApiKey();
        const cartoKey = await getCartoApiKey();

        const data = await loadData(apiKey);

const nearbyTerminal = await getNearbyTerminal();

console.log(
    "NOTIFICATION MONITOR: " +
    JSON.stringify(nearbyTerminal)
);

await checkFerryArrivals(data, nearbyTerminal);

const map = await renderMap(data, cartoKey);

        const widget = new ListWidget();

        widget.backgroundColor = color(C.background);

        widget.setPadding(
            OUTER_PADDING,
            OUTER_PADDING,
            OUTER_PADDING,
            OUTER_PADDING
        );

        const layout = widget.addStack();

        layout.layoutHorizontally();
        layout.centerAlignContent();
        layout.setPadding(0, 0, 0, 0);

        // LEFT: MAP

        const mapContainer = layout.addStack();

        mapContainer.size = new Size(
            MAP_IMAGE_WIDTH,
            MAP_IMAGE_HEIGHT
        );

        mapContainer.layoutVertically();
        mapContainer.backgroundColor = color(C.water);
        mapContainer.cornerRadius = 9;

        const mapImage = mapContainer.addImage(map.image);

        mapImage.imageSize = new Size(
            MAP_IMAGE_WIDTH,
            MAP_IMAGE_HEIGHT
        );

        mapImage.resizable = true;
        mapImage.cornerRadius = 9;

        layout.addSpacer(6);

        // RIGHT: DEPARTURES PANEL

        const right = layout.addStack();

        right.size = new Size(
            PANEL_WIDTH,
            PANEL_HEIGHT
        );

        right.layoutVertically();

        right.backgroundColor = color(C.forest);
        right.cornerRadius = 9;

        right.setPadding(7, 7, 7, 7);

        // HEADER

        const heading = right.addStack();

        heading.layoutHorizontally();
        heading.centerAlignContent();

        const title = addText(
            heading,
            "PUGET SOUND FERRY TRACKER",
            6.2,
            C.white,
            true
        );

        title.lineLimit = 1;

        right.addSpacer(2);

        const subtitle = addText(
            right,
            "NEXT SAILINGS",
            5.1,
            C.muted,
            true
        );

        subtitle.lineLimit = 1;

        right.addSpacer(4);

        // BOTH DIRECTIONS FOR ALL THREE ROUTES

        const departureInfo = buildDepartureInfo(data);

        for (let i = 0; i < departureInfo.length; i++) {
            addDepartureCard(
                right,
                departureInfo[i],
                i === departureInfo.length - 1
            );
        }

        // ENDPOINT DIAGNOSTICS

        addEndpointDiagnostics(right, data);

        right.addSpacer(1);

        // BOAT COUNT + UPDATE TIME

        const statusLine = right.addStack();

        statusLine.layoutHorizontally();
        statusLine.centerAlignContent();

        statusLine.setPadding(1, 2, 1, 2);

        const boatStatus = addText(
            statusLine,
            map.vesselCount + " BOATS",
            STATUS_FONT_SIZE,
            C.muted,
            true
        );

        boatStatus.lineLimit = 1;

        statusLine.addSpacer(2);

        const separator = addText(
            statusLine,
            "•",
            STATUS_FONT_SIZE,
            C.subdued,
            true
        );

        separator.lineLimit = 1;

        statusLine.addSpacer(2);

        const updateLabel =
            data.status === "LIVE"
                ? "LIVE "
                : data.status === "PARTIAL"
                    ? "PARTIAL "
                    : "CACHED ";

        const statusColor =
            data.status === "LIVE"
                ? C.muted
                : data.status === "PARTIAL"
                    ? C.arrow
                    : C.subdued;

        const updated = addText(
            statusLine,
            updateLabel + formatDeviceTime(data.timestamp),
            STATUS_FONT_SIZE,
            statusColor,
            true
        );

        updated.lineLimit = 1;
        updated.minimumScaleFactor = 0.7;

statusLine.addSpacer(1);

const attributionSeparator = addText(
    statusLine,
    "•",
    STATUS_FONT_SIZE,
    C.subdued,
    true
);

attributionSeparator.lineLimit = 1;

statusLine.addSpacer(1);

const attribution = addText(
    statusLine,
    "Data provided by WSDOT",
    STATUS_FONT_SIZE,
    C.muted,
    true
);

attribution.lineLimit = 1;
attribution.minimumScaleFactor = 0.69;

        // AUTOMATIC REFRESH

        widget.refreshAfterDate = new Date(
            Date.now() + REFRESH_MINUTES * 60 * 1000
        );

        return widget;

    } catch (error) {
        console.log("WSF Ferry Tracker: " + error);

        return errorWidget(
            error.message || error
        );
    }
}

// ============================================================
// ERROR WIDGET
// ============================================================

function errorWidget(error) {
    const widget = new ListWidget();

    widget.backgroundColor = color(C.background);

    widget.setPadding(10, 10, 10, 10);

    const panel = widget.addStack();

    panel.layoutVertically();
    panel.backgroundColor = color(C.forest);
    panel.cornerRadius = 10;

    panel.setPadding(10, 10, 10, 10);

    addText(
        panel,
        "WSF FERRY TRACKER",
        13,
        C.white,
        true
    );

    panel.addSpacer(6);

    const message = addText(
        panel,
        String(error),
        9,
        C.muted
    );

    message.lineLimit = 3;

    panel.addSpacer(8);

    const retry = panel.addText("↻ TAP TO RETRY");

    retry.font = widgetFont(10, true);
    retry.textColor = color(C.white);
    retry.url = runningScriptURL({
        refresh: Date.now()
    });

    widget.refreshAfterDate = new Date(
        Date.now() + 60000
    );

    return widget;
}

// ============================================================
// EXECUTION
// ============================================================

const widget = await main();

if (config.runsInWidget) {
    Script.setWidget(widget);
} else {
    await widget.presentMedium();
}

Script.complete();

// ============================================================
// END VERSION 7.23
// ============================================================