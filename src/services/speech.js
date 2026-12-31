// Turns Arabic speech into words, with the browser's own speech service.
// Some browsers send the sound to their maker (such as Google or Apple) to do it. We keep nothing.

function getRecognition() {
  if (typeof window === "undefined") return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

export function canHearSpeech() {
  return Boolean(getRecognition());
}

// onText gets everything heard so far. onEnd gets an error name, or null.
// Returns { finish, cancel }: finish waits for the last words, cancel throws them away.
export function listenToArabic({ onText, onEnd }) {
  const Recognition = getRecognition();
  const recognition = new Recognition();
  let error = null;
  recognition.lang = "ar-SA";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.onresult = ({ results }) =>
    onText(Array.from(results, ([best]) => best.transcript).join(" "));
  recognition.onerror = (event) => {
    error = event.error;
  };
  recognition.onend = () => onEnd(error);
  recognition.start();

  return {
    finish: () => recognition.stop(),
    cancel: () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.abort();
    },
  };
}
