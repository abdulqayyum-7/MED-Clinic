import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

// Every run uses its own database, which is dropped at the end.
const database = `med_clinic_test_${process.pid}_${Date.now()}`;
const server = process.env.TEST_MONGODB_SERVER ?? 'mongodb://127.0.0.1:27017';
process.env.MONGODB_URI = `${server}/${database}`;
process.env.LOG_LEVEL = 'silent';

const { default: app } = await import('../src/app.js');
const { connectDatabase } = await import('../src/lib/database.js');
const { ClinicSlot } = await import('../src/models/clinic-slot.js');

const api = request(app);
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const reason = 'Persistent headache since Monday';
let student;
let otherStudent;
let staff;
let nextHour = 0;

const newSlot = (overrides = {}) => {
  nextHour += 1;
  const startsAt = new Date(Date.now() + 60 * 86_400_000 + nextHour * 3_600_000);
  return ClinicSlot.create({
    title: 'General consultation',
    description: 'A visit with the campus doctor.',
    clinician: 'Dr. Test Clinician',
    specialty: 'General Medicine',
    location: 'Room 1',
    startsAt,
    endsAt: new Date(startsAt.getTime() + 1_200_000),
    capacity: 1,
    ...overrides,
  });
};
const book = (token, slot, body = {}) =>
  api.post('/api/v1/bookings').set(bearer(token)).send({ resourceId: String(slot._id), reason, ...body });

before(async () => {
  await connectDatabase();
  const signIn = (username) =>
    api.post('/api/v1/auth/login').send({ username, password: 'pass1234' });
  const [studentLogin, staffLogin, registration] = await Promise.all([
    signIn('student1'),
    signIn('staff1'),
    api.post('/api/v1/auth/register').send({ username: 'hamza', name: 'Hamza Tariq', password: 'pass1234' }),
  ]);
  student = studentLogin.body.accessToken;
  staff = staffLogin.body.accessToken;
  otherStudent = registration.body.accessToken;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('login returns an access token and the user with their role', async () => {
  const { status, body } = await api
    .post('/api/v1/auth/login')
    .send({ username: 'staff1', password: 'pass1234' });
  assert.equal(status, 200);
  assert.ok(body.accessToken);
  assert.equal(body.user.role, 'staff');
  assert.equal(body.user.passwordHash, undefined);
});

test('login rejects a wrong password with 401 and an empty body with 422', async () => {
  const wrong = await api.post('/api/v1/auth/login').send({ username: 'student1', password: 'nope' });
  assert.equal(wrong.status, 401);
  const empty = await api.post('/api/v1/auth/login').send({});
  assert.equal(empty.status, 422);
  assert.equal(empty.body.error.details.username, 'Enter your username.');
});

test('registration cannot create a staff account or reuse a username', async () => {
  const input = { username: 'mallory', name: 'Mallory', password: 'pass1234', role: 'staff' };
  const created = await api.post('/api/v1/auth/register').send(input);
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'student');
  assert.equal((await api.post('/api/v1/auth/register').send(input)).status, 409);
});

test('resources are public, paginated and searchable', async () => {
  const first = await api.get('/api/v1/resources?page=1&limit=5');
  assert.equal(first.status, 200);
  assert.equal(first.body.data.length, 5);
  assert.deepEqual(Object.keys(first.body.meta), ['page', 'limit', 'total', 'totalPages']);

  const second = await api.get('/api/v1/resources?page=2&limit=5');
  assert.notEqual(first.body.data[0].id, second.body.data[0].id);

  const search = await api.get('/api/v1/resources?q=dental');
  assert.ok(search.body.data.length > 0);
  assert.ok(search.body.data.every((slot) => slot.specialty === 'Dentistry'));

  assert.equal((await api.get('/api/v1/resources?q=.*(')).body.meta.total, 0);
  assert.equal((await api.get('/api/v1/resources?page=0')).status, 422);
});

test('an unknown or malformed resource id returns 404', async () => {
  assert.equal((await api.get('/api/v1/resources/64b7f0000000000000000000')).status, 404);
  assert.equal((await api.get('/api/v1/resources/not-an-id')).status, 404);
});

test('booking requires a signed-in student and valid input', async () => {
  const slot = await newSlot();
  assert.equal((await api.post('/api/v1/bookings').send({})).status, 401);
  assert.equal((await book('not-a-token', slot)).status, 401);
  assert.equal((await book(staff, slot)).status, 403);

  const invalid = await api.post('/api/v1/bookings').set(bearer(student)).send({});
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys(invalid.body.error.details), ['resourceId', 'reason']);

  const past = await newSlot({ startsAt: new Date(Date.now() - 60_000), endsAt: new Date() });
  assert.equal((await book(student, past)).status, 422);
});

