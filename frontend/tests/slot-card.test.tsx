import { render, screen } from '@testing-library/react';
import { SlotCard } from '@/components/slots/slot-card';
import { slot } from './helpers';

describe('SlotCard', () => {
  it('shows the clinician, campus time and availability of an open slot', () => {
    render(<SlotCard slot={slot} />);

    expect(screen.getByText('Dr. Omar Malik')).toBeInTheDocument();
    expect(screen.getByText('10:30')).toHaveTextContent('10:30 am');
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', `/resources/${slot.id}`);
  });

  it('shows how many places are left in a group session', () => {
    render(<SlotCard slot={{ ...slot, capacity: 12, available: 4 }} />);
    expect(screen.getByText('4 of 12 places left')).toBeInTheDocument();
  });

  it('says when a slot is fully booked', () => {
    render(<SlotCard slot={{ ...slot, available: 0 }} />);
    expect(screen.getByText('Fully booked')).toBeInTheDocument();
    expect(screen.queryByText('Available')).not.toBeInTheDocument();
  });
});
