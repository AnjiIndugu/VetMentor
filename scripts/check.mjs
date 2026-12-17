import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const snapshotPath = join(root, 'tests', 'snapshots', 'legacy.json');
const requestedLegacyPath = join(root, 'legacy', 'VetMentor.html');
const currentLegacyPath = join(root, 'VetMentor.html.html');
const defaultPath = existsSync(requestedLegacyPath) ? requestedLegacyPath : currentLegacyPath;
const checkUrl = process.env.CHECK_URL || pathToFileURL(defaultPath).href;
const mode = process.argv[2];
const mainNavSelector = 'nav button, nav a, nav [role="tab"], nav [role="link"]';

if (!['capture', 'compare'].includes(mode)) {
  console.error('Usage: node scripts/check.mjs <capture|compare>');
  process.exit(2);
}

if (!process.env.CHECK_URL && !existsSync(defaultPath)) {
  throw new Error(`Could not find legacy app at ${requestedLegacyPath} or ${currentLegacyPath}`);
}

const normalize = (text) => text.replace(/\s+/g, ' ').trim();

async function textList(locator) {
  return (await locator.allInnerTexts()).map(normalize).filter(Boolean);
}

async function clickMainTab(page, label) {
  await page.locator(mainNavSelector).filter({ hasText: label }).first().click();
  await page.waitForTimeout(50);
}

async function collectLabels(page) {
  const main = await textList(page.locator(mainNavSelector));
  const subtabs = {};

  for (const label of main) {
    await clickMainTab(page, label);
    const subnav = label === 'Diseases'
      ? page.locator('#app .dzt button, #app .dzt a, #app .dzt [role="tab"]')
      : page.locator('#app .chips').first().locator('button, a, [role="tab"]');
    subtabs[label] = await textList(subnav);
  }

  return { main, subtabs };
}

async function collectData(page) {
  const data = await page.locator('#DATA').evaluate((node) => JSON.parse(node.textContent));
  const breeds = Object.fromEntries(
    Object.entries(data.breeds).map(([species, entry]) => [species, entry.rows.length]),
  );
  return {
    counts: {
      breeds,
      drugs: data.drugs.length,
      diseases: data.dis.length,
      vaccinationRows: data.vax.length,
      feeds: {
        base: data.feeds.length,
        extra: data.feedsX.length,
      },
      recipes: data.recipes.length,
    },
    dataHash: createHash('sha256')
      .update(await page.locator('#DATA').textContent(), 'utf8')
      .digest('hex'),
  };
}

async function captureRationBalance(page, modeLabel) {
  await page.getByRole('button', { name: /Start from a typical ration/i }).click();
  await page.locator('#rcs').selectOption({ label: 'Lactating' });
  await page.locator('#rbw').fill('400');
  await page.locator('#rmk').fill('10');
  await page.locator('#app button')
    .filter({ hasText: `Auto-balance (${modeLabel})` })
    .first()
    .click();
  return normalize(`${await page.locator('#rfbox').innerText()} ${await page.locator('#rfout').innerText()}`);
}

async function collectCalculatorOutputs(page) {
  const species = await page.locator('#DATA').evaluate((node) =>
    Object.keys(JSON.parse(node.textContent).breeds));
  const rationChecks = await page.evaluate((species) => Object.fromEntries(
    species.map((name) => [name, window.rationTestFor(name)]),
  ), species);
  if (Object.values(rationChecks).some((result) => result == null)) {
    throw new Error('A typical-ration check was not available for every species');
  }

  await clickMainTab(page, 'Rations');
  await page.locator('#app .chips').first().getByRole('button', { name: 'Formulate & test' }).click();
  await page.locator('#rbw').waitFor();
  const autoBalance = {
    lactatingCow: {
      bodyWeightKg: 400,
      milkKgPerDay: 10,
      myFeeds: await captureRationBalance(page, 'my feeds'),
      bestMix: await captureRationBalance(page, 'best mix'),
    },
  };

  await page.locator('#app .chips').first().getByRole('button', { name: 'Lab tests' }).click();
  await page.locator('#pa').waitFor();
  await page.locator('#pa').fill('9');
  await page.locator('#pb').fill('40');
  await page.locator('#pt').fill('18');
  const pearsonSquare = normalize(await page.locator('#po').innerText());

  await clickMainTab(page, 'Drugs');
  await page.locator('#app .chips').first().getByRole('button', { name: 'Dose helper' }).click();
  await page.locator('#dd').waitFor();
  const doseCases = await page.evaluate(() => {
    const data = JSON.parse(document.querySelector('#DATA').textContent);
    return data.drugs
      .map((drug, index) => ({ index, name: drug[1], doseText: drug[4] }))
      .filter((drug) => /\bDog\b/i.test(drug.doseText))
      .slice(0, 2);
  });
  if (doseCases.length !== 2) throw new Error('Could not find two dog-dose entries for the dose helper');
  const doseHelper = [];
  for (const drug of doseCases) {
    await page.locator('#dd').selectOption(String(drug.index));
    await page.locator('#dsx').selectOption('Dog');
    await page.locator('#dw').fill('20');
    await page.locator('#dcn').fill('5');
    doseHelper.push({
      drug: drug.name,
      species: 'Dog',
      weightKg: 20,
      concentrationMgPerMl: 5,
      result: normalize(await page.locator('#do').innerText()),
    });
  }

  await clickMainTab(page, 'Breeding');
  await page.locator('#app .chips').first().getByRole('button', { name: 'Cross simulator' }).click();
  await page.locator('#pa1').waitFor();
  await page.locator('#gbox .chips').first().getByRole('button', { name: 'Cattle', exact: true }).click();
  await page.locator('#pa1').selectOption('L:0');
  await page.locator('#pb1').selectOption('L:1');
  await page.getByRole('button', { name: /Run cross F1.*F3/ }).click();
  await page.waitForFunction(() => Boolean(document.querySelector('#gres')?.innerText.trim()));
  const breedingCross = {
    species: 'Cattle',
    parents: await page.locator('#DATA').evaluate((node) =>
      JSON.parse(node.textContent).breeds.Cattle.rows.slice(0, 2).map((row) => row[1])),
    result: normalize(await page.locator('#gres').innerText()),
  };

  await clickMainTab(page, 'Diseases');
  await page.locator('#dsi').fill('fever diarrhea');
  await page.waitForFunction(() => document.querySelectorAll('#dsr .dxr').length >= 10);
  const symptomSearch = {
    query: 'fever diarrhea',
    top10: await page.locator('#dsr .dxr').evaluateAll((nodes) =>
      nodes.slice(0, 10).map((node) => node.innerText.replace(/\s+/g, ' ').trim())),
  };
  if (symptomSearch.top10.length !== 10) {
    throw new Error(`Expected 10 symptom-search results, found ${symptomSearch.top10.length}`);
  }

  return {
    autoBalance,
    typicalRationChecks: rationChecks,
    pearsonSquare,
    doseHelper,
    breedingCross,
    symptomSearch,
    simulator: { skipped: 'Sim tab removed before the P2 baseline; omitted by user selection.' },
  };
}

