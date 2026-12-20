import { Fragment } from 'react';

/**
 * Renders headline text with each "&" in the text font: the ampersand of the
 * display font (Righteous) is easy to misread as a currency sign.
 */
export default function Amp({ children }: { children: string }) {
  return (
    <>
      {children.split('&').map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="amp">&amp;</span>}
          {part}
        </Fragment>
      ))}
    </>
  );
}
