import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { endSession, getSession, startSession } from '../../utils/driver.js';
import { swipeScreen } from '../../utils/scroll.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../..');
const screenshotsDir = path.join(projectRoot, 'test-cases', 'screenshots', 'appium-mcp');

function ensureScreenshotsDir() {
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }
}

/**
 * Map "~id" or plain id to WebdriverIO accessibility id selector.
 * @param {string} selector
 */
function accSelector(selector) {
  const s = selector.trim();
  if (s.startsWith('~')) return s;
  return `~${s}`;
}

/**
 * Normalize selector for waits/taps: UiAutomator, XPath literals (// or (...)//), otherwise accessibility (~).
 * @param {string} selector
 */
function resolveMcpWaitSelector(selector) {
  const s = selector.trim();
  if (s.startsWith('android=')) return s;
  if (s.startsWith('//') || (s.startsWith('(') && s.includes('//'))) return s;
  return accSelector(s);
}

/**
 * Explicit wait until element is displayed — prefer over blind pause(...) for flaky UIs (Compose/WebView/splash).
 *
 * @param {import('webdriverio').Browser} driver
 * @param {string} selector accessibility id (~ implied), android= UiAutomator, or XPath (`//…` / union `(`…`//`).
 * @param {number} [timeout]
 */
async function waitForElement(driver, selector, timeout = 10000) {
  const resolved = resolveMcpWaitSelector(selector);
  const el = await driver.$(resolved);
  await el.waitForDisplayed({ timeout });
  return { resolved_selector: resolved };
}

/**
 * Tap if element appears within timeout — used for PIN keypad probing.
 *
 * @param {import('webdriverio').Browser} driver
 * @param {string} using WDIO selector (including android=… or //xpath)
 * @param {number} timeoutMs
 * @returns {Promise<boolean>}
 */
async function tryTapIfDisplayed(driver, using, timeoutMs) {
  const el = await driver.$(using);
  try {
    await el.waitForDisplayed({ timeout: timeoutMs });
    await el.click();
    await driver.pause(200);
    return true;
  } catch {
    return false;
  }
}