async function verifyGuestPersistence(page) {
  await page.locator('#av').click();
  await page.getByRole('button', { name: 'Continue as Guest mode' }).click();
  await page.locator('nav button').filter({ hasText: 'Breeds' }).click();
  const saved = await page.evaluate(() => {
    ST.me = 'Guest-only check';
    save();
    return {
      state: localStorage.getItem('vm2'),
      lastPage: localStorage.getItem('vm-last'),
    };
  });
  if (saved.state !== null || saved.lastPage !== null) {
    throw new Error('Guest progress or last page was written to localStorage');
  }

  await page.reload({ waitUntil: 'load' });
  await page.locator('#DATA').waitFor({ state: 'attached' });
  await page.locator('#app button').first().waitFor();
  const state = await page.evaluate(() => ({
    name: ST.me || null,
    saved: localStorage.getItem('vm2'),
    lastPage: localStorage.getItem('vm-last'),
  }));
  if (state.name === 'Guest-only check' || state.saved !== null || state.lastPage !== null) {
    throw new Error('Guest progress survived an app reload');
  }
}

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  try {
    await page.goto(checkUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('#DATA').waitFor({ state: 'attached' });
    await page.locator(mainNavSelector).first().waitFor();
    const data = await collectData(page);
    const labels = await collectLabels(page);
    const outputs = await collectCalculatorOutputs(page);
    await verifyGuestPersistence(page);

    if (pageErrors.length) throw new Error(`Browser errors:\n${pageErrors.join('\n')}`);
    return {
      schemaVersion: 1,
      data,
      labels,
      outputs,
      note: 'Captured from the current 8-tab app. The removed Sim case is intentionally skipped.',
    };
  } finally {
    await browser.close();
  }
}

function isSubset(expected, actual, path = 'snapshot') {
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    if (!actual || typeof actual !== 'object' || Array.isArray(actual)) {
      return [`${path}: expected an object`];
    }
    return Object.entries(expected).flatMap(([key, value]) => (
      key in actual
        ? isSubset(value, actual[key], `${path}.${key}`)
        : [`${path}.${key}: missing`]
    ));
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || expected.length !== actual.length) {
      return [`${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`];
    }
    return expected.flatMap((value, index) => isSubset(value, actual[index], `${path}[${index}]`));
  }
  return expected === actual
    ? []
    : [`${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`];
}

function compareLabels(expected, actual) {
  const failures = [];
  for (const label of expected.main) {
    if (!actual.main.includes(label)) failures.push(`missing main tab label: ${label}`);
  }
  for (const [tab, labels] of Object.entries(expected.subtabs)) {
    const current = actual.subtabs[tab] || [];
    for (const label of labels) {
      if (!current.includes(label)) failures.push(`missing ${tab} sub-tab label: ${label}`);
    }
  }
  return failures;
}

async function compare() {
  if (!existsSync(snapshotPath)) {
    throw new Error(`Baseline snapshot is missing. Run "npm run check:capture" first (${snapshotPath})`);
  }
  const expected = JSON.parse(readFileSync(snapshotPath, 'utf8'));
  const actual = await capture();
  const failures = [
    ...isSubset(expected.data, actual.data, 'data'),
    ...compareLabels(expected.labels, actual.labels),
    ...isSubset(expected.outputs, actual.outputs, 'outputs'),
  ];

  if (failures.length) {
    console.error(`Check failed (${failures.length} differences):\n- ${failures.join('\n- ')}`);
    process.exitCode = 1;
    return;
  }
  console.log('VetMentor safety check passed: data, original labels, and calculator outputs match the baseline.');
}

if (mode === 'capture') {
  const snapshot = await capture();
  mkdirSync(dirname(snapshotPath), { recursive: true });
  writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`Captured baseline snapshot: ${snapshotPath}`);
} else {
  await compare();
}
