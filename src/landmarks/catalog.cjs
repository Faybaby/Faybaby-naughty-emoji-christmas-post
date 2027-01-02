'use strict';
// Display order is independent of the append-only sheet numbers stored in
// shared links. Background positions are cells in the travel paper atlas.
const path='/landmark-paper-cuts/';
const regions={
 china:['China','中国'],asia:['Rest of Asia','亚洲其他地区'],europe:['Europe','欧洲'],
 americas:['Americas','美洲'],africa:['Africa','非洲'],oceania:['Oceania','大洋洲']
};
const list=[
 ['tiantan','china','CN','Beijing','北京',0,'Three sweeping roofs sit above a three-tier marble terrace.','三重圆檐层层收起，底下是三层汉白玉台基。'],
 ['eiffel','europe','FR','Paris','巴黎',3,'Cut the iron lattice before you release the great arch.','先剪出铁架的三角格，再沿下方的大拱收边。'],
 ['taj','asia','IN','Agra','阿格拉',2,'Open the outer minarets on either side of the marble dome.','沿中线展开，穹顶两旁显出对称的宣礼塔。'],
 ['golden','americas','US','San Francisco','旧金山',9,'Follow a single tower and its cables from the roadway.','从桥面朝前看，桥塔和悬索在两侧展开。'],
 ['pagoda','asia','JP','Fujiyoshida','富士吉田',1,'Five roofs widen from the finial down to the stone platform.','从塔刹到石台，五层屋檐逐层加宽。'],
 ['fez','africa','MA','Fez','非斯',6,'A row of stars sits over three horseshoe arches.','三道马蹄拱的上方排列着细小的星纹。'],
 ['wumen','china','CN','Beijing','北京',0,'Use the central opening as your fold through the gatehouse.','以正门为折线，剪出两侧门洞和上方城楼。'],
 ['cathedral','europe','FR','Paris','巴黎',3,'Keep the little spokes of the rose window connected.','在玫瑰花窗的花瓣之间保留细细的窗棂。'],
 ['empire','americas','US','New York','纽约',9,'Work up the stepped outline to the antenna.','沿着层层收进的塔身，剪到楼顶天线。'],
 ['harbour','oceania','AU','Sydney','悉尼',11,'A side view brings both stone pylons into one arch.','侧面的一道钢拱把两端的花岗岩桥头堡连在一起。'],
 ['watchtower','china','CN','Great Wall','长城',0,'Fold through the gate and open a row of battlements along the ridge.','沿敌楼正中对折，摊开便是一排垛口。'],
 ['angkor','asia','KH','Siem Reap','暹粒',7,'Three lotus-shaped towers appear in the western approach.','从西面望去，三座莲苞形塔尖依次显现。'],
 ['towerBridge','europe','GB','London','伦敦',4,'Keep the upper walkways intact between the two stone towers.','两座桥塔之间的高空步道要保留完整。'],
 ['petra','asia','JO','Petra','佩特拉',6,'An urn crowns the split pediment carved into the cliffs.','山崖里凿出的立面，中央圆亭上方立着石瓮。'],
 ['giza','africa','EG','Giza','吉萨',6,'Stagger the cuts to keep each course of stone in one piece.','错开每层石块的剪口，保持塔身相连。'],
 ['spain','europe','ES','Barcelona','巴塞罗那',5,'Four ornate spires frame the Nativity façade.','四座钟楼分列在诞生立面的两侧。'],
 ['bellTower','china','CN','Xi’an','西安',0,'Open an arch in the stone base below the bell chamber.','剪出门洞，钟楼下的城台就通了。'],
 ['miyajima','asia','JP','Miyajima','宫岛',1,'Slice the lintel first, then leave the two main pillars standing.','先剪横梁的留白，再留下两根立柱。'],
 ['kukulkan','americas','MX','Chichén Itzá','奇琴伊察',10,'Nine terraces flank a narrow staircase to the temple.','九层台基之间，一段陡梯直通顶庙。'],
 ['brandenburg','europe','DE','Berlin','柏林',8,'Five openings leave six Doric columns beneath the chariot.','剪出五个门洞，留下战车下方的六根石柱。'],
 ['oriental','china','CN','Shanghai','上海',0,'The two largest spheres balance over a tripod.','两颗大球体悬在斜撑上方，塔尖直指天空。'],
 ['petronas','asia','MY','Kuala Lumpur','吉隆坡',7,'Save the slender bridge between the matching towers.','留下联结两座高楼的空中走廊。'],
 ['arcParis','europe','FR','Paris','巴黎',3,'Cut the arch and the two relief panels under the attic.','从顶层檐板往下，剪出大拱和两侧浮雕。'],
 ['brasilia','americas','BR','Brasília','巴西利亚',7,'The concrete ribs rise and curve out like a crown.','混凝土肋柱向上弯曲，如同一顶王冠。'],
 ['gwanghwamun','asia','KR','Seoul','首尔',1,'Three stone gates hold up a two-storey wooden pavilion.','三道石门上托起一座两层木楼。'],
 ['elizabeth','europe','GB','London','伦敦',4,'Leave the clock hands attached to the dial.','表针两端要和表盘相连。'],
 ['peaceTower','americas','CA','Ottawa','渥太华',8,'Pierce a clock face below the pointed roof.','在尖顶之下镂出钟面。'],
 ['parthenon','europe','GR','Athens','雅典',5,'Remove the spaces between eight columns.','沿柱间空隙剪下去，留出八根石柱。'],
 ['pavilion','china','CN','Nanchang','南昌',0,'Stack the eaves and open up both sides of the stone staircase.','剪出层叠飞檐，让石阶从中间展开。'],
 ['auckland','oceania','NZ','Auckland','奥克兰',11,'A slender mast stands above the harbour skyline.','一座高塔从海港城市的天际线升起。'],
 ['colosseum','europe','IT','Rome','罗马',5,'The complete ancient façade is reconstructed here, with three stacked arcades.','按古时完整立面复原，三层拱券依次排开。'],
 ['zayed','asia','AE','Abu Dhabi','阿布扎比',6,'The outer minarets frame a sequence of domes.','两侧宣礼塔之间是一组高低错落的穹顶。'],
 ['yueyang','china','CN','Yueyang','岳阳',0,'The curved roof recalls an ancient helmet.','盔顶向四角挑起，飞檐的剪口要剪得舒展。'],
 ['capitolHill','americas','US','Washington, DC','华盛顿',9,'The dome rises above the central portico.','在中央柱廊上方剪出国会大厦的穹顶。'],
 ['indiaGate','asia','IN','New Delhi','新德里',2,'Two tiny floral rosettes flank the central arch.','中央大拱两侧各有一朵小花。'],
 ['florence','europe','IT','Florence','佛罗伦萨',5,'Leave the ribs standing between the great dome’s curved panels.','在穹顶的弧形面板之间留下细长的穹肋。'],
 ['nationalMonument','asia','ID','Jakarta','雅加达',7,'A single flame crowns the obelisk above the square.','在方尖碑的顶端剪出一束火焰。'],
 ['lincoln','americas','US','Washington, DC','华盛顿',9,'Ten columns rise above the steps on the east side.','十根石柱沿东立面正中的台阶依次展开。'],
 ['frameDubai','asia','AE','Dubai','迪拜',6,'Cut the great opening, then pierce each small gold star.','剪出中央取景框，再逐颗镂出两侧星纹。'],
 ['rialto','europe','IT','Venice','威尼斯',5,'Tiny shopfronts follow the steps of a single stone arch.','小店铺顺着单孔石拱的台阶依次排开。'],
 ['gateway','asia','IN','Mumbai','孟买',2,'Two domed turrets rise above the arch facing the harbour.','面朝海港的拱门上方立着两座圆顶角楼。'],
 ['spas','europe','RU','Moscow','莫斯科',8,'A five-pointed star and a clock mark the façade.','五角星和钟面分列塔楼的上部和中段。']
];
module.exports={path,regions,list};
