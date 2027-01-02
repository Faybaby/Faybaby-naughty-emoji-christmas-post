"""Celebrations, not a list of business closures. MMDD values use the civil date."""
from datetime import date, timedelta
from dateutil.easter import easter, EASTER_ORTHODOX

FIRST, LAST = 2026, 2032

# Chinese lunar dates and solar terms, in year order. Regular months (not leap months).
CHINESE = {
    'Spring Festival':    [217, 206, 126, 213, 203, 123, 211],
    'Lantern Festival':   [303, 220, 209, 227, 217, 206, 225],
    'Qingming Festival':  [405, 405, 404, 404, 405, 405, 404],
    'Dragon Boat Festival':[619, 609, 528, 616, 605, 624, 612],
    'Qixi Festival':      [819, 808, 826, 816, 805, 824, 812],
    'Mid-Autumn Festival':[925, 915,1003, 922, 912,1001, 919],
    'Double Ninth Festival':[1018,1008,1026,1016,1005,1024,1012],
    'Dongzhi Festival':   [1222,1222,1221,1221,1222,1222,1221],
    'Laba Festival':      [126, 115, 104, 122, 111, 101, 120],
}
# Civil dates for the first night. The festival begins at sunset, not at midnight.
HANUKKAH = [1204, 1224, 1212, 1201, 1220, 1209, 1127]