/** @returns {Promise<{ ok: true, summary: Record<string, unknown> }>} */
async function executeEnterPin(driver, args) {
  const pinRaw = typeof args?.pin === 'string' ? args.pin.replace(/\s/g, '') : '';
  if (!/^\d+$/.test(pinRaw) || pinRaw.length < 1) {
    throw new Error('enter_pin: pin must be a non-empty string of digits (e.g. "1234")');
  }

  const modalSel =
    trimNonEmptyString(args?.modal_wait_selector) ||
    trimNonEmptyString(args?.wait_for_modal_selector);
  const modalMs = Math.min(
    Math.floor(
      typeof args?.modal_wait_timeout_ms === 'number' && args.modal_wait_timeout_ms > 0
        ? args.modal_wait_timeout_ms
        : typeof args?.wait_timeout_ms === 'number' && args.wait_timeout_ms > 0
          ? args.wait_timeout_ms
          : 12000,
    ),
    120000,
  );
  if (modalSel) {
    await waitForElement(driver, modalSel, modalMs);
  }

  await driver.pause(280);

  const fieldTimeoutMs =
    typeof args?.field_timeout_ms === 'number' && args.field_timeout_ms > 0
      ? Math.min(Math.floor(args.field_timeout_ms), 60000)
      : DEFAULT_LOCATOR_TRY_MS;

  const fieldSpecs = {
    accessibility_id: args?.field_accessibility_id,
    resource_id: args?.field_resource_id,
    text: args?.field_text,
    content_desc: args?.field_content_desc,
    uiautomator: args?.field_uiautomator,
    xpath: args?.field_xpath,
  };
  const hasFieldHint =
    trimNonEmptyString(fieldSpecs.accessibility_id) ||
    trimNonEmptyString(fieldSpecs.resource_id) ||
    trimNonEmptyString(fieldSpecs.text) ||
    trimNonEmptyString(fieldSpecs.content_desc) ||
    trimNonEmptyString(fieldSpecs.uiautomator) ||
    trimNonEmptyString(fieldSpecs.xpath);

  /** @type {string[]} */
  const attempted = [];

  if (hasFieldHint) {
    try {
      const { element: fe, matched_tier, selector_used } =
        await findElementWithAiLocatorHierarchy(driver, fieldSpecs, fieldTimeoutMs);
      await fe.click();
      await fe.setValue(pinRaw);
      attempted.push('field_smart_locator_setValue');
      return {
        ok: true,
        summary: {
          strategies: attempted,
          matched_field_tier: matched_tier,
          field_selector_used: selector_used,
          pin_length: pinRaw.length,
        },
      };
    } catch {
      attempted.push('field_smart_locator_failed');
    }
  }

  const passField = await driver.$('//android.widget.EditText[@password="true"]');
  try {
    await passField.waitForDisplayed({ timeout: 3200 });
    await passField.click();
    await passField.setValue(pinRaw);
    attempted.push('password_edittext_setValue');
    return {
      ok: true,
      summary: { strategies: attempted, pin_length: pinRaw.length },
    };
  } catch {
    attempted.push('password_edittext_unavailable_or_hidden');
  }

  const anyEdit = await driver.$(
    'android=new UiSelector().className("android.widget.EditText")',
  );
  try {
    await anyEdit.waitForDisplayed({ timeout: 2200 });
    await anyEdit.click();
    await anyEdit.setValue(pinRaw);
    attempted.push('generic_edittext_setValue');
    return {
      ok: true,
      summary: { strategies: attempted, pin_length: pinRaw.length },
    };
  } catch {
    attempted.push('generic_edittext_unavailable');
  }

  /** @type {Array<{ digit_index: number, method: 'keypad_tap' | 'pressKeyCode', keycode?: number }>} */
  const perDigit = [];

  for (let i = 0; i < pinRaw.length; i += 1) {
    const digit = pinRaw[i];
    const waitMs = i === 0 ? 1800 : 900;
    const candidates = [
      `android=new UiSelector().text("${digit}").clickable(true)`,
      `//android.widget.TextView[@text="${digit}"]`,
      `//android.widget.Button[@text="${digit}"]`,
      `android=new UiSelector().className("android.widget.Button").text("${digit}")`,
      `android=new UiSelector().text("${digit}")`,
      `android=new UiSelector().description("${uiaEscapeJavaString(digit)}")`,
      `android=new UiSelector().descriptionContains("${uiaEscapeJavaString(digit)}")`,
    ];
    let tapped = false;
    for (const sel of candidates) {
      if (await tryTapIfDisplayed(driver, sel, waitMs)) {
        tapped = true;
        perDigit.push({ digit_index: i, method: 'keypad_tap' });
        break;
      }
    }
    if (!tapped) {
      const code = 7 + Number(digit);
      await driver.pressKeyCode(code);
      await driver.pause(260);
      perDigit.push({ digit_index: i, method: 'pressKeyCode', keycode: code });
    }
  }

  attempted.push('keypad_then_pressKeyCode_per_digit');
  return {
    ok: true,
    summary: {
      strategies: attempted,
      pin_length: pinRaw.length,
      per_digit: perDigit,
    },
  };
}

/**
 * Pull attributes from a single Android `<node …>` opening tag.
 * @param {string} tagInner
 */
