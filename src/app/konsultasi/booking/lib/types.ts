// 'retime' replaces 'confirm' when the chosen time was taken while the customer was booking.
export type BookingStep = 'schedule' | 'details' | 'confirm' | 'retime';

export type BookingForm = {
  packageId: string; // '' | 'starter' | 'family' | 'comprehensive'
  date: string;      // 'YYYY-MM-DD' from getSelectableDates
  timeSlot: string;  // 'HH:mm' from getSlotsForDate
  name: string;
  email: string;
  phone: string;
  topic: string;     // free-text "what do you want to consult about"
};

export const EMPTY_BOOKING: BookingForm = {
  packageId: '',
  date: '',
  timeSlot: '',
  name: '',
  email: '',
  phone: '',
  topic: '',
};
