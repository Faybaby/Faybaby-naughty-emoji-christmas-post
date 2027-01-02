"""Regenerate the checked-in data. The website build and browser need no Python or API keys."""
from collections import defaultdict
from datetime import timedelta
import json
from pathlib import Path
import re
import unicodedata
import warnings

import holidays
import tzdata
from dateutil.easter import easter, EASTER_ORTHODOX
from observances import FIRST, LAST, supplement

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parents[1] / 'src' / 'world'
ZONES = Path(tzdata.__file__).parent / 'zoneinfo'
YEARS = range(FIRST, LAST + 1)
NAMES = json.loads((HERE / 'zh.json').read_text())
# More concise familiar titles for the sidebar. Eliminate observed/closure variants.
ALIASES = {
    "Chinese New Year (Spring Festival)": "Spring Festival",
    "Chinese New Year's Day": "Spring Festival",
    "Chinese Spring Festival": "Spring Festival",
    "Chinese New Year": "Spring Festival",
    "Eid al-Fitr Holiday": "Eid al-Fitr",
    "Eid al-Adha Holiday": "Eid al-Adha",
    "New Year Holidays": "New Year's Day",
    "International New Year Day": "New Year's Day",
    "Universal Fraternization Day": "New Year's Day",
    "First Day of Ramadan": "Ramadan",
    "Founding Day Holiday": "Founding Day",
    "National Day Holiday": "National Day",
    "International Workers' Day": "Labor Day",
    "International Labor Day": "Labor Day",
    "Workers' Day": "Labor Day",
    "Worker's Day": "Labor Day",
    "Christian Christmas": "Christmas Day",
    "Christmas": "Christmas Day",
    "Easter Sunday": "Easter",
    "Gregorian Easter Sunday": "Easter",
    "Catholic Easter": "Easter",
    "Catholic Easter Sunday": "Easter",
    "Julian Easter Sunday": "Orthodox Easter",
    "Orthodox Easter Sunday": "Orthodox Easter",
    "Assumption Of Mary Day": "Assumption Day",
    "Women's Day": "International Women's Day",
    "National Mother's Day": "Mother's Day",
    "National Father's Day": "Father's Day",
    "National Day of the People's Republic of China": "National Day",
    "Nowruz Holiday": "Nowruz",
    "Nowruz Day": "Nowruz",
    "Pesach": "Passover",
    "Last Day of the Year": "New Year's Eve",
    "Hong Kong S.A.R. Establishment Day": "Hong Kong SAR Establishment Day",
    "Macao S.A.R. Establishment Day": "Macao SAR Establishment Day",
    "Korean New Year": "Seollal",
    "Tomb-Sweeping Day": "Qingming Festival",
    "The day following Good Friday": "Holy Saturday",
    "Independence Day Holiday": "Independence Day",
}
SHORT = {
    "National Day of Patriotism and Commemoration of the Death of President Pierre Nkurunziza": "Patriotism Day",
    "Commemoration of the Assassination of National Hero, Prince Louis Rwagasore": "Prince Rwagasore Memorial Day",
    "Commemoration of the Assassination of President Cyprien Ntaryamira": "President Ntaryamira Memorial Day",
    "Commemoration of the Assassination of President Melchior Ndadaye": "President Ndadaye Memorial Day",
    "The Mwalimu Nyerere Day and Climax of the Uhuru Torch Race": "Mwalimu Nyerere Day",
    "Pass to the Immortality of General Don Martín Miguel de Güemes": "Güemes Day",
    "Pass to the Immortality of General Don Manuel Belgrano": "Flag Day",
    "Pass to the Immortality of General Don José de San Martín": "San Martín Day",
    "HM Queen Norodom Monineath Sihanouk the Queen-Mother's Birthday": "Queen Mother's Birthday",
    "Anniversary of the Liberation of the Republic and Feast of Saint Agatha": "Liberation Day and Saint Agatha",
    "Anniversary of the Fall of Fascism and Freedom Day": "Freedom Day",
    "Saint Marinus' Day, Anniversary of the Founding of the Republic": "Saint Marinus' Day",
    "Commemoration of the Saddam Baath crimes against the Iraqi people": "Iraqi Victims Memorial Day",
    "Memorial Day of Genocide perpetrated against the Tutsi in 1994": "Genocide Memorial Day",
    "George Washington Day, Presidents' Day, and the Day of the Women and Men Heroes of Puerto Rico": "Presidents’ and Heroes’ Day",
    "Commemoration of the Assault of the Moncada garrison": "Moncada Commemoration",
    "Day of the Struggle of Simon Kimbangu and African Consciousness": "Kimbangu Day",
    "Day of Our Lady of Immaculate Conception and Timor-Leste Patroness": "Immaculate Conception",
    "Victory Day and Commemoration of the heroes fallen for Independence of Fatherland": "Victory and Remembrance Day",
    "Day of Remembrance for the Fallen Defenders of the Fatherland": "Fallen Defenders Remembrance Day",
    "Day of Remembrance of the Victims of Armenian Genocide": "Armenian Genocide Remembrance Day",
    "Struggle for Freedom and Democracy Day and International Students' Day": "Freedom and Students’ Day",
    "Independence Day of the Republic of Belarus (Day of the Republic)": "Belarus Independence Day",
    "Death of Prophet Muhammad and Martyrdom of Hasan ibn Ali": "Remembrance of Muhammad and Hasan",
    "National Heroes' Day": "National Heroes Day",
    "Presidents Day": "Presidents' Day",
    "President's Day": "Presidents' Day",
    "Veteran's Day": "Veterans Day",
    "Martyr's Day": "Martyrs' Day",
}
ADDED = {
    "Sham El-Nessim":"闻风节", "Novruz":"诺鲁孜节", "Nowruz":"诺鲁孜节",
    "Pancake Day":"煎饼日", "Russia Day":"俄罗斯日", "Family, Love and Fidelity Day":"家庭爱情与忠诚日",
    "Midsummer Eve":"仲夏节前夜", "Boys' Day":"男孩节",
    "Laba Festival":"腊八节", "Lantern Festival":"元宵节", "Qixi Festival":"七夕节",
    "Dongzhi Festival":"冬至", "520 Day":"网络情人节", "Double Ten Day":"双十节",
    "Teachers' Day":"教师节", "Tết":"越南春节", "Tết Trung Thu":"越南中秋节",
    "Vietnamese Women's Day":"越南妇女节", "Hinamatsuri":"女儿节", "Tanabata":"七夕祭",
    "Obon":"盂兰盆节", "Shichi-Go-San":"七五三节", "Ōmisoka":"大晦日",
    "Makar Sankranti":"风筝节", "Pongal":"丰收节", "Vaisakhi":"丰收节（瓦萨基）",
    "Lohri":"篝火节", "Onam":"奥南节", "Raksha Bandhan":"兄妹节", "Bhai Duj":"兄弟节",
    "Day of Unity":"统一日", "Remembrance and Victory Day":"纪念与胜利日",
    "Ukrainian Statehood Day":"乌克兰建国日", "Defenders of Ukraine Day":"乌克兰保卫者日",
    "Hanukkah":"光明节", "Ramadan":"斋月", "Día de los Muertos":"亡灵节",
    "Our Lady of Guadalupe":"瓜达卢佩圣母节", "Las Posadas":"寻宿节", "Cinco de Mayo":"五月五日节",
    "Dia dos Namorados":"巴西情人节", "Festa Junina":"六月节庆", "Victoria Day":"维多利亚日",
    "Canadian Thanksgiving":"加拿大感恩节", "National Day for Truth and Reconciliation":"真相与和解日",
    "Burns Night":"彭斯之夜", "St David's Day":"圣大卫日", "St George's Day":"圣乔治日",
    "Remembrance Sunday":"阵亡将士纪念星期日", "Bonfire Night":"篝火之夜", "Bastille Day":"法国国庆日",
    "Fête de la Musique":"音乐节", "St Nicholas Day":"圣尼古拉斯节", "Sinterklaas":"圣尼古拉斯前夜",
    "Fall of the Berlin Wall":"柏林墙倒塌纪念日", "Ferragosto":"八月节", "National Day of Spain":"西班牙国庆日",
    "Swiss National Day":"瑞士国庆日", "Mandela Day":"曼德拉日", "Artigas Day":"阿蒂加斯日",
    "Friendship Day":"友谊日", "Saint Lucia Day":"圣露西亚节", "Saint Anthony's Day":"圣安东尼节",
    "Grandmother's Day":"祖母节", "Grandfather's Day":"祖父节", "Halloween":"万圣夜",
    "Valentine's Day":"情人节", "White Day":"白色情人节", "National Day":"国庆节",
    "New Year’s Day":"元旦", "Chuseok":"秋夕", "Seollal":"韩国农历新年",
    "International Women's Day":"国际妇女节", "Mother's Day":"母亲节", "Father's Day":"父亲节", "Orthodox Easter Monday":"东正教复活节星期一",
}
INDIA = {
    "Raksha Bandhan", "Onam", "Ugadi", "Pongal", "Makar Sankranti", "Vaisakhi",
    "Ganesh Chaturthi / Vinayak Chaturthi", "Bhai Duj",
}
# Never substitute January 1 or December 25 for a local celebration with a different calendar.
def slug(name):
    text = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', text.replace("'",'')).strip('-')

