import { expect, type Page } from '@playwright/test';

export const file = (name: string, size = 4096) => ({ name, mimeType: name.endsWith('pdf') ? 'application/pdf' : 'image/jpeg', buffer: Buffer.alloc(size, 1) });
export const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click();
export const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });
export const onTab = (page: Page, name: string) => expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
export const f = (page: Page, key: string) => page.locator(`[data-field="${key}"]`);
export const pick = (page: Page, key: string, option: string) => f(page, key).getByRole('radio', { name: option, exact: true }).check();
export const upload = (page: Page, key: string, name = 'proof.pdf', size?: number) => f(page, key).setInputFiles(file(name, size));
const captcha = async (page: Page) => f(page, 'captcha').fill(await page.getByTestId('demo-captcha').innerText());
const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getDate(), d.getMonth() + 1].map((x) => String(x).padStart(2, '0')).join('/') + `/${d.getFullYear()}`; };
export { day };

export interface Who { pan?: string; state?: string; district?: string; email?: string; mobile?: string }

export async function partA(page: Page, { pan = 'ABCPD1234E', state = 'Tamil Nadu', district = 'Chennai', email = 'asha@example.com', mobile = '9876543210' }: Who = {}) {
  await page.goto('/registration/new');
  await f(page, 'iam').selectOption('Taxpayer');
  await f(page, 'state').selectOption(state);
  await f(page, 'district').selectOption(district);
  await f(page, 'legalName').fill('ASHA DEMO');
  await f(page, 'pan').fill(pan);
  await f(page, 'email').fill(email);
  await f(page, 'mobile').fill(mobile);
  await captcha(page);
  await click(page, 'Proceed');
  const existing = page.getByText('You already have above registrations');
  await expect(existing.or(page.getByRole('heading', { name: 'Verify OTP' }))).toBeVisible();
  if (await existing.isVisible()) await click(page, 'Proceed');
  await f(page, 'mobileOtp').fill('123456');
  await f(page, 'emailOtp').fill('654321');
  await click(page, 'Proceed');
  const trn = await page.getByTestId('trn').innerText();
  await click(page, 'Proceed');
  return trn;
}

export async function login(page: Page, trn: string, email = 'asha@example.com', path = '/registration/new?mode=trn') {
  await page.goto(path);
  await f(page, 'trn').fill(trn);
  await f(page, 'email').fill(email);
  await captcha(page);
  await click(page, 'Proceed');
  await f(page, 'otp').fill('112233');
  await click(page, 'Proceed');
  await expect(page.getByTestId('status')).toContainText('Draft');
}

export async function begin(page: Page, who: Who = {}) {
  const trn = await partA(page, who);
  await login(page, trn, who.email);
  await click(page, 'Edit');
  return trn;
}

export async function business(page: Page, constitution = 'Proprietorship', { rules = true } = {}) {
  await f(page, 'tradeName').fill('ASHA TRADERS');
  await f(page, 'constitution').selectOption(constitution);
  if (rules) { await pick(page, 'rule14a', 'No'); await pick(page, 'rule14b', 'No'); }
  await f(page, 'reason').selectOption('Crossing the Threshold');
  await f(page, 'commencementDate').fill('01/04/2025');
  await f(page, 'liabilityDate').fill('01/05/2025');
  if (constitution !== 'Proprietorship') { await f(page, 'proofType').selectOption({ index: 1 }); await upload(page, 'proofFile'); }
}

export async function address(page: Page, pin = '600001') {
  await f(page, 'pin').fill(pin);
  await expect(f(page, 'road')).toBeEnabled();
  await f(page, 'locality').fill('George Town');
  await f(page, 'road').fill('Rajaji Salai');
  await f(page, 'building').fill('12');
}

export async function person(page: Page, first = 'ASHA', pan = 'ABCPD1234E') {
  await f(page, 'firstName').fill(first);
  await f(page, 'fatherFirstName').fill('RAVI');
  await f(page, 'dob').fill('05/06/1988');
  await f(page, 'mobile').fill('9876543210');
  await f(page, 'email').fill('asha@example.com');
  await pick(page, 'gender', 'Female');
  await f(page, 'designation').fill('Proprietor');
  await f(page, 'pan').fill(pan);
  await address(page);
  await upload(page, 'photo', 'photo.jpg');
}

/** Adds one promoter who is also the primary signatory; ends on Authorized Representative. */
export async function people(page: Page, extra?: () => Promise<void>) {
  await onTab(page, 'Promoter / Partners');
  await person(page);
  await extra?.();
  await f(page, 'alsoSignatory').check();
  await click(page, 'Save & Continue');
  await expect(page.getByRole('alert')).toContainText('saved successfully');
  await click(page, 'Continue');
  await onTab(page, 'Authorized Signatory');
  await click(page, 'Edit ASHA');
  await f(page, 'primary').check();
  await f(page, 'proofType').selectOption('Letter of Authorisation');
  await upload(page, 'proofFile');
  await click(page, 'Save & Continue');
  await click(page, 'Continue');
  await onTab(page, 'Authorized Representative');
}

export async function principal(page: Page, more = false) {
  await address(page);
  await f(page, 'possession').selectOption('Own');
  await f(page, 'proofType').selectOption('Electricity Bill');
  await upload(page, 'proofFile');
  await f(page, 'activities').getByRole('checkbox', { name: 'Retail Business' }).check();
  if (more) await f(page, 'hasAdditional').check();
  await click(page, 'Save & Continue');
}

export async function goods(page: Page, code = '6105') {
  await page.getByLabel('Search HSN Chapter by Name or Code').fill(code);
  await page.getByRole('option').first().click();
}

/** From the representative tab to Verification with the shortest valid answers. */
export async function rest(page: Page) {
  await click(page, 'Save & Continue');
  await onTab(page, 'Principal Place of Business');
  await principal(page);
  await click(page, 'Continue');
  await onTab(page, 'Goods and Services');
  await goods(page);
  await click(page, 'Save & Continue');
  await onTab(page, 'Bank Accounts');
  await click(page, 'Continue');
  await onTab(page, 'State Specific Information');
  await click(page, 'Save & Continue');
}
export async function aadhaarYes(page: Page) {
  await onTab(page, 'Aadhaar Authentication');
  await click(page, 'Save & Continue');
  await page.getByRole('dialog').getByRole('button', { name: 'OK' }).click();
}
export async function verify(page: Page, way: 'DSC' | 'EVC') {
  await onTab(page, 'Verification');
  await f(page, 'agree').check();
  await f(page, 'signatory').selectOption({ index: 1 });
  await f(page, 'place').fill('Chennai');
  await click(page, `Submit with ${way}`);
}
export async function evc(page: Page) {
  await f(page, 'otp').fill('445566');
  await click(page, 'Validate OTP');
  await expect(page.getByText('Thank you for submission.')).toBeVisible();
}