function parseNodeAttributes(tagInner) {
  const attrs = {};
  const re = /([\w:-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(tagInner)) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

/**
 * @param {string} xml
 * @returns {{ visible_elements: Array<Record<string, unknown>>, clickable_elements: Array<Record<string, unknown>>, stats: Record<string, number> }}
 */
function extractVisibleElementsFromPageSource(xml) {
  /** @type {Array<Record<string, unknown>>} */
  const visible = [];

  const nodeRe = /<node\b([^>]*)>/g;
  let match;
  while ((match = nodeRe.exec(xml)) !== null) {
    const a = parseNodeAttributes(match[1]);
    const resourceId = a['resource-id'] ?? '';
    const text = a.text ?? '';
    const contentDesc = a['content-desc'] ?? '';
    const clickable = a.clickable === 'true';
    const enabled = a.enabled === 'true';
    const focusable = a.focusable === 'true';
    const checkable = a.checkable === 'true';
    const bounds = a.bounds ?? '';
    const className = a.class ?? '';
    const pkg = a.package ?? '';

    /** @type {string[]} */
    const accessibilityCandidates = [];
    if (resourceId) accessibilityCandidates.push(resourceId);
    if (contentDesc && !accessibilityCandidates.includes(contentDesc)) {
      accessibilityCandidates.push(contentDesc);
    }
    const idSuffix = resourceId.includes('/')
      ? resourceId.slice(resourceId.lastIndexOf('/') + 1)
      : '';
    if (idSuffix && !accessibilityCandidates.includes(idSuffix)) {
      accessibilityCandidates.push(idSuffix);
    }

    visible.push({
      resource_id: resourceId,
      text,
      content_desc: contentDesc,
      clickable,
      enabled,
      focusable,
      checkable,
      class: className,
      bounds,
      package: pkg,
      accessibility_candidates: accessibilityCandidates,
    });
  }

  const clickableRows = visible.filter((r) => r.clickable === true);
  const stats = {
    node_count: visible.length,
    clickable_count: clickableRows.length,
  };

  return { visible_elements: visible, clickable_elements: clickableRows, stats };
}

/**
 * Prefer clickable, labeled nodes first so agents see actionable controls at the top.
 * @param {Record<string, unknown>} a
 * @param {Record<string, unknown>} b
 */
function sortElementsForAgents(a, b) {
  const rank = (/** @type {Record<string, unknown>} */ r) => {
    let n = 0;
    if (r.clickable === true) n += 8;
    if (typeof r.text === 'string' && r.text.length > 0) n += 4;
    if (typeof r.resource_id === 'string' && r.resource_id.length > 0) n += 2;
    if (typeof r.content_desc === 'string' && r.content_desc.length > 0) n += 1;
    if (r.enabled === true) n += 0.5;
    return n;
  };
  return rank(b) - rank(a);
}

/** @param {unknown} v */
function trimNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0 ? v.trim() : '';
}

/**
 * Escape literals passed into UiSelector Java-string arguments.
 * @param {string} str
 */
function uiaEscapeJavaString(str) {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Normalize user-provided UiAutomator locator to WDIO/Appium `-android uiautomator` selector.
 * @param {string} s
 */
function normalizeAndroidLocatorString(s) {
  const t = s.trim();
  if (t.startsWith('android=')) return t;
  return `android=${t}`;
}

const DEFAULT_LOCATOR_TRY_MS = 5500;

/**
 * Try locators in AI-friendly fallback order:
 * accessibility id → resource-id → text (+ clickable/textContains) → content-desc (+ contains) → raw UiAutomator → XPath (last resort).
 *
 * @param {import('webdriverio').Browser} driver
 * @param {{
 *   accessibility_id?: string,
 *   resource_id?: string,
 *   text?: string,
 *   content_desc?: string,
 *   uiautomator?: string,
 *   xpath?: string,
 * }} specs
 * @param {number} [tryMs]
 */
async function findElementWithAiLocatorHierarchy(driver, specs, tryMs = DEFAULT_LOCATOR_TRY_MS) {
  const accessibilityId = trimNonEmptyString(specs.accessibility_id);
  const resourceId = trimNonEmptyString(specs.resource_id);
  const textVal = trimNonEmptyString(specs.text);
  const contentDesc = trimNonEmptyString(specs.content_desc);
  const uiaRaw = trimNonEmptyString(specs.uiautomator);
  const xpathRaw = trimNonEmptyString(specs.xpath);

  /** @type {Array<{ tier: string; selector: string }>} */
  const plan = [];

  if (accessibilityId) {
    plan.push({ tier: 'accessibility_id', selector: accSelector(accessibilityId) });
  }

  if (resourceId) {
    plan.push({
      tier: 'resource_id',
      selector: `android=new UiSelector().resourceId("${uiaEscapeJavaString(resourceId)}")`,
    });
  }

  if (textVal) {
    const escaped = uiaEscapeJavaString(textVal);
    plan.push({
      tier: 'text_clickable',
      selector: `android=new UiSelector().text("${escaped}").clickable(true)`,
    });
    plan.push({
      tier: 'text_exact',
      selector: `android=new UiSelector().text("${escaped}")`,
    });
    plan.push({
      tier: 'text_contains',
      selector: `android=new UiSelector().textContains("${escaped}")`,
    });
  }

  if (contentDesc) {
    const escaped = uiaEscapeJavaString(contentDesc);
    plan.push({
      tier: 'content_desc_exact',
      selector: `android=new UiSelector().description("${escaped}")`,
    });
    plan.push({
      tier: 'content_desc_contains',
      selector: `android=new UiSelector().descriptionContains("${escaped}")`,
    });
  }

  if (uiaRaw) {
    plan.push({ tier: 'uiautomator', selector: normalizeAndroidLocatorString(uiaRaw) });
  }

  if (xpathRaw) {
    plan.push({ tier: 'xpath', selector: xpathRaw });
  }

  if (plan.length === 0) {
    throw new Error(
      'tap_smart/set_value_smart: provide at least one locator (accessibility_id, resource_id, text, content_desc, uiautomator, or xpath)',
    );
  }

  /** @type {Array<{ tier: string; selector: string; message: string }>} */
  const failures = [];

  for (const { tier, selector } of plan) {
    try {
      const el = await driver.$(selector);
      await el.waitForDisplayed({ timeout: tryMs });
      return {
        element: el,
        matched_tier: tier,
        selector_used: selector,
        tiers_attempted_plan: plan.map((p) => p.tier),
      };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      failures.push({ tier, selector, message });
    }
  }

  const detail = failures
    .slice(0, 12)
    .map((f) => `${f.tier}: ${f.message.slice(0, 160)}`)
    .join('; ');
  throw new Error(
    `No matching element after locator hierarchy (${failures.length} failures). First errors: ${detail}`,
  );
}

/** Locator hints shared by tap_smart / set_value_smart MCP tools. */
const smartLocatorProps = {
  accessibility_id: {
    type: 'string',
    description: 'Priority 1: accessibility id (~ / contentDescription / resource mapping). No ~ prefix required.',
  },
  resource_id: {
    type: 'string',
    description:
      'Priority 2: full resource-id attribute, e.g. com.example:id/login_button',
  },
  text: {
    type: 'string',
    description:
      'Priority 3: exact visible node text — tries clickable text, plain text, then textContains.',
  },
  content_desc: {
    type: 'string',
    description:
      'Priority 4: content-desc — tries description exact, then descriptionContains.',
  },
  uiautomator: {
    type: 'string',
    description:
      'Priority 5: full UiAutomator selector (with or without android= prefix).',
  },
  xpath: {
    type: 'string',
    description:
      'Priority 6 last resort: XPath expression (Compose may vary; combine with get_visible_elements).',
  },
  timeout_ms: {
    type: 'number',
    description:
      `Per-locator-strategy timeout in ms while waiting for display (default ${DEFAULT_LOCATOR_TRY_MS}).`,
  },
};

const server = new Server(
  { name: 'appium-mobile-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'launch_app',
      description:
        'Start an Appium session and install/launch the Android app from the given APK path. Requires Appium running (default 127.0.0.1:4723).',
      inputSchema: {
        type: 'object',
        properties: {
          app_path: {
            type: 'string',
            description: 'Full path to the .apk file (Windows: C:\\\\apps\\\\app.apk)',
          },
        },
        required: ['app_path'],
      },
    },
    {
      name: 'login',
      description:
        'Fill username and password fields (accessibility IDs) and tap login. Uses ~selector style; pass id without ~ if preferred.',
      inputSchema: {
        type: 'object',
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
          username_accessibility_id: { type: 'string', default: 'username' },
          password_accessibility_id: { type: 'string', default: 'password' },
          login_button_accessibility_id: { type: 'string', default: 'login_button' },
        },
        required: ['username', 'password'],
      },
    },
    {
      name: 'tap',
      description:
        'Tap a single known selector (~ accessibility id or android= UiAutomator). For dynamic Compose UIs prefer tap_smart (multi-strategy locator fallbacks after get_visible_elements).',
      inputSchema: {
        type: 'object',
        properties: {
          selector: {
            type: 'string',
            description: 'Accessibility id (e.g. login_button or ~login_button) or android=uiautomator string',
          },
        },
        required: ['selector'],
      },
    },
    {
      name: 'tap_smart',
      description:
        'Tap using an AI-friendly locator fallback hierarchy: accessibility_id → resource_id → text (clickable + exact + contains) → content_desc (+ contains) → uiautomator → XPath. Pass whichever hints you know; first successful match wins. Pair with get_visible_elements for discovery.',
      inputSchema: {
        type: 'object',
        properties: { ...smartLocatorProps },
        anyOf: [
          { required: ['accessibility_id'] },
          { required: ['resource_id'] },
          { required: ['text'] },
          { required: ['content_desc'] },
          { required: ['uiautomator'] },
          { required: ['xpath'] },
        ],
      },
    },
    {
      name: 'set_value',
      description:
        'Clear and type into a field by ~ accessibility id only. The selector must be a real id from the hierarchy (use get_visible_elements). Do NOT invent labels like "PIN". For PIN modals with custom numeric keypads or no EditText, use enter_pin.',
      inputSchema: {
        type: 'object',
        properties: {
          selector: { type: 'string' },
          text: { type: 'string' },
        },
        required: ['selector', 'text'],
      },
    },
    {
      name: 'set_value_smart',
      description:
        'Focus and setValue via the same locator fallback chain as tap_smart. Pass real hints from get_visible_elements / Inspector. setValue often fails when the UI is only tappable digit buttons — use enter_pin for passcodes.',
      inputSchema: {
        type: 'object',
        properties: {
          input_text: {
            type: 'string',
            description: 'Text to send via setValue (clears/set per WebdriverIO + driver implementation).',
          },
          ...smartLocatorProps,
        },
        required: ['input_text'],
        anyOf: [
          { required: ['accessibility_id'] },
          { required: ['resource_id'] },
          { required: ['text'] },
          { required: ['content_desc'] },
          { required: ['uiautomator'] },
          { required: ['xpath'] },
        ],
      },
    },
    {
      name: 'scroll',
      description: 'Swipe the full screen (UiAutomator2 mobile: swipeGesture).',
      inputSchema: {
        type: 'object',
        properties: {
          direction: {
            type: 'string',
            enum: ['up', 'down', 'left', 'right'],
            default: 'down',
          },
          percent: { type: 'number', default: 0.75 },
        },
      },
    },
    {
      name: 'take_screenshot',
      description: 'Save a PNG under the project screenshots/ folder.',
      inputSchema: {
        type: 'object',
        properties: {
          filename: {
            type: 'string',
            description: 'e.g. login-result.png (no path separators)',
          },
        },
      },
    },
    {
      name: 'validate_text',
      description:
        'Read visible text from an element (name/label) and compare. Returns match true/false and actual text.',
      inputSchema: {
        type: 'object',
        properties: {
          selector: { type: 'string' },
          expected: { type: 'string' },
        },
        required: ['selector', 'expected'],
      },
    },
    {
      name: 'get_visible_elements',
      description:
        'Reads the accessibility / UI hierarchy from the focused app via getPageSource() and returns structured nodes: resource_id (often maps to accessibility id), text, content-desc, clickable, bounds, classes, and accessibility_candidates (~ selector hints). Requires an active session (launch_app first). Use before PIN flows to see digit buttons vs EditText; combine with enter_pin or tap_smart.',
      inputSchema: {
        type: 'object',
        properties: {
          compact: {
            type: 'boolean',
            description:
              'If true (default), only nodes that are clickable OR have non-empty text, resource-id, or content-desc.',
            default: true,
          },
          max_elements: {
            type: 'number',
            description: 'Hard cap after filtering/sorting (default 600). Raises limit if hierarchy is larger.',
            default: 600,
          },
          include_raw_xml_hint: {
            type: 'boolean',
            description: 'If true, include truncated raw XML snippet length in stats (does not embed full XML).',
            default: false,
          },
        },
      },
    },
    {
      name: 'wait_for_element',
      description:
        'Explicit wait intelligence: polls until selector matches something visible on screen (Webdriver waitForDisplayed). Use after navigation or before tap/set_value instead of fragile fixed pause(). Supports ~ accessibility id, android= UiAutomator, or XPath.',
      inputSchema: {
        type: 'object',
        properties: {
          selector: {
            type: 'string',
            description:
              '~ id (optional ~ prefix), android=new UiSelector()…, or XPath starting // or (// unions',
          },
          timeout_ms: {
            type: 'number',
            description: 'Maximum milliseconds to poll (default 10000).',
            default: 10000,
          },
        },
        required: ['selector'],
      },
    },
    {
      name: 'enter_pin',
      description:
        'Enter a numeric PIN on Android with the right strategy: optional wait for PIN modal, then (1) optional field_* smart locators + setValue, (2) secure/password EditText, (3) any visible EditText, (4) per-digit keypad taps with Android pressKeyCode (KEYCODE_0=7…9=16) fallback — matches Team Hub–style custom keypads. Do not use set_value with a fake ~PIN id. Pair with get_visible_elements to learn resource-id / text. After digits, tap Confirm in a separate tap_smart if your flow needs it.',
      inputSchema: {
        type: 'object',
        properties: {
          pin: {
            type: 'string',
            description: 'Digits only, e.g. "1234" (whitespace stripped).',
          },
          modal_wait_selector: {
            type: 'string',
            description:
              'Optional: wait until this element is visible first (~ id, android=, or XPath). Use after the PIN dialog opens.',
          },
          wait_for_modal_selector: {
            type: 'string',
            description: 'Alias of modal_wait_selector.',
          },
          modal_wait_timeout_ms: {
            type: 'number',
            description: 'Timeout for modal wait (default 12000, max 120000).',
            default: 12000,
          },
          wait_timeout_ms: {
            type: 'number',
            description: 'Alias of modal_wait_timeout_ms when modal_wait_selector is set.',
          },
          field_accessibility_id: {
            type: 'string',
            description: 'Optional: if PIN is typed into a known field, try this first (tap + setValue).',
          },
          field_resource_id: { type: 'string' },
          field_text: { type: 'string' },
          field_content_desc: { type: 'string' },
          field_uiautomator: { type: 'string' },
          field_xpath: { type: 'string' },
          field_timeout_ms: {
            type: 'number',
            description: `Timeout for field locator hierarchy (default ${DEFAULT_LOCATOR_TRY_MS}).`,
          },
        },
        required: ['pin'],
      },
    },
    {
      name: 'pause',
      description:
        'Wait for a fixed time in milliseconds (use sparingly; prefer wait_for_element or driver conditions when possible).',
      inputSchema: {
        type: 'object',
        properties: { ms: { type: 'number', default: 1000 } },
      },
    },
    {
      name: 'close_app',
      description: 'End the Appium session and close the app under test.',
      inputSchema: { type: 'object', properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'launch_app': {
        const appPath = /** @type {string} */ (args?.app_path);
        await startSession({ appPath });
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true, app_path: appPath }) }] };
      }
      case 'login': {
        const driver = getSession();
        const u =
          typeof args?.username === 'string' ? args.username : '';
        const p =
          typeof args?.password === 'string' ? args.password : '';
        const ua = typeof args?.username_accessibility_id === 'string'
          ? args.username_accessibility_id
          : 'username';
        const pa = typeof args?.password_accessibility_id === 'string'
          ? args.password_accessibility_id
          : 'password';
        const lb =
          typeof args?.login_button_accessibility_id === 'string'
            ? args.login_button_accessibility_id
            : 'login_button';

        await driver.$(accSelector(ua)).setValue(u);
        await driver.$(accSelector(pa)).setValue(p);
        await driver.$(accSelector(lb)).click();
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true }) }] };
      }
      case 'tap': {
        const selector = /** @type {string} */ (args?.selector);
        const driver = getSession();
        const el =
          selector.startsWith('android=') ? await driver.$(selector) : await driver.$(accSelector(selector));
        await el.click();
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true, selector }) }] };
      }
      case 'tap_smart': {
        const driver = getSession();
        const timeoutMs =
          typeof args?.timeout_ms === 'number' && args.timeout_ms > 0
            ? args.timeout_ms
            : DEFAULT_LOCATOR_TRY_MS;
        const specs = {
          accessibility_id: args?.accessibility_id,
          resource_id: args?.resource_id,
          text: args?.text,
          content_desc: args?.content_desc,
          uiautomator: args?.uiautomator,
          xpath: args?.xpath,
        };
        const { element: el, matched_tier, selector_used, tiers_attempted_plan } =
          await findElementWithAiLocatorHierarchy(driver, specs, timeoutMs);
        await el.click();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                ok: true,
                matched_tier,
                selector_used,
                tiers_attempted_plan,
              }),
            },
          ],
        };
      }
      case 'set_value': {
        const selector = /** @type {string} */ (args?.selector);
        const text = /** @type {string} */ (args?.text);
        const driver = getSession();
        await driver.$(accSelector(selector)).setValue(text);
        return {
          content: [{ type: 'text', text: JSON.stringify({ ok: true }) }],
        };
      }
      case 'set_value_smart': {
        const driver = getSession();
        const inputText =
          typeof args?.input_text === 'string' ? args.input_text : '';
        const timeoutMs =
          typeof args?.timeout_ms === 'number' && args.timeout_ms > 0
            ? args.timeout_ms
            : DEFAULT_LOCATOR_TRY_MS;
        const specs = {
          accessibility_id: args?.accessibility_id,
          resource_id: args?.resource_id,
          text: args?.text,
          content_desc: args?.content_desc,
          uiautomator: args?.uiautomator,
          xpath: args?.xpath,
        };
        const { element: el, matched_tier, selector_used, tiers_attempted_plan } =
          await findElementWithAiLocatorHierarchy(driver, specs, timeoutMs);
        await el.click();
        await el.setValue(inputText);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                ok: true,
                matched_tier,
                selector_used,
                tiers_attempted_plan,
              }),
            },
          ],
        };
      }
      case 'scroll': {
        const direction =
          args?.direction === 'up' ||
          args?.direction === 'down' ||
          args?.direction === 'left' ||
          args?.direction === 'right'
            ? args.direction
            : 'down';
        const percent =
          typeof args?.percent === 'number' ? args.percent : 0.75;
        await swipeScreen(direction, percent);
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true, direction }) }] };
      }
      case 'take_screenshot': {
        ensureScreenshotsDir();
        const driver = getSession();
        const fn =
          typeof args?.filename === 'string' && args.filename.length > 0
            ? args.filename.replace(/[/\\\\]/g, '_')
            : `shot-${Date.now()}.png`;
        const abs = path.join(screenshotsDir, fn);
        const buf = await driver.takeScreenshot();
        fs.writeFileSync(abs, Buffer.from(buf, 'base64'));
        return {
          content: [{ type: 'text', text: JSON.stringify({ ok: true, path: abs }) }],
        };
      }
      case 'validate_text': {
        const selector = /** @type {string} */ (args?.selector);
        const expected = /** @type {string} */ (args?.expected);
        const driver = getSession();
        const el = await driver.$(accSelector(selector));
        const actual = await el.getText();
        const match = actual.trim() === expected.trim();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ ok: match, expected, actual }),
            },
          ],
        };
      }
      case 'pause': {
        const ms = typeof args?.ms === 'number' ? args.ms : 1000;
        const driver = getSession();
        await driver.pause(ms);
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true, ms }) }] };
      }
      case 'wait_for_element': {
        const selectorRequested = typeof args?.selector === 'string' ? args.selector : '';
        let timeoutMs =
          typeof args?.timeout_ms === 'number' && args.timeout_ms > 0 ? args.timeout_ms : 10000;
        timeoutMs = Math.min(Math.floor(timeoutMs), 120000);
        const driver = getSession();
        const meta = await waitForElement(driver, selectorRequested, timeoutMs);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                ok: true,
                selector_requested: selectorRequested.trim(),
                ...meta,
                timeout_ms: timeoutMs,
              }),
            },
          ],
        };
      }
      case 'get_visible_elements': {
        const compact = args?.compact !== false;
        const maxElements =
          typeof args?.max_elements === 'number' && args.max_elements > 0
            ? Math.min(Math.floor(args.max_elements), 5000)
            : 600;
        const includeHint =
          typeof args?.include_raw_xml_hint === 'boolean'
            ? args.include_raw_xml_hint
            : false;

        const driver = getSession();
        const xml = await driver.getPageSource();

        const extracted = extractVisibleElementsFromPageSource(xml);
        const stats = { ...extracted.stats };
        let rows = extracted.visible_elements;

        if (compact) {
          const keep = (/** @type {Record<string, unknown>} */ r) =>
            r.clickable === true ||
            (typeof r.text === 'string' && r.text.length > 0) ||
            (typeof r.resource_id === 'string' && r.resource_id.length > 0) ||
            (typeof r.content_desc === 'string' && r.content_desc.length > 0);
          rows = rows.filter(keep);
          stats.after_compact_count = rows.length;
        }

        const sorted = [...rows].sort(sortElementsForAgents);
        const sortedClickable = sorted.filter((r) => r.clickable === true);

        const elementsOut = sorted.slice(0, maxElements);
        const clickableOut = sortedClickable.slice(0, maxElements);

        const payload = {
          ok: true,
          compact,
          stats: {
            ...stats,
            returned_elements: elementsOut.length,
            returned_clickable_sublist: clickableOut.length,
            truncated: sorted.length > maxElements,
          },
          elements: elementsOut,
          clickable_elements: clickableOut,
        };

        if (includeHint) {
          payload.stats.page_source_chars = xml.length;
        }

        return {
          content: [{ type: 'text', text: JSON.stringify(payload) }],
        };
      }
      case 'enter_pin': {
        const driver = getSession();
        const result = await executeEnterPin(driver, args ?? {});
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      case 'close_app': {
        await endSession();
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true }) }] };
      }
      default:
        return {
          content: [{ type: 'text', text: JSON.stringify({ error: `Unknown tool: ${name}` }) }],
          isError: true,
        };
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return {
      content: [{ type: 'text', text: JSON.stringify({ ok: false, error: message }) }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);