def fixed(yy, mmdd):
    return date(yy, mmdd // 100, mmdd % 100)

def weekday(yy, mm, dow, n):
    if n > 0:
        day = date(yy, mm, 1)
        return day + timedelta(days=(dow - day.weekday()) % 7 + (n-1)*7)
    end = date(yy, mm+1, 1) - timedelta(days=1)
    return end - timedelta(days=(end.weekday()-dow) % 7 - (n+1)*7)

def supplement(country, y, records):
    """Keys are (date, English title). The value is the estimated-date flag."""
    def within(codes):
        return country in codes.split()
    def add(d, title, anticipated=False):
        d = fixed(y, d) if isinstance(d, int) else d
        records[d, title.replace("’", "'")] = anticipated
    def discard(*names):
        for key in list(records):
            if key[1] in names:
                del records[key]
    def replace(name, d, new_name=None):
        discard(name)
        add(d, new_name or name)
    def exists(name):
        return any(t == name.replace("’", "'") for d, t in records)
    def on(d, codes, name):
        if within(codes) and not exists(name):
            add(d, name)
    def sunday(mm,n):
        return weekday(y,mm,6,n)
    def monday(mm,n):
        return weekday(y,mm,0,n)
    def lunar(t):
        return fixed(y, CHINESE[t][y-FIRST])
    sun = easter(y)
    # January 1 is a popular card occasion even where it is a working day.
    if country != 'US':
        add(101, "New Year's Day")
    if within("CN TW HK MO"):
        for name in CHINESE:
            if name == "Laba Festival" and country != 'CN':
                continue
            replace(name, lunar(name))
        replace("Chinese New Year's Eve", lunar('Spring Festival')-timedelta(days=1))
        # Keep the opening three days together when a date was replaced above.
        for day in (1,2):
            add(lunar('Spring Festival')+timedelta(days=day),'Spring Festival')
        on(308, 'CN TW HK MO', "International Women's Day")
        on(601, 'CN', "Children's Day")
        on(910, 'CN', "Teachers’ Day")
        on(520, 'CN', "520 Day")
        on(1001, 'CN HK MO', 'National Day')
        on(808, 'TW', "Father's Day")
        if country == 'TW':
            discard("Founding Day of the Republic of China")
            replace("National Day", 1010, "Double Ten Day")
    if within('SG MY'):
        on(lunar("Lantern Festival"), 'SG MY', 'Lantern Festival')
        on(lunar('Dragon Boat Festival'), 'SG MY', 'Dragon Boat Festival')
        on(lunar("Mid-Autumn Festival"), 'SG MY', 'Mid-Autumn Festival')
        on(1225,'MY','Christmas Day')
    if country == 'VN':
        replace("Lunar New Year", next((d for d,t in records if t == "Lunar New Year"), lunar("Spring Festival")), 'Tết')
        on(lunar("Mid-Autumn Festival"),'VN','Tết Trung Thu')
        add(1020, "Vietnamese Women’s Day")
        add(1120, "Teachers’ Day")
    if country == 'JP':
        add(303, 'Hinamatsuri')
        add(707, 'Tanabata')
        add(815, 'Obon')
        add(1115, 'Shichi-Go-San')
        add(1231, 'Ōmisoka')
    if country == 'KR':
        add(508, "Parents' Day")
        add(515, "Teachers’ Day")
    if country == 'IN':
        # National calendar dates. Some regions celebrate the evening before.
        add(113, 'Lohri')
        on(114, 'IN', 'Makar Sankranti')
        on(115, 'IN', 'Pongal')
        on(414, 'IN', 'Vaisakhi')
        add(905, "Teachers’ Day")
        add(1114, "Children's Day")
    if country == 'UA':
        # Observances, irrespective of suspension of days off under martial law.
        for d,name in [(122,'Day of Unity'),(308,"International Women's Day"),
                       (501,'Labor Day'),(508,'Remembrance and Victory Day'),
                       (628,'Constitution Day'),(715,'Ukrainian Statehood Day'),
                       (824,'Independence Day'),(1001,'Defenders of Ukraine Day'),
                       (1225,'Christmas Day')]:
            add(d,name)
        add(easter(y,EASTER_ORTHODOX),'Orthodox Easter')
    if country == 'LK' and y >= 2028:
        for d,name in [(204,'Independence Day'),(414,'Sinhala and Tamil New Year'),
                       (501,'Labor Day'),(1225,'Christmas Day')]:
            add(d,name)
    if country == 'RU':
        add(sunday(11,-1),"Mother's Day")
        add(sunday(10,3),"Father's Day")
        add(708,"Family, Love and Fidelity Day")
    if country in ('GB','IE'):
        add(sun-timedelta(days=47),'Pancake Day')
    if country == 'IL':
        add(HANUKKAH[y-FIRST],'Hanukkah')
    if within('AE AF AL AZ BH DZ EG ID IQ JO KW LB LY MA MY OM PK PS QA SA SY TN TR BD BN MV SG NG SD IR SO YE MR ML SN GM GN NE TD KM DJ EH KZ KG TJ TM UZ XK BA'):
        # First fasting day of Ramadan (not the preceding sunset).
        for mmdd in ([218],[208],[128],[116],[106,1226],[1215],[1204])[y-FIRST]:
            on_date = fixed(y,mmdd)
            if not any(n == 'Ramadan' and abs((d-on_date).days)<5 for d,n in records):
                add(mmdd,'Ramadan',True)
    if country=='MY' and not exists('Diwali'):
        add([1108,1028,1115,1105,1026,1114,1102][y-FIRST],'Diwali',True)
    if within('BH AE SA OM QA KW'):
        on(321, 'BH AE SA OM QA KW', "Mother's Day")
    if country=='MX':
        # Celebration dates, independent of Monday holidays.
        replace('Constitution Day',205)
        replace("Benito Juárez's birthday",321)
        replace('Revolution Day',1120)
        add(106,'Three Kings Day')
        add(430,"Children's Day")
        add(505,'Cinco de Mayo')
        add(515,"Teachers’ Day")
        add(1101,'Día de los Muertos')
        add(1102,'Día de los Muertos')
        add(1212,'Our Lady of Guadalupe')
        add(1216,'Las Posadas')
    if country=='BR':
        add(sun-timedelta(days=47),'Carnival')
        add(612,"Dia dos Namorados")
        add(624,'Festa Junina')
        add(1012,"Children's Day")
    if country=='CA':
        add(monday(2,3),'Family Day')
        # The last Monday before May 25.
        add(monday(5,4) if monday(5,4).day<=24 else monday(5,3),'Victoria Day')
        add(monday(10,2),'Canadian Thanksgiving')
        add(930,'National Day for Truth and Reconciliation')
    if country=='GB':
        add(125,'Burns Night')
        add(301,'St David’s Day')
        add(423,"St George’s Day")
        add(monday(8,-1),'Summer Bank Holiday')
        add(1105,'Bonfire Night')
        add(sunday(11,2),'Remembrance Sunday')
        add(1130,'Saint Andrew’s Day')
    if country=='IE':
        replace('Saint Brigid\'s Day',201)
    if country=='FR':
        replace('National Day',714,'Bastille Day')
        add(202,'Candlemas')
        add(621,'Fête de la Musique')
    if country=='DE':
        add(1206,'St Nicholas Day')
        add(1109,'Fall of the Berlin Wall')
    if country=='NL':
        add(1205,'Sinterklaas')
    if country=='IT':
        add(106,'Epiphany')
        replace('Assumption Day',815,'Ferragosto')
    if country=='ES':
        replace('National Day',1012,'National Day of Spain')
        add(1231,"New Year's Eve")
    if country=='CH':
        replace('National Day',801,'Swiss National Day')
    if country=='ZA':
        add(718,'Mandela Day')
    if country=='PH':
        add(1231,"New Year's Eve")
    if country=='UY':
        add(sun-timedelta(days=48),'Carnival')
        add(619,'Artigas Day')
    if country=='AR':
        add(720,'Friendship Day')
    if country=='SE':
        add(1213,'Saint Lucia Day')
    if country=='PT':
        add(613,'Saint Anthony’s Day')
    if country=='PL':
        add(121,"Grandmother’s Day")
        add(122,"Grandfather’s Day")
    if country=='TR':
        replace("National Sovereignty and Children's Day",423)
    if country=='GR' and not exists('Assumption Day'):
        add(815,'Dormition of the Mother of God')
    on(1111,'CA AU NZ GB','Remembrance Day')
    on(317,'GB CA AU NZ IE','Saint Patrick’s Day')
    on(1226,'AU NZ GB CA HK','Boxing Day')
    on(1225,'JP CN HK MO TW SG IN KR VN BD ID TH PH','Christmas Day')
    on(1224,'GB IE CA AU NZ DE AT CH FR NL ES IT PT SE FI NO DK PL CZ HU MX PH BR JP KR HK TW','Christmas Eve')
    on(1231,'GB IE AU NZ CA DE AT CH FR NL IT PT SE FI NO DK PL CZ HU MX IN CN HK MO TW KR VN SG BR ZA','New Year’s Eve')
    on(1031,'GB IE CA NZ AU JP DE FR IT ES PH MX BR KR HK SG CH NL BE SE','Halloween')
    on(214,'GB IE CA NZ AU FR IT ES MX JP KR TW CN HK MO PH SG IN ID TH VN DE AT NL BE PT DK SE NO FI CZ PL CH GR RO CO CL PE ZA IL TR UA NG GH KE AR VE MY','Valentine’s Day')
    on(314,'JP KR TW','White Day')
    on(308,'BR DE IT PT ES MX IN UA PL VN FR KR JP AR CL CO TR PH TH ID ZA NG KE IE GB CA AU','International Women’s Day')
    # Family holidays are intentionally local. Never apply the US rule globally.
    on(sun-timedelta(days=21),'GB IE',"Mother's Day")
    on(510,'MX GT SV',"Mother's Day")
    on(526,'PL',"Mother's Day")
    on(321,'EG JO IQ LY LB PS SY YE SD',"Mother's Day")
    on(sunday(2,2),'NO',"Mother's Day")
    on(sunday(5,1),'ES PT LT HU',"Mother's Day")
    on(sunday(5,-1),'SE',"Mother's Day")
    fr = sunday(5,-1)
    on(sunday(6,1) if fr==sun+timedelta(days=49) else fr,'FR',"Mother's Day")
    on(sunday(5,2),'CA AU NZ DE AT CH BE NL IT DK FI CZ UA IN CN TW HK MO VN SG MY JP PH ZA BR CL CO PE VE TR PK BD LK NG GH KE GR HR EE LV IS PR',"Mother's Day")
    on(sunday(10,3),'AR',"Mother's Day")
    on(1222,'ID',"Mother's Day")
    on(sunday(9,1),'AU NZ',"Father's Day")
    on(319,'ES PT IT',"Father's Day")
    on(623,'PL',"Father's Day")
    on(sun+timedelta(days=39),'DE',"Father's Day")
    on(sunday(8,2),'BR',"Father's Day")
    on(sunday(11,2),'SE NO FI IS',"Father's Day")
    on(sunday(6,3),'CA GB IE FR NL CZ IN CN HK MO JP MX PH SG VN MY TR ZA CL CO PE VE AR UA GR PK BD LK NG GH KE PR',"Father's Day")
    # Sunday is often not listed as a public holiday.
    western = 'GB IE FR DE NL DK CH AT PT ES FI NO SE IT CA AU NZ BE PL CZ HU HR SI LT SK LV EE IS MT BR MX AR UY CO CL PE EC VE BO PY PA PR CR GT HN NI SV DO ZA KE NG GH PH IN ID HK MO SG FJ JM BB TT'
    on(sun,western,'Easter')
    on(sun+timedelta(days=1),'GB CA CH','Easter Monday')
    on(sun-timedelta(days=2),'CH MX BR','Good Friday')
    on(easter(y,EASTER_ORTHODOX),'GR RU UA BY RS ME MK RO BG CY GE MD','Orthodox Easter')