def collect(code):
    result = {y:{} for y in YEARS}
    def ingest(entries, optional=False):
        for d in entries:
            if d.year not in YEARS:
                continue
            for label in entries.get_list(d):
                original = label.removesuffix(" (estimated)")
                estimated = original != label
                if optional and original not in INDIA:
                    continue
                if original.startswith('Day off (substituted') or NAMES.get(original)=='-':
                    continue
                if original=="Ganesh Chaturthi / Vinayak Chaturthi":
                    original="Ganesh Chaturthi"
                title = SHORT.get(original, ALIASES.get(original, original)).replace("’","'")
                # These local spring celebrations have no relation to Lunar New Year.
                if title == 'Spring Festival':
                    title = {'EG': 'Sham El-Nessim','AZ':'Novruz','TM':'Nowruz'}.get(code,title)
                # Closures after Orthodox Easter and Christmas sometimes use generic names.
                if title=='Christmas Day' and d.month==1:
                    title='Orthodox Christmas Day'
                if title in ('Easter','Easter Monday','Good Friday') and d not in {
                    easter(d.year)+timedelta(days=n) for n in (-2,0,1)
                }:
                    offset = (d-easter(d.year,EASTER_ORTHODOX)).days
                    title={-2:'Orthodox Good Friday',0:'Orthodox Easter',1:'Orthodox Easter Monday'}.get(offset,title)
                if name_zh := NAMES.get(original):
                    ADDED.setdefault(title,NAMES.get(title, name_zh))
                result[d.year][d,title]=estimated
    # Include adjacent years so a calendar's population order cannot affect December.
    kwargs = dict(years=range(FIRST-1,LAST+2), observed=False, language='en_US')
    ingest(holidays.country_holidays(code, **kwargs))
    if code=="IN":
        ingest(holidays.country_holidays(code, categories='optional', **kwargs),True)
    for y, records in result.items():
        supplement(code,y,records)
    return result

