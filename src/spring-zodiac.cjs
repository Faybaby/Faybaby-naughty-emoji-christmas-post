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

function render({t,e,downloads,pattern}){
  const first=greetings[0];
  return `<section id="zodiac" aria-labelledby="zodiac-title">
    <div class="zy-heading">
      <p class="eyebrow"><i></i>${t('2027 Chinese Zodiac','2027 年生肖')}</p>
      <h2 id="zodiac-title">${t('Year of the Fire Goat','丁未羊年')}</h2>
      <p class="zy-dates"><time datetime="2027-02-06">${t('February 6, 2027','2027 年 2 月 6 日')}</time> – <time datetime="2028-01-25">${t('January 25, 2028','2028 年 1 月 25 日')}</time></p>
      <p>${t('The Chinese word 羊 (yáng) can mean goat or sheep. Babies born from January 1 through February 5, 2027 still belong to the Year of the Horse.','按农历春节划分，2027 年 1 月 1 日至 2 月 5 日出生的人仍然属马，正月初一开始才属羊。')}</p>
    </div>
    <figure class="zy-paper">
      <div class="zy-print">
        <span class="zy-year" aria-hidden="true">2027</span>
        <img src="/spring-paper/print/goat.webp" width="600" height="600" loading="lazy" decoding="async" alt="A red Chinese paper-cut goat with curling horns and a little bell">
        <div class="zy-motto"><span lang="zh-CN">${first.motto}</span><em lang="en">${first.meaning}</em></div>
      </div>
    </figure>
    <div class="zy-choices">
      <h3 id="zy-pick">${t('Choose a wish for your goat card','给瑞羊贺卡选一句祝福')}</h3>
      <div class="zy-switch" role="group" aria-labelledby="zy-pick" hidden>
        ${greetings.map(({to},i)=>`<button type="button" aria-controls="zy-note-${i}" aria-pressed="${i===0}">${t(...to)}</button>`).join('')}
      </div>
      <div class="zy-notes" aria-live="polite" aria-atomic="true">
        ${greetings.map(({to,motto,meaning,en,zh},i)=>`<article id="zy-note-${i}" data-pattern="${pattern}">
          <h4>${t(...to)} · <span lang="zh-CN">${motto}</span> · <span lang="en">${meaning}</span></h4>
          <p lang="en">${e(en)}</p><p lang="zh-CN">${e(zh)}</p>
          <div class="actions">
            <button type="button" class="red" data-msg="goat-${i}-en">${t('Use English wish','选英文祝福')}</button>
            <button type="button" class="cream" data-msg="goat-${i}-zh">${t('Use Chinese wish','选中文祝福')}</button>
          </div>
        </article>`).join('')}
      </div>
      <p class="zy-hint">${t('Fold once, trace one curled horn and unfold to see both. Edit your wish after stamping.','对折一次，沿虚线剪出一只卷角，展开就是一对。盖章后可修改祝福。')}</p>
    </div>
    <div class="zy-download">${t('Print the goat','打印瑞羊纸样')}${downloads(pattern)}</div>
  </section>`;
}

const questions=[
  [['Why are Goat, Sheep and Ram all used for 2027?','为什么英文里有 Goat、Sheep 和 Ram 三种叫法？'],
   ['The Chinese word 羊 (yáng) covers both goats and sheep. A ram is a male sheep. All three English names refer to the eighth animal of the Chinese zodiac. The curled horns in this paper cut are mirrored across the fold.','汉字“羊”可以指山羊（goat）或绵羊（sheep），ram 指公绵羊。三个英文名称都指十二生肖中的第八位。纸样上的一对卷角沿折痕对称。']],
  [['What does Fire Goat mean?','为什么丁未年又叫火羊年？'],
   ['The traditional name for this lunar year is 丁未 (Dīngwèi). 丁 is associated with yin fire, and 未 is the branch paired with the Goat. The same combination last occurred in 1967 and returns every 60 years.','这一农历年的干支是丁未。天干“丁”属阴火，地支“未”对应羊，所以也叫火羊年。上一个丁未年是 1967 年，干支每 60 年循环一次。']],
  [['Why do three goats appear in New Year paper cuts?','为什么春节剪纸里常有三只羊？'],
   ['In 三阳开泰 (sān yáng kāi tài), 阳 sounds like 羊, the word for goat. Paper artists sometimes show three goats as a visual pun on this wish for a bright beginning. Our single goat uses one fold, so you only need to cut one side.','“三阳开泰”寓意新春吉祥、万象更新。“阳”和“羊”同音，民间剪纸常用三只羊来表达这句祝福。这里选一只羊做对称纸样，只要剪一侧就能得到完整图案。']]
];
function sources(t){
  return `<p class="cite">${t('Lunar calendar dates from the Hong Kong Observatory','公历与农历日期参考香港天文台年历')} · ${calendars}</p>`;
}
module.exports={render,questions,sources,greetings};
