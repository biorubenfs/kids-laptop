import { useEffect } from 'react';
import { LaptopFrame } from './components/LaptopFrame';
import { Home } from './screens/Home';
import { Parents } from './screens/Parents';
import { MagicKeyboard } from './games/MagicKeyboard';
import { LetterSound } from './games/LetterSound';
import { CountAndPress } from './games/CountAndPress';
import { FirstLetter } from './games/FirstLetter';
import { HowToWrite } from './games/HowToWrite';
import { LetterPairs } from './games/LetterPairs';
import { Syllables } from './games/Syllables';
import { BuildWord } from './games/BuildWord';
import { FillBasket } from './games/FillBasket';
import { ConnectDots } from './games/ConnectDots';
import { useKeys } from './hooks/useKeys';
import { useNav, useSettings } from './store/settings';
import { stopSpeaking } from './audio/speech';
import i18n from './i18n';

function CurrentScreen() {
  const screen = useNav((s) => s.screen);
  switch (screen) {
    case 'home':
      return <Home />;
    case 'parents':
      return <Parents />;
    case 'magicKeyboard':
      return <MagicKeyboard />;
    case 'letterSound':
      return <LetterSound />;
    case 'countAndPress':
      return <CountAndPress />;
    case 'firstLetter':
      return <FirstLetter />;
    case 'howToWrite':
      return <HowToWrite />;
    case 'letterPairs':
      return <LetterPairs />;
    case 'syllables':
      return <Syllables />;
    case 'buildWord':
      return <BuildWord />;
    case 'fillBasket':
      return <FillBasket />;
    case 'connectDots':
      return <ConnectDots />;
  }
}

export function App() {
  const lang = useSettings((s) => s.lang);
  const { screen, go } = useNav();

  useEffect(() => {
    void i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // ESC siempre vuelve al inicio.
  useKeys((k) => {
    if (k.kind === 'escape' && screen !== 'home') {
      stopSpeaking();
      go('home');
    }
  });

  return (
    <LaptopFrame>
      <CurrentScreen key={`${screen}-${lang}`} />
    </LaptopFrame>
  );
}
