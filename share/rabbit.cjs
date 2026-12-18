'use strict';
const assert = require('node:assert/strict');

module.exports = function rabbitShare(home, origin) {
  const url = origin + '/share/rabbit/';
  const image = origin + '/animated-xmas-rabbit-share.jpg';
  const alt = 'Three illustrated Christmas cards in a red envelope, with a rabbit between a puppy and a sheep';
  const replace = (html, pattern, value) => {
    assert.equal([...html.matchAll(new RegExp(pattern.source, 'g'))].length, 1, String(pattern));
    return html.replace(pattern, (_, start) => start + value + '">');
  };
  // Keep the actual card maker, not a redirect. A preview crawler sees
  // stable per-link tags without parsing JavaScript or following the homepage.
  return [
    [/(<meta name="robots" content=")[^"]*">/, 'noindex, follow'],
    [/(<meta property="og:url" content=")[^"]*">/, url],
    [/(<meta property="og:image" content=")[^"]*">/, image],
    [/(<meta name="twitter:image" content=")[^"]*">/, image],
    [/(<meta property="og:image:alt" content=")[^"]*">/, alt],
    [/(<meta name="twitter:image:alt" content=")[^"]*">/, alt],
  ].reduce((html, [pattern, value]) => replace(html, pattern, value), home);
};
