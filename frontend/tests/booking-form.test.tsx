import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppointmentList } from '@/components/appointments/appointment-list';
import { BookingForm } from '@/components/appointments/booking-form';
import { appointment, mockApi, renderWithQueries, slot } from './helpers';

const openSlots = () => ({
  status: 200,
  body: { data: [slot], meta: { page: 1, limit: 5, total: 1, totalPages: 1 } },
});
const conflict = {
  status: 409,
  body: { error: { code: 'SLOT_TAKEN', message: 'Slot already taken. Please choose another time.' } },
};
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Request appointment' }));

describe('BookingForm', () => {
  it('shows validation messages for empty input and sends nothing', async () => {
    const fetchMock = mockApi({ 'GET /api/resources': openSlots });
    renderWithQueries(<BookingForm />);

    await submit();

    expect(screen.getByText('Choose a clinic slot.')).toBeInTheDocument();
    expect(screen.getByText('Tell us the reason for your visit in a few words.')).toBeInTheDocument();
    expect(screen.getByLabelText('Reason for your visit')).toBeInvalid();
    expect(fetchMock.mock.calls.every(([, init]) => (init?.method ?? 'GET') === 'GET')).toBe(true);
  });

  it('lists the booking at once, then rolls it back and shows the API message on a 409', async () => {
    let refuse = () => {};
    const held = new Promise<typeof conflict>((resolve) => {
      refuse = () => resolve(conflict);
    });
    mockApi({
      'GET /api/resources': openSlots,
      'GET /api/bookings': () => ({ status: 200, body: { data: [appointment] } }),
      'POST /api/bookings': () => held,
    });
    renderWithQueries(
      <>
        <BookingForm initialSlot={slot} />
        <AppointmentList />
      </>,
    );
    const upcoming = await screen.findByRole('region', { name: 'Upcoming' });

    await userEvent.type(screen.getByLabelText('Reason for your visit'), 'Tooth pain since Friday');
    await submit();

    // The API has not answered yet, but the booking is already listed.
    expect(await within(upcoming).findByText('Dental check-up')).toBeInTheDocument();
    expect(within(upcoming).getByText('Sending request')).toBeInTheDocument();

    refuse();

    expect(await screen.findByRole('alert')).toHaveTextContent('Slot already taken. Please choose another time.');
    await waitFor(() => expect(within(upcoming).queryByText('Dental check-up')).not.toBeInTheDocument());
    expect(within(upcoming).getByText('Sports injury assessment')).toBeInTheDocument();
    expect(screen.getByLabelText('Reason for your visit')).toHaveValue('Tooth pain since Friday');
  });
});
