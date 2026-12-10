// Single source of wedding details, shared by the invitation (App.tsx) and the admin page (Admin.tsx).
export const INVITATION = {
  couple: {
    bride: 'Sahani',
    groom: 'Hasith',
  },
  family: {
    bride: "Daughter of Mr. & Mrs. Wijerathne",
    groom: "Son of Mr. & Mrs. Jayasinghe",
  },
  date: {
    displayNumeric: '13 . 01 . 2027',
    displayLong: 'Wednesday, 13th January 2027',
    countdownTarget: '2027-01-13T09:30:00+05:30',
    countdownCaption: 'Wednesday, 13th January 2027',
  },
  time: {
    start: '9.30 AM',
    end: '4.00 PM',
    poruwa: '9.30 AM',
  },
  venue: {
    name: 'Nethmi Hotel & Banquet',
    city: 'Divulapitiya',
    mapQuery: 'Nethmi Hotel and Banquet, Divulapitiya, Sri Lanka',
    googleMapsLink: 'https://share.google/tofCJlPylQ6BL3g8o',
  },
  contacts: [
    { name: 'Sahani', display: '076 589 9695', tel: '+94765899695' },
    { name: 'Hasith', display: '077 071 2099', tel: '+94770712099' },
  ],
} as const;

// Google Apps Script web app URL (see google-apps-script/Code.gs).
export const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxFlunmuzJzZ8wr8vHsBPAnfrKv5eU2ha0Y79Bgq4nDr4n0cyZfVVTMD-H2RRIXB7oXRQ/exec';
