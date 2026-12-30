/* BUSINESS CONTACTS — the ONE place for office numbers, contact hours and callback slots (v179).
 * Everything on the Canada pages reads from here: WhatsApp buttons, call links, both forms, the hours line and
 * the confirmation messages. region.js decides which office a visitor belongs to.
 *
 * When a number changes, edit it here AND in the JSON-LD block of index.html ("telephone"), so they stay the same.
 *
 * TO CONFIRM (Dec 2026): tuteeconnect.com lists +91 701-090-2329 for Chennai, not the number below.
 *   Dubai was changed to +971 50 208 8099 on 30 Dec 2026 (v180); tuteeconnect.com still lists +971 55 379 9068.
 *   Check that the new Dubai number is active on WhatsApp.
 *
 * weeklyDayOff: the teams work six days a week, but the day off has not been confirmed. Leave '' until it is; then
 *   write the day, e.g. 'Sunday', and the hours line everywhere becomes "… six days a week, closed on Sunday". */
window.TC_CONTACTS = {
  country: 'Canada',
  offices: {
    chennai: {
      city: 'Chennai', region: 'in', leadRegion: 'India',
      phone: '+91 73583 64959', whatsapp: '917358364959', phoneCode: '+91',
      hours: '10 AM–7 PM', zone: 'India time', weeklyDayOff: '',
      callbackHours: '10 AM–7 PM', callbackSlots: ['10 AM–1 PM', '1 PM–4 PM', '4 PM–7 PM']
    },
    dubai: {
      city: 'Dubai', region: 'ae', leadRegion: 'UAE',
      phone: '+971 50 208 8099', whatsapp: '971502088099', phoneCode: '+971',
      hours: '8:30 AM–5:30 PM', zone: 'Dubai time', weeklyDayOff: '',
      botim: '+971 50 208 8099', // Botim button (botim.js); remove this line to hide it
      callbackHours: '9 AM–5:30 PM', callbackSlots: ['9 AM–12 PM', '12 PM–3 PM', '3 PM–5:30 PM'] // UAE calls: never before 9 AM
    }
  }
};