test('a booked slot returns 409 to the next student', async () => {
  const slot = await newSlot();
  const created = await book(student, slot);
  assert.equal(created.status, 201);
  assert.equal(created.body.data.status, 'pending');
  assert.equal(created.body.data.resource.available, 0);

  const taken = await book(otherStudent, slot);
  assert.equal(taken.status, 409);
  assert.equal(taken.body.error.code, 'SLOT_TAKEN');
  assert.match(taken.body.error.message, /^Slot already taken/);
});

test('simultaneous requests for the last place produce exactly one booking', async () => {
  const slot = await newSlot();
  const results = await Promise.all([book(student, slot), book(otherStudent, slot)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [201, 409]);
  assert.equal((await ClinicSlot.findById(slot._id)).bookedCount, 1);
});

test('one student cannot hold two places in the same slot', async () => {
  const slot = await newSlot({ capacity: 5 });
  const results = await Promise.all([book(student, slot), book(student, slot), book(student, slot)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [201, 409, 409]);
  assert.equal((await ClinicSlot.findById(slot._id)).bookedCount, 1);
});

test('students see and cancel only their own bookings, which frees the place', async () => {
  const slot = await newSlot();
  const { id } = (await book(student, slot)).body.data;

  const own = await api.get('/api/v1/bookings/mine').set(bearer(student));
  assert.ok(own.body.data.some((booking) => booking.id === id));
  const others = await api.get('/api/v1/bookings/mine').set(bearer(otherStudent));
  assert.ok(!others.body.data.some((booking) => booking.id === id));

  const cancel = (token) => api.post(`/api/v1/bookings/${id}/cancel`).set(bearer(token));
  assert.equal((await cancel(otherStudent)).status, 404);
  assert.equal((await cancel(student)).body.data.status, 'cancelled');
  assert.equal((await cancel(student)).status, 409);
  assert.equal((await book(otherStudent, slot)).status, 201);
});

test('status is staff-only and moves forward only', async () => {
  const slot = await newSlot();
  const { id } = (await book(student, slot)).body.data;
  const patch = (token, status) =>
    api.patch(`/api/v1/bookings/${id}/status`).set(bearer(token)).send({ status });

  assert.equal((await patch(student, 'confirmed')).status, 403);
  assert.equal((await patch(staff, 'completed')).status, 409);
  assert.equal((await patch(staff, 'confirmed')).body.data.status, 'confirmed');
  assert.equal((await patch(staff, 'pending')).status, 409);
  assert.equal((await patch(staff, 'completed')).body.data.status, 'completed');
  assert.equal((await patch(staff, 'cancelled')).status, 409);
  assert.equal((await patch(staff, 'unknown')).status, 422);
});

test('staff manage slots, and booked slots are protected', async () => {
  const startsAt = new Date(Date.now() + 90 * 86_400_000);
  const input = {
    title: 'Travel health advice',
    description: 'Vaccines and advice before you travel.',
    clinician: 'Dr. Sara Ahmed',
    specialty: 'General Medicine',
    location: 'Room 101',
    startsAt,
    endsAt: new Date(startsAt.getTime() + 1_800_000),
    capacity: 2,
  };
  const create = (token, body) => api.post('/api/v1/resources').set(bearer(token)).send(body);

  assert.equal((await create(student, input)).status, 403);
  assert.equal((await create(staff, { ...input, endsAt: startsAt })).status, 422);
  const created = await create(staff, input);
  assert.equal(created.status, 201);
  assert.equal((await create(staff, input)).status, 409);

  const url = `/api/v1/resources/${created.body.data.id}`;
  await book(student, { _id: created.body.data.id });
  await book(otherStudent, { _id: created.body.data.id });
  assert.equal((await api.patch(url).set(bearer(staff)).send({ capacity: 1 })).status, 409);
  assert.equal((await api.patch(url).set(bearer(staff)).send({ capacity: 3 })).body.data.available, 1);
  assert.equal((await api.delete(url).set(bearer(staff))).status, 409);

  const nested = await api.get(`${url}/bookings`).set(bearer(staff));
  assert.equal(nested.body.meta.total, 2);
  for (const booking of nested.body.data) {
    await api.patch(`/api/v1/bookings/${booking.id}/status`).set(bearer(staff)).send({ status: 'cancelled' });
  }
  assert.equal((await api.delete(url).set(bearer(staff))).status, 204);
  assert.equal((await api.get(url)).status, 404);
});

test('health reports the database, and the correlation ID is echoed', async () => {
  const { status, body, headers } = await api
    .get('/api/v1/health')
    .set('x-correlation-id', 'trace-123');
  assert.equal(status, 200);
  assert.equal(body.dependencies.database, 'up');
  assert.equal(headers['x-correlation-id'], 'trace-123');

  const unsafe = await api.get('/api/v1/health').set('x-correlation-id', 'bad value{}');
  assert.match(unsafe.headers['x-correlation-id'], /^[0-9a-f-]{36}$/);
});
