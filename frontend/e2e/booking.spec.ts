import { type APIRequestContext, expect, type Page, test } from '@playwright/test';

const PASSWORD = 'pass1234';
const apiUrl = 'http://localhost:4100/api/v1';

async function signIn(page: Page, username: string, path = '/login') {
  await page.goto(path);
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

async function chooseSlot(page: Page, search: string, title: string) {
  await page.getByLabel('Search open slots').fill(search);
  await page.getByRole('button', { name: new RegExp(`^${title}`) }).first().click();
}

/** Books a slot straight through the API as a different, newly registered student. */
async function takeSlotAsAnotherStudent(request: APIRequestContext, resourceId: string) {
  const username = `rival${Date.now()}`;
  const registration = await request.post(`${apiUrl}/auth/register`, {
    data: { username, name: 'Usman Raza', password: PASSWORD },
  });
  const { accessToken } = await registration.json();
  const booking = await request.post(`${apiUrl}/bookings`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { resourceId, reason: 'Routine check before exams' },
  });
  expect(booking.status()).toBe(201);
}

test('student1 signs in, books a slot and sees it in the list', async ({ page }) => {
  const reason = 'Tooth sensitive to cold drinks';
  await signIn(page, 'student1');
  await expect(page).toHaveURL('/dashboard');

  await chooseSlot(page, 'dental', 'Dental check-up');
  await page.getByLabel('Reason for your visit').fill(reason);
  await page.getByRole('button', { name: 'Request appointment' }).click();

  await expect(page.getByRole('status').filter({ hasText: 'Request sent' })).toBeVisible();
  const upcoming = page.getByRole('region', { name: 'Upcoming' });
  const booked = upcoming.getByRole('article').filter({ hasText: reason });
  await expect(booked.getByText('Awaiting confirmation')).toBeVisible();

  await page.reload();
  await expect(booked).toHaveCount(1);
});

test('a slot taken by someone else shows the API message and leaves the list unchanged', async ({ page, request }) => {
  const open = await request.get(`${apiUrl}/resources?q=skin&available=true&limit=1`);
  const slot = (await open.json()).data[0];
  await page.setViewportSize({ width: 390, height: 664 }); // the message must be in view on a phone too
  await signIn(page, 'student1', `/login?callbackUrl=${encodeURIComponent(`/dashboard?slot=${slot.id}`)}`);
  await page.getByLabel('Reason for your visit').fill('Rash on my left arm');

  await takeSlotAsAnotherStudent(request, slot.id);
  await page.getByRole('button', { name: 'Request appointment' }).click();

  const form = page.getByRole('form', { name: 'Book an appointment' });
  await expect(form.getByRole('alert')).toContainText('Slot already taken. Please choose another time.');
  await expect(form.getByRole('alert')).toBeInViewport();
  await expect(page.getByRole('article').filter({ hasText: 'Rash on my left arm' })).toHaveCount(0);
});

test('staff confirm a request and the student sees it', async ({ browser, request }) => {
  const username = `amna${Date.now()}`;
  const reason = 'Trouble sleeping before exams';
  const studentPage = await (await browser.newContext()).newPage();
  await studentPage.goto('/register');
  await studentPage.getByLabel('Full name').fill('Amna Siddiqui');
  await studentPage.getByLabel('Username').fill(username);
  await studentPage.getByLabel('Password').fill(PASSWORD);
  await studentPage.getByRole('button', { name: 'Create account' }).click();
  await expect(studentPage).toHaveURL('/dashboard');
  await chooseSlot(studentPage, 'counselling', 'One-to-one counselling');
  await studentPage.getByLabel('Reason for your visit').fill(reason);
  await studentPage.getByRole('button', { name: 'Request appointment' }).click();
  await expect(studentPage.getByText('Request sent')).toBeVisible();

  const staffPage = await (await browser.newContext()).newPage();
  await signIn(staffPage, 'staff1');
  await expect(staffPage).toHaveURL('/staff');
  const row = staffPage.getByRole('listitem').filter({ hasText: reason });
  await row.getByRole('button', { name: 'Confirm' }).click();
  await expect(row.getByText('Confirmed')).toBeVisible();

  await studentPage.reload();
  await expect(studentPage.getByRole('article').filter({ hasText: reason }).getByText('Confirmed')).toBeVisible();
  expect((await request.get('/api/staff/bookings')).status()).toBe(401);
});

test('protected pages and data check who is asking', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login?callbackUrl=%2Fdashboard');

  await signIn(page, 'student1');
  await expect(page).toHaveURL('/dashboard');
  await page.goto('/staff');
  await expect(page).toHaveURL('/access-denied');
  expect((await page.request.get('/api/staff/bookings')).status()).toBe(403);
});

test('an unknown slot shows the custom 404 page', async ({ page }) => {
  const response = await page.goto('/resources/64b7f0000000000000000000');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'We could not find that clinic slot' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Abdul Qayyum');
  await expect(page.getByRole('contentinfo')).toContainText('FA23-BCS-003');
});
