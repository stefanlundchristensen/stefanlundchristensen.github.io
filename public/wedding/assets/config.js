/* Public configuration. Everything here is visible to visitors: never put passwords or keys in it. */
window.WEDDING_CONFIG = {
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycby15PFP8IOVmv4PmnqF_bdkjWoPy_SmeQZ6gbqtM49GPeg7H4aKH3I4cDYBPImEyGo_Rw/exec', // Web app URL from Google Apps Script: https://script.google.com/macros/s/…/exec
  rsvpOpen: true, // set to true once a test answer has landed in the Google Sheet
  deadlineText: 'Svar senest 6. januar 2027.',
  wishesEndpoint: 'https://script.google.com/macros/s/AKfycbxjHrDnkCpAbsQHo_FWVrCKMnS96WaIgSb9owVTN1YEAHQfUo2DxhDi6Je1UEi2GITI/exec', // Web app URL of wedding-tools/wishes-apps-script.gs. Shows the "Reservér" buttons on the wish list when filled in.
  wishlistUrl: '', // https link to the wish list. Shows the "Se ønskelisten" button when filled in.
  toastmasterEmail: 'jonaslarsen22@gmail.com', // Jonas Larsen. Shows the "Skriv til Jonas" button when filled in.
  albumUrl: '' // https link to the shared photo album. Shown on the page from 7 March 2027 ("Tak, fordi I kom").
};
