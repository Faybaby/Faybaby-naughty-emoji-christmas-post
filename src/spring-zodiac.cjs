'use strict';

// The studio and the shared-card codec both accept at most 64 UTF-16 units.
// Keep the greetings in the HTML so they can also be read and printed offline.
const greetings=[
  {
    to:['Family','家人'], motto:'阖家团圆', meaning:'Together again',
    en:'May this paper goat bring us home to the same table.',
    zh:'把想念折进这只小羊里，愿我们年年围坐，共吃一桌团圆饭。'
  },
  {
    to:['Friends','朋友'], motto:'喜气洋洋', meaning:'A year full of joy',
    en:'Here’s to a Goat year full of laughter and late-night chats.',
    zh:'愿你羊年喜气洋洋，也愿我们总有聊不完的夜晚。'
  },
  {
    to:['New baby','宝宝'], motto:'平安喜乐', meaning:'Peace and joy',
    en:'Little one, may your first spring be full of warm arms.',
    zh:'小宝贝，愿你的第一个春天有暖暖的怀抱，往后的日子平安喜乐。'
  },
  {
    to:['Work','同事'], motto:'三阳开泰', meaning:'A bright beginning',
    en:'Happy Year of the Goat! May our work open new doors.',
    zh:'三阳开泰，愿我们羊年携手，打开一扇扇新的门。'
  }
];
const calendars=['2027','2028'].map(year=>`<a href="https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/${year}e.pdf">${year} PDF</a>`).join(' · ');

function render({t,downloads,pattern}){
  const first=greetings[0];
  return `<section id="zodiac" aria-labelledby="zodiac-title">
    <div class="zy-heading">
      <p class="eyebrow"><i></i>${t('2027 Chinese Zodiac','2027 年生肖')}</p>
      <h2 id="zodiac-title">${t('Year of the Fire Goat','丁未羊年')}</h2>
      <p class="zy-dates"><time datetime="2027-02-06">${t('February 6, 2027','2027 年 2 月 6 日')}</time> – <time datetime="2028-01-25">${t('January 25, 2028','2028 年 1 月 25 日')}</time></p>
      <p>${t('The zodiac animal can also be called a sheep. Babies born from January 1 through February 5, 2027 still belong to the Year of the Horse.','按农历春节划分，2027 年 1 月 1 日至 2 月 5 日出生的人仍然属马，正月初一开始才属羊。')}</p>
    </div>
    <figure class="zy-paper">
      <div class="zy-print">
        <span class="zy-year" aria-hidden="true">2027</span>
        <img src="/spring-paper/print/goat.webp" width="600" height="600" loading="lazy" decoding="async" alt="A red paper goat with curling horns and a little bell" data-cn-alt="一只卷角红色剪纸羊，胸前挂着小铃铛">
        <div class="zy-motto">${t(first.meaning,first.motto)}</div>
      </div>
    </figure>
    <div class="zy-choices">
      <h3 id="zy-pick">${t('Choose a wish for your goat card','给瑞羊贺卡选一句祝福')}</h3>
      <div class="zy-switch" role="group" aria-labelledby="zy-pick" hidden>
        ${greetings.map(({to},i)=>`<button type="button" aria-controls="zy-note-${i}" aria-pressed="${i===0}">${t(...to)}</button>`).join('')}
      </div>
      <div class="zy-notes" aria-live="polite" aria-atomic="true">
        ${greetings.map(({to,motto,meaning,en,zh},i)=>`<article id="zy-note-${i}" data-pattern="${pattern}">
          <h4>${t(...to)} · ${t(meaning,motto)}</h4>
          <p>${t(en,zh)}</p>
          <div class="actions">
            <button type="button" class="red" data-msg="goat-${i}">${t('Use this wish','用这句祝福')}</button>
          </div>
        </article>`).join('')}
      </div>
      <p class="zy-hint">${t('Fold once, trace one curled horn and unfold to see both. Edit your wish after stamping.','对折一次，沿虚线剪出一只卷角，展开就是一对。盖章后可修改祝福。')}</p>
    </div>
    <div class="zy-download">${t('Print the bell lamb','打印铃铛羊纸样')}${downloads(pattern)}</div>
  </section>`;
}

const questions=[
  [['Why are Goat, Sheep and Ram all used for 2027?','羊年指山羊还是绵羊？'],
   ['The Chinese word for this zodiac animal covers goats and sheep. A ram is a male sheep. All three names refer to the eighth animal of the Chinese zodiac.','“羊”既可以指山羊，也可以指绵羊。它们都代表十二生肖中的第八位。纸样上的一对卷角沿折痕对称。']],
  [['What does Fire Goat mean?','为什么丁未年又叫火羊年？'],
   ['The lunar calendar pairs a fire element with the Goat in 2027. The same combination last occurred in 1967 and returns every 60 years.','这一农历年的干支是丁未。天干“丁”属阴火，地支“未”对应羊，所以也叫火羊年。上一个丁未年是 1967 年，干支每 60 年循环一次。']],
  [['Why do three goats appear in New Year paper cuts?','为什么春节剪纸里常有三只羊？'],
   ['In Chinese, the word for goat sounds like a word in a traditional wish for a bright beginning. Three goats are a visual pun on that wish. Our single goat uses one fold, so you only need to cut one side.','“三阳开泰”寓意新春吉祥、万象更新。“阳”和“羊”同音，民间剪纸常用三只羊来表达这句祝福。这里选一只羊做对称纸样，只要剪一侧就能得到完整图案。']]
];
function sources(t){
  return `<p class="cite">${t('Lunar calendar dates from the Hong Kong Observatory','公历与农历日期参考香港天文台年历')} · ${calendars}</p>`;
}
module.exports={render,questions,sources,greetings};