def dates(code, titles):
    by_topic = defaultdict(lambda: [''] * len(YEARS))
    for y, records in collect(code).items():
        # Merge consecutive days printed with the same title. Keep a second
        # occurrence in a single Gregorian year for festivals on shorter calendars.
        runs = {}
        for (d,name),estimated in sorted(records.items()):
            if d.year != y:
                raise ValueError((code, d, name))
            if name not in runs:
                runs[name]=[]
            prev = runs[name][-1] if runs[name] else None
            if prev and (d-prev[0]).days == prev[1]:
                prev[1]+=1
                continue
            if prev and (d-prev[0]).days<=8 and name in ("New Year's Day","National Day","Labor Day","Spring Festival"):
                continue
            runs[name].append([d,1,estimated])
        for name, series in runs.items():
            key=slug(name)
            if not key or len(key)>84:
                raise ValueError(name)
            label=[name.replace("'", "’"),ADDED.get(name) or NAMES[name]]
            assert titles.setdefault(key,label)==label, (key,titles[key],label)
            def pack(d,length,estimated):
                return d.strftime('%m%d')+(f'/{length}' if length>1 else '')+('~' if estimated else '')
            by_topic[key][y-FIRST]=','.join(pack(*entry) for entry in series)
    # Repeating fixed dates are stored once. Each variable array is in year order.
    return {k:v[0] if len(set(v))==1 else v for k,v in sorted(by_topic.items())}

def zones_for(codes):
    # Public-domain IANA zone.tab preserves country distinctions between aliases
    # such as Toronto and Montreal and between continental and overseas regions.
    zones = {code:[] for code in codes}
    for line in (ZONES/'zone.tab').read_text().splitlines():
        if not line or line[0]=='#':
            continue
        code,coords,zone,*_=line.split('\t')
        if code in zones:
            zones[code].append(zone)
    zones['XK']=['Europe/Belgrade']
    primary = {
        'CA':'America/Toronto','AU':'Australia/Sydney','US':'America/New_York',
        'CN':'Asia/Shanghai','RU':'Europe/Moscow','MX':'America/Mexico_City',
        'BR':'America/Sao_Paulo','ES':'Europe/Madrid','PT':'Europe/Lisbon',
        'CL':'America/Santiago','KZ':'Asia/Almaty','UA':'Europe/Kyiv',
        'ID':'Asia/Jakarta','NZ':'Pacific/Auckland','PS':'Asia/Hebron',
        'MN':'Asia/Ulaanbaatar','UZ':'Asia/Tashkent','CD':'Africa/Kinshasa',
        'GL':'America/Nuuk','PF':'Pacific/Tahiti','AR':'America/Argentina/Buenos_Aires',
        'FM':'Pacific/Pohnpei','KI':'Pacific/Tarawa','AQ':'Antarctica/McMurdo'
    }
    for cc, key in primary.items():
        zones[cc].remove(key)
        zones[cc].insert(0,key)
    assert all(zones.values()),[cc for cc,t in zones.items() if not t]
    return zones

if __name__ == '__main__':
    assert holidays.__version__=='0.111' and tzdata.__version__=='2026.6'
    # No public calendar in the source for these three territories.
    codes=sorted(set(holidays.list_supported_countries(include_aliases=False))-{'BV','HM','IO'})
    titles={}
    with warnings.catch_warnings():
        warnings.filterwarnings('ignore',category=UserWarning,message='.*available.*')
        calendars={cc:dates(cc,titles) for cc in codes if cc!='US'}
    zones=zones_for(codes)
    def write(file, data):
        (OUTPUT/file).write_text(json.dumps(data,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
    write('regions.json',zones)
    write('dates.json',dict(first=FIRST,last=LAST,titles=titles,calendars=calendars))
    print(len(zones),'regions including the U.S. edition,',len(titles),'regional titles')
