// Everything about the restaurant in one place. Swap these for the client's real details.
export const PLACE = {
  street: '214 Stone Street', city: 'Example City', phone: '(555) 010-0142', email: 'hello@tondello.example',
  hours: [['Monday to Thursday', '11:30 am to 10 pm'], ['Friday and Saturday', '11:30 am to 11 pm'], ['Sunday', '12 to 9 pm']] as const,
};
export const TIMES = ['12:00', '12:30', '13:00', '13:30', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];
export const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
