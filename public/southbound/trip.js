// Southbound, an undated sample itinerary. The route, comparison data and interactions are self-contained.
// This named function is also the entry point of the user-generated offline guide.
function startSouthbound(prefs){
'use strict';
const root=document.getElementById('roadbook');
const BASE="New Jersey", checked="2026.12.14";
const urls={
 rich:"https://acwm.org/historic-tredegar/", rtix:"https://acwm.org/product/acwm-historic-tredegar-single-site-pass/", lib:"https://www.visitrichmondva.com/listing/libby-hill-park/4206/", fire:"https://venturerichmond.com/parking-and-transportation/riverfront-parking/",
 plaza:"https://www.mdta.maryland.gov/md_i-95_travel_plazas/home.html",
 wind:"https://www.wilsonwhirligigpark.org/visiting-the-park",
 rainbow:"https://www.charlestoncvb.com/blog/4-charleston-locales-now", park:"https://charleston-sc.gov/1025/Where-to-Park",
 aiken:"https://www.historiccharleston.org/house-museums/aiken-rhett-house", museum:"https://www.historiccharleston.org/house-museums", aqua:"https://scaquarium.org/accessibility/",
 bft:"https://www.nps.gov/reer/planyourvisit/hours.htm", ranger:"https://www.nps.gov/thingstodo/become-a-junior-ranger-at-reconstruction-era-national-historical-park.htm", story:"https://www.nps.gov/people/robert-smalls.htm", house:"https://www.nps.gov/places/the-robert-smalls-house.htm", ride:"https://southurnrose.com/buggy-tour/", marina:"https://www.parkbeaufort.com/faqs",
 ships:"https://www.shipsofthesea.org/visit-us", quest:"https://visitsavannah.com/event/the-merry-days-between/12696", forsyth:"https://visitsavannah.com/article/forsyth-park-first-time-guide", squares:"https://visitsavannah.com/article/savannahs-squares-and-parks", garage:"https://www.savannahga.gov/Facilities/Facility/Details/152",
 tobacco:"https://americantobacco.co/your-visit/", duke:"https://giving.duke.edu/endowment/duke-universitys-endowment-and-the-duke-endowment/",garden:"https://gardens.duke.edu/visit/hours-and-directions/", chapel:"https://chapel.duke.edu/visit-events/plan-visit/", jan:"https://chapel.duke.edu/event/chapel-closes-500-pm-01-01-2027/",fred:"https://fxbg.com/plan-your-visit/tourism-services/",
 wi:"https://www.winterthur.org/yuletide-at-winterthur-2/",wtix:"https://www.winterthur.org/visit/admission-packages/",access:"https://www.winterthur.org/visit/plan-your-visit/transportation-and-special-needs-access/",
 super:"https://www.tesla.com/findus", winter:"https://www.tesla.com/ownersmanual/modely/en_us/GUID-F907200E-A619-4A95-A0CF-94E0D03BEBEF.html", chase:"https://secure.chase.com/web/auth/dashboard#/dashboard/travel",csr:"https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve", dining:"https://www.opentable.com/sapphire-reserve/charleston", promo:"https://www.americanexpress.com/content/dam/amex/us/merchant/ResyMarriott.pdf", amex:"https://www.americanexpress.com/en-us/benefits/offers/", resy:"https://resy.com/resycredit",
 diningRules:"https://www.chase.com/personal/credit-cards/education/basics/how-to-use-dining-credit-chase-sapphire-reserve-exclusive-tables",
 ihgp:"https://www.ihg.com/holidayinnexpress/hotels/us/en/mount-pleasant/chsgr/hoteldetail/directions",
 nj:"https://511nj.org/", va:"https://511.vdot.virginia.gov/", sc:"https://www.511sc.org/", nc:"https://drivenc.gov/",md:"https://chart.maryland.gov/",ga:"https://511ga.org/",de:"https://deldot.gov/map/",frede:"https://fxbg.com/"
};
const hotels=[
 {city:"切斯特",en:"Chester",night:"住宿备选",name:"Hyatt Select Richmond / Chester",addr:"13148 Kingston Ave, Chester, VA",rate:"6,000 分",info:"两张双人床和沙发床。含早餐，免费自停。住里士满以南，第二天直接上 I-95。",site:"https://www.hyatt.com/hyatt-select/en-US/riczc-hyatt-select-richmond-chester",code:"riczc",from:0,to:1,img:0},
 {city:"芒特普莱森特",en:"Mount Pleasant",night:"住宿备选",name:"Holiday Inn Express & Suites Charleston – Mount Pleasant",addr:"350 Johnnie Dodds Blvd, Mount Pleasant, SC",rate:"现金 · 两晚",info:"选双 Queen 房，含早餐，停车每晚 $5。认准 350 号。若 Chase 价格不合适，备选 Hyatt House Charleston / Mount Pleasant，两晚参考 20,000 分。",site:"https://www.ihg.com/holidayinnexpress/hotels/us/en/mount-pleasant/chsgr/hoteldetail",from:1,to:3,img:2},
 {city:"萨凡纳",en:"Savannah",night:"住宿备选",name:"Hyatt Regency Savannah",addr:"2 W Bay St, Savannah, GA",rate:"20,000 分 + 1 张券",info:"两张双人床，早餐另计。首晚用分，次晚试用 1–4 类免房券。分开订同一房型，请前台关联。先在大堂下客，再比较 Whitaker 车库和酒店代客停车。",site:"https://www.hyatt.com/hyatt-regency/en-US/savrs-hyatt-regency-savannah",code:"savrs",from:3,to:5,img:4},
 {city:"达勒姆",en:"Durham",night:"住宿备选",name:"Hyatt Place Durham / Southpoint",addr:"7840 NC 751 Hwy, Durham, NC",rate:"10,000 分",info:"双 Queen 房配沙发床。第六晚住城南，避开市中心倒数人潮。去酒店前买好水和次日点心。",site:"https://www.hyatt.com/hyatt-place/en-US/rduzd-hyatt-place-durham-southpoint",code:"rduzd",from:5,to:6,img:5},
 {city:"弗雷德里克斯堡",en:"Fredericksburg",night:"住宿备选",name:"Hyatt Place Fredericksburg / Mary Washington",addr:"1241 Emancipation Hwy, Fredericksburg, VA",rate:"7,500 分",info:"双 Queen 房配沙发床，免费自停。北返先回酒店休息，吃饭再进老城。",site:"https://www.hyatt.com/hyatt-place/en-US/ezfzm-hyatt-place-fredericksburg-mary-washington",code:"ezfzm",from:6,to:7,img:7},
 {city:"威尔明顿",en:"Wilmington",night:"住宿备选",name:"Hyatt Place Wilmington / Riverfront",addr:"760 S Justison St, Wilmington, DE",rate:"12,000 分",info:"仅九天版。双 Queen 房配沙发床，免费自停。晚餐就选河畔，第二天从桥边出发回新泽西。",site:"https://www.hyatt.com/hyatt-place/en-US/phlzw-hyatt-place-wilmington",code:"phlzw",from:7,to:8,img:8}];
const mtHyatt={...hotels[1],name:"Hyatt House Charleston / Mount Pleasant",addr:"1430 Midtown Ave, Mount Pleasant, SC",rate:"20,000 分 · 两晚",code:"chsxm",site:"https://www.hyatt.com/hyatt-house/en-US/chsxm-hyatt-house-charleston-mount-pleasant",info:"早餐和自助停车免费。查合适的房型，先核对两晚总积分和退改条款。若改用 Chase 预付，在右侧或下方关掉积分选项。"};
const plugs=[
 ["Aberdeen","4805 JFK Memorial Hwy, Aberdeen, MD","aberdeensupercharger",8,150],
 ["Woodbridge","15809 Richmond Hwy, Woodbridge, VA","26872",8,250],
 ["Colonial Heights","1270 Temple Ave, Colonial Heights, VA","455256",12,325],
 ["Wilson","4934 Raleigh Road Pkwy W, Wilson, NC","19349",20,250],
 ["Lumberton","2950 W 5th St, Lumberton, NC","32523",16,250],
 ["Florence","3390 N Williston Rd, Florence, SC","FlorenceSCSupercharger22",16,250],
 ["North Charleston","4855 Tanger Outlet Blvd, North Charleston, SC","charlestonscsupercharger",8,250],
 ["Hardeeville","16319 Whyte Hardee Blvd, Hardeeville, SC","hardeevillescsupercharger",8,250],
 ["Savannah","5501 Abercorn St, Savannah, GA","27401",12,325],
 ["Santee","114 Bradford Blvd, Santee, SC","santeesupercharger",8,120],
 ["Durham","6901 Fayetteville Rd, Durham, NC","27356",12,250],
 ["South Hill","1791 N Mecklenburg Ave, South Hill, VA","southhillsupercharger",6,150],
 ["Fredericksburg","4527 Plank Rd, Fredericksburg, VA","412380",14,325],
 ["Newark, DE","865 Old Baltimore Pike, Newark, DE","20520",8,250]];
const rd=(town,slug)=>'https://resy.com/cities/'+town+'/venues/'+slug;
const food={};
function resto(key,name,town,addr,special,tip,menu,book="",benefit="",art=-1){
 food[key]={key,name,town,addr,special,tip,menu,book,benefit,art}
}
resto('dixie','Dixie Bones BBQ','Woodbridge','13440 Occoquan Rd, Woodbridge, VA','烟熏烤肉三明治、土豆沙拉','11 点开门，适合打包。餐厅和超充不在同一地点。若堵车，按到达时间顺延午餐。','https://www.dixiebones.com/menu/');
resto('burger','Five Guys · Prince William Parkway','Woodbridge','2804 Prince William Pkwy, Woodbridge, VA','汉堡、薯条、奶昔','同在 Woodbridge，不必折返到马里兰。适合想简单吃点或外带的时候。','https://restaurants.fiveguys.com/2804-prince-william-parkway');
resto('biscuit','Bojangles · Fayetteville Road','Lumberton','5117 Fayetteville Rd, Lumberton, NC','南方酪乳饼配炸鸡、薯饼','若时间紧就选这一家。Cajun 口味有辣味，可单点原味酪乳饼。和 Smithfield’s 在同一条路上。','https://bojangles.com/locations/nc/lumberton/bojangles-910-lumberton-north-carolina-opco-614129');
resto('pantry','Corner Pantry','Savannah','2 W Bay St, Savannah, GA','三明治、糕点、咖啡','酒店大堂前台附近，适合多睡一会儿再吃早餐。餐费另付，入住时确认早上几点开。','https://www.hyatt.com/hyatt-regency/en-US/savrs-hyatt-regency-savannah');
resto('mama',"Mama J’s Kitchen",'Richmond','415 N 1st St, Richmond, VA','南方炸鲶鱼、炖羽衣甘蓝、玉米松饼','Jackson Ward 的家常菜。早点到，先问等候时间。若要等超过 20 分钟，可以直接外带。','https://order.toasttab.com/online/mama-j-s-kitchen-415-n-1st-st','','',0);
resto('bottom','Bottoms Up Pizza','Richmond','1700 Dock St, Richmond, VA','里士满厚底披萨','从 Libby Hill 下来就在 Shockoe Bottom 一带。挑一份简单口味和沙拉，吃完南下去酒店。','https://bottomsuppizza.com/menu/');
resto('parker',"Parker’s Barbecue",'Wilson','2514 US Highway 301 S, Wilson, NC','北卡东部醋椒碎猪肉、卷心菜丝、玉米棒饼','上午 9 点起供应。烤猪肉先点一份尝味道，再分炸鸡。只收现金或支票，别只带手机和卡。','https://parkersbbqwilson.com/menu/','','',1);
resto('smith',"Smithfield’s Chicken ’N Bar-B-Q",'Lumberton','5050 Fayetteville Rd, Lumberton, NC','北卡炸鸡、醋汁猪肉和炸玉米球','赶路的快餐备选，可打包。在 Wilson 已吃过烤猪肉的话，回程换炸鸡。','https://www.scnbnc.com/locations/');
resto('pages',"Page’s Okra Grill",'Mount Pleasant','302 Coleman Blvd, Mount Pleasant, SC','南方炸鸡、秋葵和鲜虾玉米糊饼','抵达查尔斯顿当天留在桥东。明天要吃虾，今晚先分一盘炸鸡和两种蔬菜。人多就在官网选 Mt. Pleasant 自取。','https://www.pagesokragrill.com/');
resto('vick',"Vickery’s Bar & Grill",'Mount Pleasant','1313 Shrimp Boat Ln, Mount Pleasant, SC','蟹饼三明治、码头风景','选室内普通餐桌。天冷或刚好遇到酒吧热闹时段，直接回酒店。','https://vickerysshemcreek.com/');
resto('poogan',"Poogan’s Smokehouse",'Charleston','188 E Bay St, Charleston, SC','烟熏猪肉和南方配菜','仅在早到、全家都有精神而且愿意再过桥时选。别为了返现多跑一趟。','https://www.pooganssmokehouse.com/',rd('charleston-sc','poogans-smokehouse'),'Bonvoy 定向优惠 · 单笔满 $65 返 $25，需先添加');
resto('snob','Slightly North of Broad','Charleston','192 E Bay St, Charleston, SC','鲜虾玉米糊、奶油蟹汤','从彩虹街沿 East Bay 往北走。虾、香肠和乡村火腿铺在玉米糊上，是这趟最值得吃的一道。建议订 11:15 的室内桌。','https://snobcharleston.com/menus/',rd('charleston-sc','slightly-north-of-broad'),'Bonvoy 定向优惠 · 单笔满 $65 返 $25，需先添加',2);
resto('fleet','Fleet Landing','Charleston','186 Concord St, Charleston, SC','海鲜馅玉米球、酥炸整条比目鱼','旧海军建筑里的海港餐厅。室内午市通常 11 点开始，晚市 17 点开始。未订到就别久等。','https://fleetlanding.net/menus/','https://fleetlanding.net/reservations/');
resto('oak','Oak Steakhouse','Charleston','17 Broad St, Charleston, SC','牛排、时蔬和老银行建筑','若选择回城吃晚饭，可订 17:00 的首层安静桌。先确认餐厅和日期仍合资格，再决定是否用餐。','https://www.oaksteakhouserestaurant.com/location/charleston/','https://www.opentable.com/r/oak-steakhouse-charleston','Sapphire Reserve 指定餐饮 · 上限 $150，先查下半年余额');
resto('market','Lowcountry Produce Market & Café','Beaufort','302 Carteret St, Beaufort, SC','南卡母蟹汤、甜椒芝士三明治','1917 年的旧市政厅，和游客中心同在老城。午餐挑半份三明治加汤，给马车集合留足 20 分钟。','https://www.lowcountryproduce.com/');
resto('plum','Plums','Beaufort','904 Bay St, Beaufort, SC','鲜虾沙拉长面包、低地海鲜','沿河老街的小餐馆，离马车集合地近，也有儿童菜单。赶时间先确认出餐速度。','https://plumsrestaurant.com/menus/','','',3);
resto('pirate',"The Pirates’ House",'Savannah','20 E Broad St, Savannah, GA','蜂蜜碧根果炸鸡、红薯泥','在老水手客栈吃晚饭，配一碗秋葵浓汤。招牌鸡官网参考价 $25，建议订 18 点靠墙的位置，可提前说明不需要桌边互动。','https://thepirateshouse.com/dinner-menu/','https://thepirateshouse.com/','',4);
resto('bmat','B. Matthew’s Eatery','Savannah','325 E Bay St, Savannah, GA','早午餐吃蟹饼班尼迪克蛋，晚餐尝鲜虾玉米糊','就在 Bay Street，和酒店在同一条街。早餐或晚餐都能用，晚市另看当日菜单。','https://bmatthewseatery.com/savannah-b-matthews-eatery-food-menu');
resto('crys','Crystal Beer Parlor','Savannah','301 W Jones St, Savannah, GA','蟹肉浓汤、汉堡、蜜桃酥','1933 年开业的老餐馆。11 点开门，现场排队，带实体卡。排太久就换地方。','https://crystalbeerparlor.com/');
resto('pink','The Olde Pink House','Savannah','23 Abercorn St, Savannah, GA','酥炸比目鱼、蟹汤','在十八世纪的粉红老宅提前吃晚饭。先看 17 点左右的普通餐桌，要求少楼梯、离酒吧远些。','https://www.theoldepinkhouserestaurant.com/menus','https://www.opentable.com/restaurant/profile/67366');
resto('vic',"Vic’s River Grill",'Savannah','19 E River St, Savannah, GA','河岸旧棉花仓库里的海鲜','和旁边的 Vic’s on the River 是两家店。河边有高差。部分预订临时取消每人可能收 $25 加税，日期没定就别订。','https://www.vicsrivergrill.com/',rd('savannah-ga','vics-river-grill'),'Resy · 仅在确认本期仍有余额后考虑');
resto('q','The Original Q Shack','Durham','2510 University Dr, Durham, NC','辣椒干擦烟熏牛胸肉、芝士通心粉','从旧烟厂往 Southpoint 走，选两种配菜一起分。第六晚先确认收档时间，早点吃或带回酒店。','https://theoriginalqshackdurham.com/menu/','','',5);
resto('pizza','Durham Food Hall · Sfizio','Durham','530 Foster St, Durham, NC','那不勒斯风味披萨','想换口味可来这里，先看摊档的冬季营业通知。人多时选外带。','https://durhamfoodhall.com/eat/napoli-pizza-and-gelato/');
resto('tang','TANG','Durham','4015 University Dr, Durham, NC','叉烧炒饭、鸡肉炒乌冬、煎饺','连续吃了几天南方菜，换一顿热乎的米饭面条。三样参考 $51，未含税和小费。有免费停车场。','https://tangdurham.com/food-menu',rd('durham-nc','tang-nc'),'金卡 Resy · 新半年上限 $50',6);
resto('emmy','Emmy Squared Pizza','Durham','905 W Main St, Durham, NC','底特律方形厚底披萨','喜欢酥脆芝士边就来 Brightleaf Square。与 TANG 二选一，无需两边都预订。','https://www.emmysquaredpizza.com/durham-menus/',rd('durham-nc','emmy-squared-pizza-durham'),'金卡 Resy · 与 TANG 共用额度');
resto('foode','Foode','Fredericksburg','900 Princess Anne St, Fredericksburg, VA','Rosie’s 炸鸡和弗吉尼亚时令菜','住进酒店后再进老街。在原银行建筑吃家常南方菜，点餐前确认当日晚市是否供应炸鸡。北返先问营业情况。','https://www.foodefredericksburg.com/menu','https://www.foodefredericksburg.com/events');
resto('loc','Locavore','Fredericksburg','314 William St, Fredericksburg, VA','弗吉尼亚当季食材、炭火料理','餐厅小，晚餐不建议未满 12 岁的儿童参加。可选 18:30 室内桌。周五不能按平日套餐估价。','https://www.locavoreva.com/menus/',rd('fredericksburg-va','locavore'),'个人白金 Resy · 新季度上限 $100');
resto('giant',"Benny Vitali’s",'Fredericksburg','722 Caroline St, Fredericksburg, VA','超大切片披萨','晚到或只想简单吃点，可先查询节日时间，买切片带回酒店。','https://www.bennysva.com/locations/bennyvitalis');
resto('nat',"Natalie’s Seafood Kitchen",'Fallston','2315 Belair Rd Unit B2, Fallston, MD','马里兰蟹饼、蟹肉浓汤、炸鱼薯条','需驶离 I-95。选普通餐桌或卡座，避开高脚椅。汤 $10 起、炸鱼薯条 $26，蟹饼按市价。','https://www.nataliesseafoodkitchen.com/',rd('fallston-md','natalies-seafood-kitchen'),'Schwab 白金 Resy · 新季度上限 $100',7);
resto('plaza','Maryland House','Aberdeen','Maryland House Travel Plaza, I-95, Aberdeen, MD','服务区简餐、补电','不想下高速或路况慢就选这里。先停好车，再按现场开放的店铺选餐。','https://www.mdta.maryland.gov/md_i-95_travel_plazas/home.html');
resto('le','Le Cavalier','Wilmington','42 W 11th St, Wilmington, DE','杜邦酒店的煎蛋卷、松饼和汉堡','周六早午餐至 15 点。三道菜约 $59，另加 3% 附加费和小费。对面车库 111 W 11th St。','https://www.lecavalierde.com/menu/brunch_menu/',rd('wilmington-delaware-de','le-cavalier'),'Resy · 直接在餐厅付款，若按酒店入账，可能不返款',8);
resto('big','Big Fish Grill on the Riverfront','Wilmington','720 Justison St, Wilmington, DE','河畔海鲜、当日鲜鱼','离河畔酒店很近，先放行李再过来。若庄园参观结束较晚，提前确认厨房时间。','https://bigfishriverfront.com/wilmington-wilmington-big-fish-grill-on-the-riverfront-food-menu');
resto('del','Del Pez','Wilmington','400 Justison St, Wilmington, DE','墨西哥玉米饼、鳄梨酱','想换换口味就选河畔的墨西哥菜，点单时可要求酱料另外放。','https://www.delpezmexicanpub.com/wilmington-location');

const A={
 ac:"480 Tredegar St, Richmond, VA",lib:"Libby Hill Park, Richmond, VA",w:"301 S Goldsboro St, Wilson, NC", c:"25 Prioleau St, Charleston, SC", ar:"48 Elizabeth St, Charleston, SC", old:"706 Craven St, Beaufort, SC", b:"1006 Bay St, Beaufort, SC", p:"Forsyth Park Fountain, Savannah, GA", sh:"41 Martin Luther King Jr Blvd, Savannah, GA", d:"305 W Pettigrew St, Durham, NC", g:"420 Anderson St, Durham, NC", t:"Bryan Center Parking Garage, 125 Science Dr, Durham, NC", f:"Sophia Street Parking Garage, Fredericksburg, VA",wt:"Winterthur Museum Visitor Center, 5105 Kennett Pike, Winterthur, DE"
};
const stop=(time,name,note,addr="",link="",extra=false,kind="pin")=>({time,name,note,addr,link,extra,kind});
const meal=(time,label,...choices)=>({time,label,choices,kind:"food"});
const charge=(time,name,note,id)=>stop(time,name,note,plugs[id][1],'https://www.tesla.com/findus/location/supercharger/'+plugs[id][2],false,"bolt");
const night=(time,hint,id)=>stop(time,hint,hotels[id].name,hotels[id].addr,hotels[id].site,false,"bed");
const dayList=[
{cn:"里士满",en:"Richmond",route:"New Jersey · Richmond · Chester",head:"沿詹姆斯河走进旧铁厂",tag:"新泽西出发，日落前到河畔",miles:335,span:"7–8.5 小时抵达",img:0,stay:0,weather:[37.54,-77.44],ev:[0,1,2],roads:["nj","md","va"],story:"在河岸上找一找铁路、老厂房和水流。铁厂曾经依靠水力和劳动者运转，包括被奴役的工人。一起想想，当时为什么要把厂建在这里。",short:"先保留铁厂。若 15:45 还没到市区，就放弃需要买票的参观，趁天亮看河；天黑后直接入住。",park:"博物馆在 480 Tredegar St，先看门口车位，满位再找 2nd St 沿线公共停车。",refs:[["门票","rtix"],["河畔停车","fire"]],stops:[
stop("06:30","从新泽西出发","第一站直达里士满。途经华盛顿，以车机的实时路况选路。车内备水、点心和厚外套。",BASE,"",false,"car"),
stop("09:00","Maryland House 休息","给全家留 20–30 分钟下车活动、喝热饮、补电。",plugs[0][1],"plaza",false,"coffee"),
meal("11:15","午餐","dixie","burger"),
stop("14:15","特里迪加铁厂 · 美国内战博物馆","只看一层主展和旧厂房，留 75–90 分钟。常规 17 点关门。持学生证，多人示例约 $44–46。",A.ac,"rich"),
stop("16:10","Libby Hill 看河湾","只在天亮、风不大时去。把车停在山上，沿平路望向詹姆斯河，15 分钟就好。",A.lib,"lib",true),
meal("17:00","晚餐","mama","bottom"),
night("18:45","住在里士满以南",0)]},
{cn:"威尔逊",en:"Wilson",route:"Chester · Wilson · Mount Pleasant",head:"风动雕塑和北卡烤肉",tag:"穿过北卡，宿查尔斯顿桥东",miles:425,span:"9–10.5 小时含停留",img:1,stay:1,weather:[35.72,-77.91],ev:[2,3,4,5,6],roads:["va","nc","sc"],story:"Vollis Simpson 把旧机械零件做成随风旋转的大型雕塑。挑一座看看，风力从哪一片叶轮传到另一件零件上？",short:"这天路程最长。雨天或晚出发就省掉公园，直接在 Wilson 吃饭，傍晚不再开过大桥。",park:"公园周边有街边车位和长椅。充电站在 Raleigh Road Parkway，和公园、餐厅分开。",refs:[["公园指南","wind"],["烤肉菜单","https://parkersbbqwilson.com/menu/"]],stops:[
stop("07:30","从 Chester 南下","吃完早餐退房。大约两小时后在 Wilson 一带休息。",hotels[0].addr,"",false,"car"),
charge("09:45","Wilson 补给","先看电量。到公园之前可在 Raleigh Road Parkway 充电、上洗手间。",3),
stop("10:20","Vollis Simpson 风动雕塑公园","露天公园免费，走一小圈看风车就够了。周日对面的博物馆和礼品店不开放。",A.w,"wind",true),
meal("11:05","早午餐","parker","smith"),
charge("13:20","Lumberton 短休","如果已经在这里吃午饭，就把休息合并。下午在 Florence 一带再停一次。",4),
charge("14:50","Florence 稍作休息","最后一段沿 I-95、I-26 开往桥东。路上有拥堵就顺延晚餐，别赶订位。",5),
night("17:45","桥东入住，连住两晚",1),
meal("18:30","晚餐","pages","vick","poogan")]},
{cn:"查尔斯顿",en:"Charleston",route:"Mount Pleasant · Charleston · Shem Creek",head:"从海港彩屋走到老宅",tag:"海风、老宅和低地鲜虾",miles:24,span:"市内短途",img:2,stay:1,weather:[32.78,-79.93],ev:[6],roads:["sc"],story:"1862 年，罗伯特·斯莫尔斯（Robert Smalls）从这座港口驾船离开，带亲友争取自由。明天在 Beaufort 可以看到他后来买下的家。",short:"老宅有台阶和不平的地面。雨天或不便爬楼时，换成南卡水族馆，别把两个景点硬塞进同一下午。",park:"上午停 25 Prioleau St。下午先在 48 Elizabeth St 下客，再到 63 Mary St 车库。",refs:[["老宅票价","museum"],["南卡水族馆","aqua"],["斯莫尔斯的故事","story"],["公共车库","park"]],stops:[
stop("09:15","海滨公园和菠萝喷泉","从 Prioleau 街车库出发，顺着海边走一小段。风大就从街内侧走，长椅上坐一会儿。",A.c,"park"),
stop("10:10","Rainbow Row 彩虹街","沿 East Bay St 看一排粉彩色的老房子。可以找找百叶窗的颜色，之后沿原路往北去午餐。","Rainbow Row, 83 E Bay St, Charleston, SC","rainbow",true),
meal("11:15","午餐","snob","fleet"),
stop("13:10","Aiken-Rhett House 老宅","周一 13 点开门，16 点停止入场。看主宅、厨房和曾被奴役者的住处，入口可问儿童寻宝单。多人示例约 $39。",A.ar,"aiken"),
stop("14:40","过桥回酒店午休","睡一会儿，下午不赶下一个大景点。",hotels[1].addr,"",false,"bed"),
stop("16:20","Shem Creek 看虾船","有精神才走，避开关闭的栈道区域。若选老城晚餐，直接跳过这里。","Shem Creek Park, Mount Pleasant, SC","",true),
meal("17:15","晚餐","vick","oak","pages")]},
{cn:"博福特",en:"Beaufort",route:"Mount Pleasant · Beaufort, SC · Savannah",head:"马车经过海湾老街",tag:"南卡水边小镇，傍晚到萨凡纳",miles:130,span:"约 3–3.5 小时车程",img:3,stay:2,weather:[32.43,-80.67],ev:[6,7,8],roads:["sc","ga"],story:"斯莫尔斯曾在 511 Prince St 被奴役，后来买下了这栋房子，还五度当选美国国会议员。把昨天港口的故事接到今天这条街。",short:"先在游客中心取免费手册。台阶不方便就不坐马车，改在海湾公园的长椅看船。14:30 后随时可南下。",park:"认准南卡 Beaufort。先在 706 Craven St 下客，再停 1006 Bay St 的码头停车场。入住萨凡纳后尽量不再挪车。",refs:[["码头停车","marina"],["小小护林员","ranger"],["私宅历史","house"]],stops:[
stop("08:00","退房，走 US-17 南下","把行李收进后备厢，给海岛水道间的路程留近两小时。",hotels[1].addr,"",false,"car"),
stop("10:00","重建时期国家历史公园","从游客中心开始，领 Junior Ranger 手册。只选几页有兴趣的任务，不必跑完所有分区。",A.old,"bft"),
stop("11:00","Robert Smalls 的家","这是一所私宅，只从公共人行道看外观。再慢慢走回 Carteret Street。","511 Prince St, Beaufort, SC","house",true),
meal("11:35","午餐","market","plum"),
stop("13:10","老城马车或河岸秋千","按订到的场次提前到 1002 Bay St。马车讲解约 50 分钟，多人示例票面 $87。没订到就在滨水公园休息。","1002 Bay St, Beaufort, SC","ride"),
stop("14:35","逛一小段 Bay Street","看一家本地画廊或小店，15 点前后离开。途中可在 Hardeeville 休息。",A.b,"marina",true),
night("16:45","萨凡纳河边入住",2),
meal("18:00","晚餐","pirate","bmat")]},
{cn:"萨凡纳",en:"Savannah",route:"Bay Street · Forsyth Park · Monterey Square",head:"在船模和橡树下寻宝",tag:"海事馆寻宝、广场和老橡树",miles:3,span:"步行 + 短途叫车",img:4,stay:2,weather:[32.08,-81.09],ev:[8],roads:["ga"],story:"找到 Savannah 号的模型。船体在纽约下水，蒸汽机在新泽西装上。再看看它还有多少帆，猜猜它横越大西洋时靠什么前进。",short:"全天不开长途。冷天只看海事馆和一个广场。主层有升降设备，二楼与地下室需走楼梯。",park:"车留在车库。沿 Bay Street 步行到博物馆，避开 River Street 陡石阶。公园单程叫车，走累了随时返回酒店。",refs:[["船模寻宝活动","quest"],["门票与无障碍","ships"],["老城广场","squares"]],stops:[
meal("08:15","早餐","bmat","pantry"),
stop("09:35","沿 Bay Street 去海事馆","从酒店向西到 MLK Jr Blvd。若早饭吃得慢，先回酒店门口叫车。",A.sh,"ships",true),
stop("10:00","Ships of the Sea 海事博物馆","节日寻宝以官方日历为准。团体票价示例 $43.50–46.50。",A.sh,"quest"),
meal("11:40","午餐","crys","bmat"),
stop("13:10","回酒店休息","腾出一小时午休。先在酒店上洗手间，再叫车去公园北侧。",hotels[2].addr,"",false,"bed"),
stop("14:40","Forsyth 公园喷泉","从 Gaston Street 一侧进，找喷泉和挂满西班牙苔的橡树。散步到长椅就可以原路返回。",A.p,"forsyth"),
stop("15:30","Monterey Square 广场","想多走一段就沿 Bull Street 向北，看看广场四周的住宅。之后叫车回酒店。","Monterey Square, Savannah, GA","squares",true),
meal("17:15","晚餐","pink","vic","bmat")]},
{cn:"达勒姆",en:"Durham",route:"Savannah · Lumberton · Durham",head:"在旧烟厂散步，迎新年",tag:"红砖厂房、水塔与北卡烟熏牛肉",miles:361,span:"7–8 小时到市区",img:5,stay:3,weather:[35.99,-78.90],ev:[9,5,4,10],roads:["ga","sc","nc"],story:"沿厂区的水渠找旧水塔。今天先看杜克家族的烟草产业，明天再去校园看这笔财富怎样走向大学和公共事业。",short:"如果预计 16 点后才到达老厂区，直接去酒店。早点吃饭，避开剧院散场和冬季人潮。",park:"美国烟草园区北车库在 305 W Pettigrew St。活动日停车费可能不同，看入口牌价。",refs:[["园区地图与车库","tobacco"],["杜克家族捐赠","duke"]],stops:[
stop("07:30","从萨凡纳往北返","把车从车库开到门口接人。今天的目标是舒舒服服到达北卡。",hotels[2].addr,"",false,"car"),
charge("09:25","Santee 休息","按续航选站，Florence 还有一次停靠机会。",9),
meal("12:00","午餐","smith","biscuit"),
stop("15:20","American Tobacco Campus","从北车库到水塔与水渠，走 35–45 分钟原路返回。附近剧院第六晚有演出，尽量傍晚前离开。",A.d,"tobacco",true),
meal("16:50","冬季晚餐","q","pizza"),
night("18:00","住进 Southpoint，早点休息",3)]},
{cn:"杜克大学",en:"Duke University",route:"Durham · Duke · Fredericksburg",head:"第七天看杜克教堂的彩窗",tag:"花园、哥特式教堂和弗州老街",miles:225,span:"午后预留 4.5–5 小时",img:6,stay:4,weather:[36.00,-78.94],ev:[10,11,2,12],roads:["nc","va"],story:"教堂里挑一扇喜欢的彩窗。从北卡的烟草厂到大学中庭，聊聊家族企业为什么会捐建学校。",short:"早上下雨或冷，就晚一点退房，10 点直接去教堂。花园游客厅校假关闭，咖啡厅冬休；教堂内没有公共洗手间。",park:"花园入口和教堂分开停车。花园停车场冬季 9 点开放，约 $2/小时。教堂停 Bryan Center 车库，从 125 Science Dr 进。",refs:[["花园开放时间","garden"],["教堂访客指南","chapel"],["第七天公告","jan"]],stops:[
stop("09:05","Sarah P. Duke Gardens","从 Anderson St 主入口走小圈，天冷就省下这段。先在花园使用洗手间，再去教堂。",A.g,"garden",true),
stop("10:05","杜克教堂与西校区中庭","留 45 分钟看彩窗和石拱，第七天 17 点关闭。若有典礼，尊重现场安排，改看外观。",A.t,"jan"),
meal("11:30","午餐","tang","emmy"),
charge("14:00","South Hill 休息","约 12:30 出发，经 I-85 北上，到 South Hill 前后补电。里士满外围可再短休。",11),
night("17:20","抵达弗雷德里克斯堡",4),
meal("18:30","晚餐","foode","loc","giant")]}];
const last8={cn:"弗雷德里克斯堡",en:"Fredericksburg",route:"Fredericksburg · Maryland · New Jersey",head:"小逛老街，吃完蟹饼回家",tag:"马里兰海鲜午餐，留一天休息",miles:292,span:"约 6.5–8 小时含午餐",img:7,stay:-1,weather:[38.30,-77.46],ev:[12,1,0,13],roads:["va","md","nj"],story:"从小镇橱窗到马里兰的蟹饼，这一段不再赶景点。每个人选出这趟最想再吃的一道菜，拍张照片收尾。",short:"若 I-95 车流慢，取消老街，午饭直接选 Maryland House。遇到冰雪先查路况，必要时调整返家时间。",park:"老街停 Sophia Street Parking Garage。午饭选 Fallston 就预留上下高速的时间，车到巴尔的摩再确认订位。",refs:[["老城游客中心","fred"],["服务区","plaza"]],stops:[
stop("08:00","酒店早餐、退房","查华盛顿和巴尔的摩实时路况，准备好路上的饮水。",hotels[4].addr,"",false,"car"),
stop("08:30","Caroline Street 老街","从车库走一段看看老店橱窗。早晨商铺未必开门，9 点左右就上路。",A.f,"fred",true),
stop("10:55","途中休息一次","依电量提前停，经过华盛顿和巴尔的摩时以车机导航为准。","","md",false,"coffee"),
meal("12:45","午餐","nat","plaza"),
charge("14:25","Aberdeen 一带补电","若已经在服务区吃过午餐就合并停车，电量足够也可延至 Newark。",0),
stop("16:45","回到新泽西","视车流预计 16–18 点到家。把 第9天留给洗衣、整理照片和休息。",BASE,"",false,"home")]};
const last9={cn:"杜邦庄园",en:"Winterthur",route:"Fredericksburg · Wilmington · Winterthur",head:"跟着杜邦一家过圣诞",tag:"杜邦酒店午餐，庄园过节",miles:196,span:"至午餐留 4–5 小时",img:8,stay:5,weather:[39.81,-75.60],ev:[12,1,0,13],roads:["va","md","de"],story:"在同一天看看杜邦酒店的餐厅和家族宅邸的节日餐桌。请每个人选一件最喜欢的家具或摆设，离开前再互相说说理由。",short:"周六延长开放，若堵车先改参观时段。赶不上可问能否换到 第9天上午，需重新确认票务，别赶夜路。",park:"酒店餐厅先在 42 W 11th St 下客，停车看对面 111 W 11th St。庄园停游客中心，再乘接驳。",refs:[["节日展","wi"],["时段和票价","wtix"],["接驳与电梯","access"]],stops:[
stop("08:05","早餐、退房","中途安排一次补电，午饭和庄园之间保留半小时以上的行车和停车余地。",hotels[4].addr,"",false,"car"),
stop("08:30","Caroline Street","沿老街看一看，09:00 前离开。",A.f,"fred",true),
charge("11:50","Maryland House 休息","依实时车流安排。可提前在巴尔的摩以南休息。",0),
meal("13:45","午餐","le","plaza"),
stop("15:25","Winterthur 游客中心","建议预订 16 点前后的节日宅邸参观。周六延长至 20 点，末班入宅 19:15。学生证方案多人示例 $74–76。",A.wt,"wtix"),
stop("16:00","看宅邸里的节庆陈设","留约 90 分钟。部分路线受电梯施工影响，如不便上下楼，订前致电 800-448-3883 核实当日动线。",A.wt,"access"),
night("18:20","入住威尔明顿河畔",5),meal("18:50","晚餐","big","del")]};
const day9={cn:"回到新泽西",en:"New Jersey",route:"Wilmington · New Jersey",head:"河边慢慢吃完最后一顿早餐",tag:"睡个好觉，中午前后抵家",miles:99,span:"预留 2–2.5 小时",img:7,stay:-1,weather:[39.74,-75.55],ev:[],roads:["de","nj"],story:"路上一起把这趟最喜欢的几张照片挑出来。路书就结束在家门口，留整个下午收心。",short:"若昨天已参观庄园，今天不追加任何景点。若改到今天上午，请先确认展期，先确认票，再把到家时间调到下午。",park:"河边冷就直接在酒店吃早餐。返程依车机选站，无须为了充电特意绕行。",refs:[["庄园备选时段","wtix"],["新泽西路况","nj"]],stops:[
stop("08:30","早餐、收拾行李","行李集中到大堂再取车。若补看庄园，先从这里去游客中心。",hotels[5].addr,"",false,"coffee"),
stop("09:10","河岸步道透透气","沿酒店前的步道走十分钟，河风大就跳过。","Wilmington Riverwalk, Justison St, Wilmington, DE","",true),
stop("09:45","启程回家","过特拉华纪念桥，按车机实时建议走新泽西收费公路或其他线路。",hotels[5].addr,"de",false,"car"),
stop("12:00","回到新泽西","行程结束，预留休息时间。",BASE,"",false,"home")]};
const tasks=[
["先看住宿",["按实际入住人数查一间双床房，对照总价、停车和退改。","确认 第5天 凯悦券的类别、有效期和标准房库存，再订 第4天 同房型。","查 Chase 指定酒店余额，比较 Mount Pleasant 两晚预付价和积分方案。"]],
["再看需要预约的项目",["查 第3天 老城午餐和 第4天 下午马车，问清上下车台阶与取消规则。","萨凡纳两晚都尽量订 17 至 18 点的室内桌，等位太久就用备选。","核对节假日和返程周末的特殊营业时间，长途当天不选高额取消费。"]],
["出发前两三天",["用 NWS 查沿线降水、低温和大风。给长辈带防风外套和抓地力好的鞋。","带学生证、长者证件、实体卡和现金。Wilson 的 Parker’s 不收银行卡。","带水、简餐、充电线、常用物品和孩子喜欢的耳机。检查轮胎并试一次直流快充。","把路书存到手机，另存离线地图。设置出发预热，按车机到站电量选超充。"]],
["北返之前",["第5天 再查北卡、弗州和新泽西路况。遇冰雪优先改期或调整停靠。","核对酒店明细，保留餐厅小票。新季度额度不用急着一次花完。"]]];


const collection = {
 "plans": [
  {
   "id": "方案 1",
   "model": "Claude Opus 5.5",
   "num": 1,
   "group": "海岸北返",
   "title": "逆时针看小镇",
   "why": "把杜克放到周日，把 Edenton 留到周六。Savannah 和 Charleston 各住两晚，回程还有两座北卡老港。",
   "trade": "原稿从 Edenton 回家只算 6 小时。若走海湾桥隧，按 7 小时 16 分纯驾驶另加休息。综合版把末晚移到 Chesapeake。",
   "caveat": "两段港城都保留，原稿日表合计 $4,280，低于含预留的舒适档。",
   "miles": 1710,
   "cash": 5027,
   "days": [
    [
     "Richmond 一带",
     318,
     318,
     "里士满美术馆，酒店周六限预约",
     310
    ],
    [
     "Durham",
     150,
     150,
     "杜克大学与花园",
     155
    ],
    [
     "Savannah",
     312,
     312,
     "南下至萨凡纳",
     335
    ],
    [
     "Savannah",
     48,
     48,
     "橡树大道和老城",
     30
    ],
    [
     "Charleston 一带",
     162,
     162,
     "学校和博福特",
     125
    ],
    [
     "Charleston 一带",
     42,
     42,
     "查尔斯顿老宅、早吃晚餐",
     25
    ],
    [
     "New Bern",
     288,
     288,
     "第七天北上到新伯尔尼",
     275
    ],
    [
     "Edenton",
     108,
     108,
     "总督府与 Edenton 港口，午餐留余量",
     85
    ],
    [
     "回家",
     360,
     360,
     "海湾桥隧或内陆，原稿低估车程",
     370
    ]
   ],
   "sav": "过夜",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 7",
   "model": "GPT-6",
   "num": 7,
   "group": "海岸北返",
   "title": "逆时针走内陆",
   "why": "从 Lumberton 继续南下，两座古城各住两晚，第5天在 Beaufort 看河，冬季在桥东早收工。",
   "trade": "北上不走海湾桥隧。第8天若绕杜克再回 Richmond，末两天仍需接近 12 小时纯驾驶。",
   "caveat": "包含市内行车，预算留 $364 余量。",
   "miles": 1882,
   "cash": 3992,
   "days": [
    [
     "Richmond 一带",
     365,
     365,
     "美术馆常设厅",
     334
    ],
    [
     "Lumberton",
     260,
     260,
     "风车与烤肉",
     259
    ],
    [
     "Savannah",
     270,
     270,
     "进萨凡纳看公园",
     247
    ],
    [
     "Savannah",
     40,
     40,
     "小广场和艺术馆",
     19
    ],
    [
     "Mount Pleasant",
     225,
     225,
     "博福特河街",
     139
    ],
    [
     "Mount Pleasant",
     105,
     105,
     "查尔斯顿水边午餐",
     37
    ],
    [
     "Fayetteville",
     265,
     265,
     "返程到费耶特维尔",
     243
    ],
    [
     "Richmond 一带",
     320,
     320,
     "杜克故居或老烟厂",
     270
    ],
    [
     "回家",
     390,
     390,
     "07:00 离开里士满",
     334
    ]
   ],
   "sav": "过夜",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 8",
   "model": "GPT-6",
   "num": 8,
   "group": "南卡先行",
   "title": "稻米与海岛",
   "why": "把 Robert Smalls 的故居、海岛学校与 Pin Point 的海产加工厂串在一起。对三代人来说，最容易聊出故事。",
   "trade": "第七天从 Savannah 到 Durham 约 363 英里。当天不再追老烟厂，第二天选一段校园。",
   "caveat": "含本地短途与 $360 预留。",
   "miles": 1876,
   "cash": 3913,
   "days": [
    [
     "Richmond 一带",
     390,
     390,
     "美术馆或灯园",
     345
    ],
    [
     "Florence, SC",
     313,
     313,
     "东卡烤肉与风车",
     318
    ],
    [
     "Mount Pleasant",
     186,
     186,
     "老港钟楼与海事馆",
     144
    ],
    [
     "Mount Pleasant",
     68,
     68,
     "老宅和捕虾港",
     30
    ],
    [
     "Savannah",
     201,
     201,
     "Smalls 与 Darrah Hall",
     148
    ],
    [
     "Savannah",
     73,
     73,
     "广场和旧海产厂",
     29
    ],
    [
     "Durham",
     366,
     366,
     "长途北上至达勒姆",
     363
    ],
    [
     "Fredericksburg",
     232,
     232,
     "校园与花园",
     224
    ],
    [
     "回家",
     309,
     309,
     "午饭后回家",
     275
    ]
   ],
   "sav": "过夜",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 3",
   "model": "GPT-6.2",
   "num": 3,
   "group": "南卡先行",
   "title": "沿海双城",
   "why": "Wilmington 的河边、南卡老城和 Savannah 的广场都能看到。后三天分段北上，每天约四五小时。",
   "trade": "舍去 Duke 和北卡东岸老港。南下那天选 Southport 或 Georgetown 其中一个。",
   "caveat": "只列城际里程。两个市内日未计车程，单餐估计未含税和小费。",
   "miles": 1677,
   "cash": 2966,
   "days": [
    [
     "Richmond 一带",
     334,
     334,
     "里士满美术馆短停",
     315
    ],
    [
     "Wilmington, NC",
     237,
     237,
     "Cape Fear 河边",
     261
    ],
    [
     "Mount Pleasant",
     250,
     250,
     "南港或乔治敦二选一",
     193
    ],
    [
     "Mount Pleasant",
     0,
     0,
     "查尔斯顿老街与车灯展",
     0
    ],
    [
     "Savannah",
     169,
     169,
     "博福特后进萨凡纳",
     115
    ],
    [
     "Savannah",
     0,
     0,
     "福赛斯公园与广场",
     0
    ],
    [
     "Fayetteville",
     248,
     248,
     "北返至费耶特维尔",
     264
    ],
    [
     "Fredericksburg",
     247,
     247,
     "沿 I-95 分段北上",
     267
    ],
    [
     "回家",
     312,
     312,
     "08:00 离店回家",
     263
    ]
   ],
   "sav": "过夜",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 5",
   "model": "GPT-6.2",
   "num": 5,
   "group": "南卡先行",
   "title": "风车与稻港",
   "why": "在 Wilson 看废铁随风转，下一站去 Georgetown 看河港钟楼。先住 Florence，再下海岸。",
   "trade": "省去 Wilmington。第8天的 Durham 可以删掉，沿 I-95 直接去 Fredericksburg。",
   "caveat": "舒适档含 $350 预留，逐日表合计 $3,370，范围有差异。",
   "miles": 1720,
   "cash": 4255,
   "days": [
    [
     "Richmond 一带",
     330,
     330,
     "蟹饼与里士满",
     326
    ],
    [
     "Florence, SC",
     258,
     258,
     "风车和东卡烤肉",
     274
    ],
    [
     "Charleston 一带",
     168,
     168,
     "乔治敦钟楼",
     130
    ],
    [
     "Charleston 一带",
     30,
     30,
     "老宅与蟹肉饭",
     15
    ],
    [
     "Savannah",
     162,
     162,
     "博福特历史街区",
     125
    ],
    [
     "Savannah",
     30,
     30,
     "老宅取号与两座广场",
     15
    ],
    [
     "Fayetteville",
     240,
     240,
     "北上经佛罗伦萨",
     262
    ],
    [
     "Fredericksburg",
     288,
     288,
     "杜克短停可删",
     298
    ],
    [
     "回家",
     288,
     288,
     "马里兰午饭后回家",
     275
    ]
   ],
   "sav": "过夜",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 6",
   "model": "GPT-6",
   "num": 6,
   "group": "南卡先行",
   "title": "住在布拉夫顿",
   "why": "在 Bluffton 住两晚，白天去 Savannah，下午回 May River 边休息。适合想避开第六晚人群的家庭。",
   "trade": "省去老城住宿，换来一次往返。原案同口径估算多开 80 分钟，省 $423，需用实际房价再算。",
   "caveat": "含市区短途和预留。节日房差可能改变结论。",
   "miles": 1922,
   "cash": 4090,
   "days": [
    [
     "Richmond 一带",
     375,
     375,
     "VMFA 一厅",
     340
    ],
    [
     "Fayetteville",
     290,
     290,
     "Wilson 和烤肉",
     244
    ],
    [
     "Mount Pleasant",
     285,
     285,
     "港口与钟楼",
     238
    ],
    [
     "Mount Pleasant",
     80,
     80,
     "查尔斯顿博物馆",
     27
    ],
    [
     "Bluffton",
     200,
     200,
     "博福特与 May River",
     124
    ],
    [
     "Bluffton",
     175,
     175,
     "Pin Point、广场后撤",
     75
    ],
    [
     "Fayetteville",
     290,
     290,
     "沿高速回程",
     271
    ],
    [
     "Richmond 一带",
     300,
     300,
     "杜克家族与厂区",
     263
    ],
    [
     "回家",
     375,
     375,
     "河口午餐后回家",
     340
    ]
   ],
   "sav": "日访",
   "beau": true,
   "nights": 2
  },
  {
   "id": "方案 4",
   "model": "Claude Opus 5.5",
   "num": 4,
   "group": "少搬行李",
   "title": "南卡住四晚",
   "why": "连续四晚住 Charleston 一带，Beaufort 当天往返。沿途还能看雕塑花园和弗吉尼亚大学。",
   "trade": "舍去 Savannah。若周日看完庄园才走，下午的返程余量很小，建议早上直接回家。",
   "caveat": "日表合计 $2,530–3,790，与舒适档金额不一致。",
   "miles": 1725,
   "cash": 4820,
   "days": [
    [
     "Richmond 一带",
     300,
     300,
     "花园灯展",
     300
    ],
    [
     "Wilmington, NC",
     240,
     240,
     "威尔明顿河岸",
     235
    ],
    [
     "Charleston 一带",
     210,
     210,
     "雕塑花园，先核时段",
     180
    ],
    [
     "Charleston 一带",
     30,
     30,
     "历史街区与蟹肉饭",
     20
    ],
    [
     "Charleston 一带",
     48,
     48,
     "Magnolia 花园",
     40
    ],
    [
     "Charleston 一带",
     156,
     156,
     "博福特当日往返",
     140
    ],
    [
     "Durham",
     270,
     270,
     "第七天看杜克园地",
     280
    ],
    [
     "Charlottesville",
     222,
     222,
     "校园与夏洛茨维尔",
     210
    ],
    [
     "回家",
     336,
     336,
     "庄园或大学，建议早返",
     320
    ]
   ],
   "sav": "不去",
   "beau": true,
   "nights": 4
  },
  {
   "id": "方案 9",
   "model": "GPT-6",
   "num": 9,
   "group": "少搬行李",
   "title": "北卡两晚，南卡三晚",
   "why": "先住 Wilmington 两晚，再到 Mount Pleasant 三晚。冬季早收工，返程看杜克，最后住 Fredericksburg。",
   "trade": "省去 Beaufort 和 Savannah。第七天车程估计 5 小时 06 分至 6 小时 20 分，不含补电。",
   "caveat": "计市区和 $240 预留。纯驾驶使用原稿的上下限。",
   "miles": 1676,
   "cash": 3309,
   "days": [
    [
     "Chester",
     356,
     430,
     "里士满南侧落脚",
     340
    ],
    [
     "Wilmington, NC",
     254,
     310,
     "风车与醋汁烤肉",
     260
    ],
    [
     "Wilmington, NC",
     60,
     60,
     "大橡树与海边",
     28
    ],
    [
     "Mount Pleasant",
     228,
     249,
     "乔治敦港口午餐",
     175
    ],
    [
     "Mount Pleasant",
     50,
     61,
     "非裔历史馆与水岸",
     26
    ],
    [
     "Mount Pleasant",
     54,
     54,
     "虾船与社区灯饰",
     24
    ],
    [
     "Durham",
     306,
     380,
     "转场，老烟厂可删",
     321
    ],
    [
     "Fredericksburg",
     220,
     271,
     "杜克花园或美术馆",
     223
    ],
    [
     "回家",
     317,
     353,
     "早出发，下午到家",
     279
    ]
   ],
   "sav": "不去",
   "beau": false,
   "nights": 3
  },
  {
   "id": "方案 10",
   "model": "GPT-6",
   "num": 10,
   "group": "少搬行李",
   "title": "让第七天空下来",
   "why": "先住 Mount Pleasant 三晚，再去 Wilmington 两晚。第七天不用收行李，河边和午休都留得下。",
   "trade": "省去 Beaufort 和 Savannah。最后两天合计 12 小时 22 分驾驶，适合愿意早起的家庭。",
   "caveat": "含本地行车和 $356 预留。只算城际会明显缩短。",
   "miles": 1705,
   "cash": 3930,
   "days": [
    [
     "Richmond 一带",
     421,
     421,
     "里士满北郊早休",
     329
    ],
    [
     "Fayetteville",
     272,
     272,
     "烤肉与河谷花园",
     224
    ],
    [
     "Mount Pleasant",
     279,
     279,
     "Shem Creek 木栈道",
     233
    ],
    [
     "Mount Pleasant",
     100,
     100,
     "喷泉与车览灯展",
     42
    ],
    [
     "Mount Pleasant",
     115,
     115,
     "Middleton 水道与稻田",
     58
    ],
    [
     "Wilmington, NC",
     258,
     258,
     "乔治敦午餐后北上",
     177
    ],
    [
     "Wilmington, NC",
     90,
     90,
     "沿河慢走、午休",
     42
    ],
    [
     "Richmond 一带",
     336,
     336,
     "Wilson 风车与烤肉",
     276
    ],
    [
     "回家",
     406,
     406,
     "06:45 北返",
     324
    ]
   ],
   "sav": "不去",
   "beau": false,
   "nights": 3
  }
 ],
 "restaurants": [
  {
   "name": "Hannibal’s Kitchen",
   "city": "Charleston · SC",
   "dish": "蟹肉饭",
   "note": "把蟹肉和米饭拌匀，先尝原味。问有没有虾蟹双拼，多人示例可再加一盘青菜。",
   "url": "https://hannibalskitchen.com/menu",
   "addr": "16 Blake St, Charleston, SC",
   "ids": [
    7,
    8,
    3,
    5,
    6,
    4,
    9,
    10
   ]
  },
  {
   "name": "Lowcountry Produce",
   "city": "Beaufort · SC",
   "dish": "河边午饭",
   "note": "岛上讲解结束再进城，问一份当天的虾配玉米糊。若等位太久，带三明治去河边。",
   "url": "https://www.lowcountryproduce.com/",
   "addr": "Lowcountry Produce Market and Cafe, Beaufort, SC",
   "ids": [
    1,
    7,
    8,
    3,
    5,
    6,
    4
   ]
  },
  {
   "name": "Page’s Okra Grill",
   "city": "Mount Pleasant · SC",
   "dish": "虾配玉米糊",
   "note": "桥东住店才顺路。配一份秋葵，尝尝海虾和玉米糊两种不同的甜。",
   "url": "https://www.pagesokragrill.com/",
   "addr": "Pages Okra Grill Mount Pleasant SC",
   "ids": [
    7,
    8,
    3,
    5,
    6,
    9,
    10
   ]
  },
  {
   "name": "82 Queen",
   "city": "Charleston · SC",
   "dish": "奶油蟹汤",
   "note": "一碗 she-crab soup 配一份清淡主食。第六晚先核套餐和取消条款，再订早场。",
   "url": "https://www.82queen.com/",
   "addr": "82 Queen St Charleston SC",
   "ids": [
    1,
    7,
    8,
    4,
    9,
    10
   ]
  },
  {
   "name": "Parker’s Barbecue",
   "city": "Wilson · NC",
   "dish": "醋汁碎猪肉",
   "note": "认准 Wilson 的 301 公路店，只收现金或支票。点醋汁碎猪肉、卷心菜和玉米面点，多人示例分食。",
   "url": "https://parkersbbqwilson.com/menu/",
   "addr": "2514 US-301 Wilson NC",
   "ids": [
    7,
    8,
    5,
    6,
    9,
    10
   ]
  },
  {
   "name": "Mrs. Wilkes’ Dining Room",
   "city": "Savannah · GA",
   "dish": "拼桌家常菜",
   "note": "套餐举例 $87.50，含税未含小费。只收现金或支票。想安静就换附近小馆。",
   "url": "https://mrswilkes.com/",
   "addr": "107 W Jones St Savannah GA",
   "ids": [
    1,
    3,
    4,
    10
   ]
  },
  {
   "name": "Bertha’s Kitchen",
   "city": "Charleston · SC",
   "dish": "秋葵汤和利马豆",
   "note": "餐单随当天供应变化，先问汤和豆子。与蟹肉饭二选一，冬季不必来回跑。",
   "url": "https://archive.jamesbeard.org/blog/2017-americas-classic-berthas-kitchen",
   "addr": "Berthas Kitchen Charleston SC",
   "ids": [
    1,
    3
   ]
  },
  {
   "name": "Old Colony Smokehouse",
   "city": "Edenton · NC",
   "dish": "北卡烤猪肉",
   "note": "若上午选了宫殿，到店可能已经卖完。先核 第8天取餐时间，有确认订单再把它当午饭。",
   "url": "https://www.oldcolonysmokehouse.com/menu-1",
   "addr": "809 N Broad St Edenton NC",
   "ids": [
    1
   ]
  }
 ],
 "more": [
  {
   "title": "原网站 · 八天 / 九天",
   "note": "保留原路线、酒店与收藏。延长版第九天从特拉华州回家。"
  },
  {
   "title": "旧版 · 河港与海岛",
   "note": "第二晚住 Fayetteville，桥东两晚，Savannah 一晚。八天约 1,858 英里、纯驾 36 小时 25 分。续作为 方案 6。"
  },
  {
   "title": "旧版 · 风从稻港来",
   "note": "第二晚改住 Florence，桥东两晚，Savannah 一晚。八天约 1,814 英里、纯驾 35 小时 30 分。续作为 方案 7。"
  },
  {
   "title": "转贴稿 · 返程核对",
   "note": "与 方案 1 的主线重合，用于纠正车程和开放时间，不另计票。"
  },
  {
   "title": "已有汇总 · 九案对照",
   "note": "沿用 方案 9 的主线。借用其统一地名，与 9 份日表逐日核对。"
  },
  {
   "title": "第二份汇总 · 增加 Wilson",
   "note": "由 方案 1 续作，新增 Wilson 午饭与风车。它把两份八天旧稿也列入，所以展示 11 份旅行计划。"
  }
 ]
};

// A separate view keeps the original route, meal choices and calendar intact.
const SW=[
 ['compare','综合九天'],['compare-pair','逐日对照'],['compare-taste','小镇与美食'],['compare-sources','方案出处']
];
const sourceList={
 museum:['VMFA','https://reservations.vmfa.museum/state/Welcome.aspx'],
 inn:['酒店入场规则','https://www.jeffersonhotel.com/holidays'],
 duke:['Duke 校历','https://calendar.duke.edu/index?cf%5B%5D=Tour'],
 tour:['礼拜堂导览','https://chapel.duke.edu/visit'],
 garden:['花园','https://gardens.duke.edu/visit/hours-and-directions/'],
 rose:['面馆时间','https://rosesdurham.com/'],
 fuller:['餐馆分店','https://fullersbbq.com/locations/'],
 wilkes:['拼桌餐价','https://mrswilkes.com/'],
 shutt:['接驳班次','https://gastateparks.org/Wormsloe/Tours'],
 tourN:['公园讲解日历','https://www.nps.gov/planyourvisit/event-details.htm?id=C4A57241-A9C8-F3AF-B9C5D7A206391A2D'],
 rsm:['Smalls 的故事','https://www.nps.gov/people/robert-smalls.htm'],
 old:['故居','https://www.nps.gov/places/the-robert-smalls-house.htm'],
 nat:['游客中心','https://www.nps.gov/reer/planyourvisit/hours.htm'],
 penn:['校方博物馆','https://www.penncenter.com/visit/'],
 house:['老宅楼梯与时间','https://www.historiccharleston.org/house-museums/aiken-rhett-house'],
 newyear:['烟花时间','https://www.ccprc.com/event/nye-fireworks/834/'],
 park:['虾港栈道','https://tompsc.com/Facilities/Facility/Details/Shem-Creek-Park-36'],
 harbor:['河港步道','https://discovergeorgetownsc.com/things-to-do-in-georgetown-sc/georgetown-attractions/harborwalk/'],
 TP:['总督府','https://www.tryonpalace.org/plan-your-visit/hours'],
 pep:['汽水老店','https://pepsistore.com/visit/'],
 NC:['州立史迹','https://historicsites.nc.gov/plan-your-visit-0'],
 tea:['1774 年的决议','https://www.dncr.nc.gov/edenton-tea-party'],
 bay:['桥隧通告','https://www.cbbt.com/travel-advisory/'],
 nws:['天气预警','https://www.weather.gov/'],
 ex:['Exmore 快充','https://www.tesla.com/en_EU/findus/location/supercharger/ExmoreVASupercharger'],
 sal:['Salisbury 快充','https://www.tesla.com/findus/location/supercharger/salisburysupercharger'],
 WN:['公园时间','https://www.wilsonwhirligigpark.org/visiting-the-park'],
 pinpt:['开放日','https://chsgeorgia.org/pin-point-heritage-museum/'],
 closed:['关店报道','https://www.live5news.com/2026/05/03/rodney-scotts-bbq-officially-close/'],
 next:['原址变更','https://whatnow.com/charleston/restaurants/babas-taking-over-rodney-scotts-bbq-space/'],
 t1:['New Bern 至 Edenton','https://www.rome2rio.com/s/New-Bern/Edenton'],
 t2:['至 Chesapeake','https://www.travelmath.com/driving-time/from/Edenton%2C%2BNC/to/Chesapeake%2C%2BVA'],
 t3:['Edenton 至 Norfolk','https://www.travelmath.com/driving-time/from/Edenton%2C%2BNC/to/Norfolk%2C%2BVA'],
 t4:['Chesapeake 至 Norfolk','https://www.travelmath.com/driving-time/from/Chesapeake%2C%2BVA/to/Norfolk%2C%2BVA'],
 t5:['返程路线参考','https://www.google.com/maps/dir/?api=1&origin=Norfolk%2C+VA&destination=New+Jersey&travelmode=driving'],
 t6:['第七天路程','https://www.travelmath.com/driving-time/from/Charleston%2C%2BSC/to/New%2BBern%2C%2BNC'],
 h1:['Hilton Richmond Downtown','https://www.hilton.com/en/hotels/ricrdhh-hilton-richmond-downtown/hotel-info/'],
 h2:['Hilton Garden Inn Durham','https://www.hilton.com/en/hotels/rdumcgi-hilton-garden-inn-durham-university-medical-center/hotel-info/'],
 h3:['Andaz Savannah','https://www.hyatt.com/andaz/en-US/savrd-andaz-savannah/faqs'],
 h4:['Hyatt House Historic District','https://www.hyatt.com/hyatt-house/en-US/chsxh-hyatt-house-charleston-historic-district/hotel-info'],
 h4b:['Hyatt House Mount Pleasant','https://www.hyatt.com/hyatt-house/en-US/chsxm-hyatt-house-charleston-mount-pleasant/hotel-info'],
 h5:['DoubleTree New Bern','https://www.hilton.com/en/hotels/ewnmsdt-doubletree-new-bern-riverfront/'],
 h6:['Hyatt Place Chesapeake','https://www.hyatt.com/hyatt-place/en-US/orfzc-hyatt-place-chesapeake-greenbrier/rooms/QNQN'],
 h7:['Hampton Inn Edenton','https://www.hilton.com/en/hotels/ednnchx-hampton-edenton/hotel-info/']
};
const refBar=keys=>'<div class="wlinks">'+keys.split(' ').filter(Boolean).map(k=>href(sourceList[k][1],sourceList[k][0])).join('')+'</div>';
const findRoad=n=>collection.plans.find(z=>z.num===+n)||collection.plans[0];
const fly=x=>x===0?'市内另计':x<60?x+'分':Math.floor(x/60)+'时'+(x%60?pad(x%60)+'分':'');
const hrange=(a,b)=>a===b?fly(a):fly(a)+' 至 '+fly(b);
const roll=(rows,n)=>rows.reduce((sum,d)=>sum+d[n],0);
const sumHours=(p,i=0)=>hrange(roll(p.days.slice(i),1),roll(p.days.slice(i),2));
const shiftRoute=(start,end,via='')=>'https://www.google.com/maps/dir/?'+new URLSearchParams({api:1,...(start===BASE?{}:{origin:start}),destination:end,travelmode:'driving',...(via?{waypoints:via}:{})});
const wnav=(k,t)=>'<a class="wtext" href="#'+k+'">'+t+'</a>';
const weaveIntro=()=>`<a class="weave-entry" href="#compare"><div class="weave-stamp">${icon('compass',29)}</div><div><b>九份路书，一起看</b><p>从杜克南下，在两座老港慢慢北返。对照每天住哪里、开多久，挑一条适合全家的路。</p></div><span>查看综合路线</span></a>`;
const weaveMain=()=>{
const early=!state.coastLate, palace=!!state.coastPalace;
const via='Chesapeake Bay Bridge-Tunnel, VA|Exmore, VA|Salisbury, MD';
const r=[
 ['Richmond','抵达早，就去找一枚彩蛋',321,326,'07:15 离开新泽西。11 点左右在马里兰尝蟹饼，午饭和补电尽量放在一起。15:30 前到里士满再进 VMFA，给孩子一小时找法贝热彩蛋。','周六无住宿、餐饮预约或活动邀请，进不了 Jefferson 看圣诞树。晚到就直接吃饭。','museum inn h1',shiftRoute(BASE,'Richmond, VA','G&M Restaurant, Linthicum Heights, MD'),'在里士满住一晚'],
 ['Durham','跟着讲解员走进杜克礼拜堂',141,152,'08:10 上路。争取 11:15 停在 Bryan Center，先去洗手间。校历列 12:15–13:00 免费导览，实际随礼拜结束开始。13:20 到 Rose’s 吃面。','教堂网页顶栏和正文的时间有差异，采用校历与正文一致的当地中午场。面馆周日 17 点收市。冷就略过花园。','duke tour rose garden h2',shiftRoute('Richmond, VA','Bryan Center Parking Garage, Durham, NC'),'住杜克附近'],
 ['Savannah','用一顿南方家常菜拆开长途',310,348,'09:00 出发，11:00 左右在 Fayetteville 的 Fuller’s 停下。问问有没有 chicken and pastry，尝一口炖鸡配宽面片。下午再留一次补电休息。','认准 113 N Eastern Blvd 这家分店。若当日休息，改在补电点吃饭。傍晚只绕 Ellis Square。','fuller h3',shiftRoute('Durham, NC','Ellis Square, Savannah, GA','113 N Eastern Blvd, Fayetteville, NC'),'古城连住第一晚'],
 ['Savannah','吃一桌家常菜，坐车穿过老橡树',40,null,'10:30 到 Mrs. Wilkes，11 点开门。多人示例餐价 $87.50 含税，现金或支票另备小费。13:30 左右到 Wormsloe 游客中心，整点或半点坐接驳，往返留 90–120 分钟。','拼桌环境热闹。排队太久就改普通午饭，孩子不想等就逛广场。橡树大道按接驳安排。','wilkes shutt h3',shiftRoute('107 W Jones St, Savannah, GA','Wormsloe State Historic Site Visitor Center, GA'),'同一家住第二晚'],
 ['Charleston','去海岛上一所 1862 年的学校',186,125,'08:30 从 Savannah 出发，在 St. Helena Island 的 Darrah Hall 集合，11:00 参加国家公园免费讲解，约一小时、半英里。12:45 到 Beaufort 吃午餐。下午从 706 Craven St 走到河边，15:00 左右离开。','想少走可直接去 Beaufort 游客中心。校方博物馆的收费场另排，不必两场都听。住桥东和市区均可。','tourN penn nat rsm h4 h4b',shiftRoute('Savannah, GA','Charleston, SC','Darrah Hall, Saint Helena Island, SC|706 Craven Street, Beaufort, SC'),'冬季连住第一晚'],
 ['Charleston','把第六晚留给一家人',30,null,'10:00 看 Aiken-Rhett 老宅。午餐去 Hannibal’s 吃蟹肉饭，冬季若休息就换附近小馆。午后只挑一段海滨或市场，15:00 回房休息，17:00 吃早场晚饭。','老宅有台阶、地面不平。妈妈若不想爬楼就看水边。James Island 灯展当晚 20:00 有烟花，想安静就避开。','house newyear park',locate('Aiken-Rhett House Museum, Charleston, SC'),'同一家住第二晚'],
 ['New Bern','第七天去两条河相遇的地方',306,266,'08:15 从 Charleston 出发，Georgetown 的 Front Street 只走 20 分钟。带好路餐，随补电吃午饭。争取 16:00 前后到达。天没黑就到 Union Point Park 找两条河的交汇处。','第七天 Tryon Palace 关闭，遇堵直接删 Georgetown。酒店无充电，提前看车机安排。','harbor TP t6 h5',shiftRoute('Charleston, SC','New Bern, NC','Georgetown, SC'),'住河岸附近'],
 [early?'Chesapeake':'Edenton',palace?'一座总督府，半天逛港口':'从汽水柜台走到港口灯塔',early?191:120,early?156:92,(palace?'10:00 到历史中心，争取 10:30 宫殿首场。11:30 左右出发，约 13:30 到 Edenton。带午饭，不指望烧烤还有余量。':'10:00 去 Pepsi 老店，10:30 动身，约 12:30 到 Edenton。午饭选已确认供餐的 Old Colony，13:20 去史迹游客中心。')+'看法院草坪和灯塔。'+(early?'15:30 再开约 71 分钟，傍晚入住 Chesapeake。':'留在港口看落日，今晚不再挪车。'),'官网把多场导览表标作夏季，冬季场次仍要问。两种上午安排只选一项。','pep TP NC tea t1 '+(early?'t2 h6':'h7'),shiftRoute(palace?'North Carolina History Center, New Bern, NC':'Birthplace of Pepsi, New Bern, NC',early?'Chesapeake, VA':'Edenton, NC',early?'Historic Edenton State Historic Site, NC':''),early?'往北多走一段':'住灯塔附近的小镇'],
 ['回家','沿东岸半岛，给周一留些余量',early?372:436,early?355:418,'07:30 从 '+(early?'Chesapeake':'Edenton')+' 出发。先查海湾桥隧风况，再和内陆 I-95 比较。东岸线可在 Exmore 或 Salisbury 补电。按吃饭和休息共 75–105 分钟，预计 '+(early?'15:00–16:00':'16:00–16:45')+' 到家。','以上按城市间分段估算。拥堵、降雪或桥隧限行可能延误。遇冰雪预警优先调整，不勉强赶时。','bay nws ex sal '+(early?'t4':'t3')+' t5',shiftRoute(early?'Chesapeake, VA':'Edenton, NC',BASE,via),'返回新泽西']
];
return r;
};
const weavePick=(key,values,flag)=>'<div class="wswitch" role="group" aria-label="'+key+'">'+values.map((v,i)=>action('wv:'+flag+':'+i,v,'',+!!state[flag]===i?'open':'','aria-pressed="'+(+!!state[flag]===i)+'"')).join('')+'</div>';
function weavePage(){
 const h=activeHash(),which=Math.max(0,SW.findIndex(r=>r[0]===h));
 return `<div class="wrap weave" id="wv">
 <div class="wtop"><div><span class="kicker">南行手记　/　冬季特辑</span><h1>九条路线，怎样选</h1><p>冬季示例　·　9 天 8 晚　·　新泽西往返</p></div><div class="wcap">${icon('book',19)} 15 份归档中，9 份主案参与比较</div></div>
 <div class="wtab" aria-label="专题内容">${SW.map(([k,v],j)=>'<a href="#'+k+'" '+(j===which?'aria-current="page"':'')+'>'+v+'</a>').join('')}</div>
 ${[weaveStory,weavePair,weaveTastes,weaveSources][which]()}
 <div class="wbase">按 2026 年 12 月 14 日 20:44 美东时间的目录整理，本页提供九份主案的逐日表，原报告按文件自报模型标注。同一模型可有多份方案。酒店库存、节日餐位和实际路况还需临行核实。<div class="wlinks">${wnav('home','返回原版行程')}${wnav('compare-pair','逐日对照')}</div></div></div>`
}
function weaveStory(){
 const rows=weaveMain(),late=!!state.coastLate;
 return `<section class="wlead"><div><span class="eyebrow">综合路线</span><h2>先到萨凡纳，再沿老港北返</h2>
 <p>把杜克放在周日，把 Beaufort 留给周三。两座古城各住两晚，第七天用来赶路，周六再到 Edenton。多的一天，正好换来一段不必赶路的港口散步。</p>
 <div class="wlinks">${action('ws:it','看每天安排','cal','btn solid')}${wnav('compare-pair','两条路线并排看')}</div></div>
 <div class="wpainting">${art(3)}<span>Beaufort　/　南卡罗来纳</span></div></section>
 <div class="wthree">
 <div><b>9 份都留足两晚</b><p>Charleston 一带是共同选择。市区方便回房，Mount Pleasant 适合开车和自停。</p></div>
 <div><b>7 份停在 Beaufort</b><p>只想加一座小城，选南卡这座。六份去 Savannah 的路线，都把它放进了行程。</p></div>
 <div><b>6 份继续去 Savannah</b><p>五份住两晚，一份从 Bluffton 当天往返。若不去，三份都把时间留给了北卡 Wilmington。</p></div></div>
 <div class="wnote"><h3>九天怎么选</h3><p>喜欢小镇和校园，选下方的逆时针线。后来的 Claude 汇总提议 第2天绕 Wilson 看风车吃烤肉。这样赶不上杜克中午场，建议直去校园。若想把第七天的长途缩短，选「沿海双城」，把回程分成三天。若全家只想少收行李，选「南卡住四晚」，代价是舍去 Savannah。</p><div class="wlinks">${wnav('compare-pair','查看九案的取舍')}${wnav('compare-taste','沿途值得停的地方')}${wnav('compare-sources','查看原稿与核对记录')}</div></div>
 <div class="wheading" id="it"><div><span class="eyebrow">九天综合路书</span><h2>最后一晚，留在海边还是往北开？</h2></div>${action('wexport','导出综合版','down','btn outline')}</div>
 <p>采用「逆时针看小镇」的顺序，借用「稻米与海岛」的历史串讲和「北卡两晚，南卡三晚」的提前收工安排。选择会更新下方两天、地图和导出日历。原版路书和收藏保持原样。</p>
 <div class="wchoices"><div><b>第8天上午</b>${weavePick('上午景点',['汽水老店','总督府'],'coastPalace')}<p>${state.coastPalace?'首场 10:30，约 13:30 到港，带好路餐。':'汽水柜台停留半小时，留出在古城吃饭的时间。'}</p></div>
 <div><b>第8天晚</b>${weavePick('最后一晚',['Chesapeake','Edenton'],'coastLate')}<p>${late?'留在港口过夜，明早多开约一小时。':'15:30 动身，提前开完海湾南侧这一段。'}</p></div>
 <div class="wcalc" aria-live="polite"><small>第9天预计到家</small><b>${late?'16:00–16:45':'15:00–16:00'}</b><span>07:30 出发 · 纯驾约 ${fly(rows[8][2])}</span></div></div>
 <div class="wroute"><strong>约 ${rows.reduce((s,r)=>s+(r[3]||0),0).toLocaleString('en-US')} 城际英里</strong><span>九天合计约 ${fly(roll(rows,2))} 纯驾驶，含两天市内粗估。距离未计这两天。点击日期展开吃饭、备选和地图。</span></div>
 <div class="witinerary">${rows.map(([city,name,t,m,text,tip,ids,url,sleep],i)=>`<details class="wday" ${i===4||i===7||i===8?'open':''}><summary><span>${dateStr(i)} <small>${week(i)}</small></span><b>${name}</b><span>${city}</span><em>${fly(t)}</em>${icon('more',18)}</summary><div class="wdaybody"><div><p>${text}</p><p class="wtip">${tip}</p><div class="wlinks">${href(url,i===5?'地点导航':'路段地图','map','btn outline')}<span>${sleep}</span></div></div><div class="wref"><b>当天查阅</b>${refBar(ids)}</div></div></details>`).join('')}</div>
 <div class="wnote"><h3>先看两个连住，再算优惠</h3><p>分别比较 Savannah 和 Charleston 两晚连住的价格，考虑停车、早餐、附加费与退改条款。积分按实际可兑换的房型计算。</p>
 ${refBar('h3 h4 h4b')}<p>想在 第8天回家，直接选原版八天，留出周日在家休息。把北卡两座老港也塞进八天，最后两天就很难轻松。</p><div class="wlinks">${action('wold','打开原版八天','book','btn outline')}${wnav('compare-pair','看看其他八份主案')}</div></div>`
}

// Pairwise chart uses the authors' figures. Never silently substitute corrected estimates.
const pairRoads=()=>[findRoad(state.wLeft||1),findRoad(state.wRight||3)];
function weavePair(){
 const pair=pairRoads();
 const selectOne=(p,i)=>`<div class="wpick"><label for="wp${i}">${i?'对照路线':'先看这条'}</label><div class="wselect"><select id="wp${i}" data-wselect="${i}">${collection.plans.map(q=>`<option value="${q.num}" ${p.num===q.num?'selected':''}>${q.title}</option>`).join('')}</select></div>
 <p>${p.why}</p><p class="wtip">${p.trade}</p>
 <div class="wmets"><div><small>第六晚住在</small><b>${p.days[5][0]}</b></div><div><small>最后两天纯驾</small><b>${sumHours(p,7)}</b></div></div>
 <div class="wlinks">${action('wview:'+p.num,'查看逐日表','list')}</div></div>`;
 return `<div class="wheading"><div><span class="eyebrow">按原稿逐日核对</span><h2>想在哪儿冬季，哪天少开车？</h2></div>${action('ws:allnine','查看九案总表','list','btn outline')}</div>
 <div class="wpair">${pair.map(selectOne).join('')}</div>
 <p class="wfootnote">选择已保存在当前浏览器。重新选择同一条会对调两栏。条形按纯驾驶分钟数绘制，空心尾段表示原稿给出的范围。路况、吃饭和充电另计。</p>
 <div class="wtable"><div class="wtr wth"><strong>日期</strong>${pair.map(p=>'<strong>'+p.title+'</strong>').join('')}</div>
 ${pair[0].days.map((_,i)=>`<div class="wtr ${i===5||i===6?'wfest':''}"><div><b>${dateStr(i)}</b><small>${i===5?'第六晚':i===6?'第七天':week(i)}</small></div>${pair.map(p=>{const [city,l,h,t,m]=p.days[i];return `<div><b>${city}</b><p>${t}</p><div class="wlength"><svg aria-hidden="true" viewBox="0 0 450 7" preserveAspectRatio="none"><rect rx="3" y=".5" width="${h}" height="6" fill="none" stroke="currentColor"/><rect rx="3" width="${l}" height="7" fill="currentColor"/></svg></div><span>${hrange(l,h)}${m?' · '+m+' mi':''}</span></div>`}).join('')}</div>`).join('')}</div>
 <div class="wheading" id="allnine"><div><span class="eyebrow">标题可展开</span><h2>九案总表</h2></div>${action('wcsv','下载对照表','down','btn outline')}</div>
 <p>金额是各作者的多人示例全程舒适档估算。市内里程、预留金和税费算法不同，不能直接按价格排名。原表保留原案数字，修正见各行说明。</p>
 <div class="wall"><div class="wsumrow whdr"><b>主案</b><span>冬季住宿</span><span>英里</span><span>纯驾驶</span><span>估算费用</span><span></span></div>
 ${collection.plans.map(p=>`<details><summary class="wsumrow"><b>${p.title}</b><span>${p.days[5][0]}</span><span>${p.miles.toLocaleString('en-US')} mi</span><span>${sumHours(p)}</span><b>$${p.cash.toLocaleString('en-US')}</b>${icon('more',18)}</summary><div class="wdetail"><div><p>${p.why}</p><p>${p.trade}</p><p class="wtip">${p.caveat}</p></div><div><b>${p.model} · ${p.id}</b><p>八晚依次住在 ${p.days.slice(0,8).map(d=>d[0]).join(' / ')}。</p><div class="wlinks">${action('left:'+p.num,'选为左栏','list','btn outline')}${action('right:'+p.num,'选为右栏','list','btn outline')}${action('wview:'+p.num,'逐日表','list')}</div></div></div></details>`).join('')}</div>
 <div class="wnote"><h3>读这张表，先看 第7天和最后两天</h3><p>「让第七天空下来」第七天只开 90 分钟，最后两天却要开 12 小时 22 分。「沿海双城」第七天约 4 小时 08 分，最后两天约 9 小时 19 分。对同一位司机，轻松的一天放在哪儿，往往比总里程更有用。</p><div class="wlinks">${action('wduo','并排看这两条','grid','btn outline')}${wnav('compare','看综合版返程')}</div></div>`
}
const townEdits=[
 ['Beaufort 与 St. Helena Island','第5天　·　留半天','1862 年的学校与后来的国会议员','从 Darrah Hall 听完讲解，再到 Beaufort 的老消防站。Robert Smalls 生来被奴役，后来买下了曾经住过的房子。带孩子从街边看，不进入私宅。累了就把散步终点设在水边秋千。','tourN rsm old','Darrah Hall Saint Helena Island SC'],
 ['Edenton','第8天　·　留 90 分钟','一次没有倒茶入海的抗议','从 108 N Broad St 的游客中心走到法院前草坪，再找海湾边的灯塔。1774 年，51 位女性以拒买英国货表达政治主张。可以问孩子，今天如果用一次购物表态，你会选什么？','NC tea','Historic Edenton Visitor Center NC'],
 ['New Bern','第七天傍晚和翌晨','先找熊，再选汽水或宫殿','Union Point Park 看两河交会，回酒店时找熊雕像。第二天喜欢商业故事就去 Pepsi 诞生地，喜欢建筑就进总督府，两处都走会挤掉 Edenton 的下午。','pep TP','Union Point Park New Bern NC'],
 ['Georgetown','第七天途中　·　20 分钟','看货物怎么从河上进城','在 Front Street 找钟楼，走到 Harborwalk 看一眼河，再回到车上。第七天按户外短停安排，晚了或雨大就跳过。','harbor','Harborwalk Georgetown SC'],
 ['Wilson','适合内陆线　·　30 分钟','让孩子猜哪架风车先动','公园里，废旧金属随风改变方向。挑一片叶片，找找风力怎样带动另一边。园地全年开放，停车后走一小圈就好。最新汇总也提议周日先绕 Wilson 吃烤肉。这样会错过杜克中午场，可以把它留给内陆线。','WN','Vollis Simpson Whirligig Park Wilson NC'],
 ['Pin Point','适合 第6天在 Savannah 的路线','从牡蛎罐头厂听社区故事','小渔村的旧加工厂把一盘海鲜和一个社区连了起来。常规周四至周六开放，其他时间不排。选「稻米与海岛」才更顺，冬季营业另核。','pinpt','Pin Point Heritage Museum Savannah GA']
];
function weaveTastes(){
 return `<div class="wheading"><div><span class="eyebrow">把小镇放回路线里</span><h2>这次停四处，另外两处留给备选</h2></div></div>
 <div class="wtowns">${townEdits.map(([city,k,h,p,ref,addr])=>`<div><span class="eyebrow">${k}</span><h3>${city}</h3><b>${h}</b><p>${p}</p><div class="wlinks">${navTo(addr)}${refBar(ref)}</div></div>`).join('')}</div>
 <div class="wheading"><div><span class="eyebrow">九份餐厅表合并</span><h2>特意留出一顿饭，去吃什么？</h2></div></div>
 <p>按各方案的餐厅清单计数，同一家店在同一份里只计一次，备选也计入。点「提及的方案」查看出处。出现频率不能说明节日营业或还有座位。</p>
 <div class="wnote walert"><h3>删掉一个旧地址</h3><p>有四份清单提到 Rodney Scott’s。Charleston 的 1011 King St 原店已经关闭，别照旧地址开过去。想吃整猪，走北卡内陆选 Wilson，走海岸先确认 Edenton 当天供应。</p>${refBar('closed next')}</div>
 <div class="wfoods">${collection.restaurants.map(r=>`<article><div class="wline"><span class="eyebrow">${r.city}</span><b>${r.ids.length} / 9 份</b></div><h3>${r.dish}</h3><strong>${r.name}</strong><p>${r.note}</p><div class="wlinks">${href(r.url,'店家资料','book')}${navTo(r.addr)}</div><details><summary>提及的方案</summary><div class="wlinks">${r.ids.map(n=>action('wview:'+n,findRoad(n).title,'list')).join('')}</div></details></article>`).join('')}</div>`
}
function weaveSources(){
 return `<div class="wheading"><div><span class="eyebrow">查阅 15 个文件夹</span><h2>哪些算一份独立方案？</h2></div>${action('wcsv','下载九案逐日表','down','btn outline')}</div>
 <p>按九天主案统计。9 份主案来自 3 种自报模型，按方案计数，不代表 9 个不同模型。检查了每份报告、元数据和逐日表，并以已有汇总校对地名和时长。两份旧稿按各自的续作计一次，另列原站、核对稿和两份已有汇总。第二份汇总含两条八天旧线，所以共列 11 条。这里按九天主案比较，八天版留在下方。</p>
 <div class="wsource">${collection.plans.map(p=>`<div class="wdetail"><div><h3>${p.title}</h3><small>${p.model}　·　${p.id}</small><p>${p.why}</p></div><div class="wlinks">${action('wview:'+p.num,'逐日表','list')}${action('wopen:'+p.num,'放进对照','swap','btn outline')}</div></div>`).join('')}</div>
 <div class="wheading"><h2>其余六份的用途</h2></div>
 <div class="wsource">${collection.more.map(r=>`<div class="wdetail"><div><b>${r.title}</b><p>${r.note}</p></div><div></div></div>`).join('')}</div>
 <div class="wnote"><h3>为什么末日多算了一小时？</h3><p>Edenton 经 Norfolk 再沿半岛回家，两段估时约 1 小时 13 分和 6 小时 03 分，合计 7 小时 16 分。把前一晚移到 Chesapeake，次日到 Norfolk 约 9 分钟，合计约 6 小时 12 分。两种都要再留吃饭和补电时间。</p>${refBar('t2 t3 t4 t5 bay')}</div>
 <div class="wheading"><h2>节日容易踩空的地方</h2></div>
 <div class="wsource">${[['第1天　里士满','周六看 Jefferson 大堂装饰须有住宿、餐饮预约或活动邀请。早到改去 VMFA。','inn museum'],['第2天　杜克','校历是当地中午 12:15。Rose’s 常规周日 17 点关门，放到午餐。','duke tour rose'],['第4天　萨凡纳','Wormsloe 橡树大道按整点、半点接驳安排，回程另留时间。','shutt'],['第5天　海岛','Darrah Hall 的国家公园免费场和校方博物馆的收费场是两套活动。','tourN penn'],['第6天　查尔斯顿','老宅需要爬楼。James Island 20 点有烟花，想清静就不去。','house newyear'],['第8天　北卡','Edenton 官网列出的是夏季导览表。冬季场次待核，不保证 14 点入场。','NC TP']].map(([x,y,z])=>`<div class="wdetail"><div><b>${x}</b><p>${y}</p></div>${refBar(z)}</div>`).join('')}</div>`
}

function weaveExport(){
 popup('导出九案专题',`<div class="depart">${departureField()}</div><p>综合路书含 9 天，第8天选${state.coastPalace?'总督府':'汽水老店'}，最后一晚住 ${state.coastLate?'Edenton':'Chesapeake'}。导出沿用这组选择。</p>
 ${[['woff','book','离线网页','保存综合路书、九案对比与原版。地图和出处链接需要联网。'],['wcal','cal','综合版日历','9 个全天事件，每天带安排、住宿城市和地图。'],['wprint','print','打印综合路书','按日期整理，包含每日建议与备选。'],['wcsv','list','九案逐日数据','81 行，含住宿、驾驶时间、里程和费用估算。']].map(([k,ic,t,y])=>`<button class="exportOpt" data-act="${k}">${icon(ic,24)}<span><b>${t}</b><small>${y}</small></span></button>`).join('')}`)
}
function weaveCsv(){
 const body=[['方案','模型','编号','日期','当晚','内容','原稿纯驾分钟下限','原稿纯驾分钟上限','原稿里程约_mi','原方案多人示例全程估算美元_勿逐日累加','说明']];
 for(let p of collection.plans)p.days.forEach(([city,l,h,t,m],i)=>body.push([p.title,p.model,p.id,dateISO(i),city,t,l||'',h||'',m||'',p.cash,p.caveat]));
 return '\uFEFF'+body.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n'
}
function weaveCalendar(){
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Southern Journey//Coast//ZH','CALSCALE:GREGORIAN','X-WR-CALNAME:南行手记 · 综合九日'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 weaveMain().forEach(([city,head,t,m,p,b,refs,u,h],i)=>lines.push('BEGIN:VEVENT','UID:coast-'+state.depart+'-'+i+'@southbound.invalid','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+dateISO(i).replaceAll('-',''),'DTEND;VALUE=DATE:'+dateISO(i+1).replaceAll('-',''),'TRANSP:TRANSPARENT','SUMMARY:'+icsEscape(head+' · '+city),'LOCATION:'+icsEscape(city),'DESCRIPTION:'+icsEscape(p+'\n'+b+'\n'+h+' · 纯驾约 '+fly(t)+'\n'+u),'END:VEVENT'));
 lines.push('END:VCALENDAR');return lines.map(s=>{let a='',n=0;for(const c of s){let w=new TextEncoder().encode(c).length;if(n+w>74){a+='\r\n ';n=1}n+=w;a+=c}return a}).join('\r\n')+'\r\n'
}
function weavePrint(){
 let r=weaveMain();$('#paper').innerHTML=[0,3,6].map((j,k)=>`<article><header><b>南行手记 · 九案综合版</b><span>冬季示例 · 九天</span></header><h1>${['沿内陆南下','从橡树到海岛','沿老港回家'][k]}</h1>${r.slice(j,j+3).map(([city,h,t,m,p,b,refs,url,s],i)=>`<h3>${dateStr(i+j)}　${h}</h3><p><b>${city}</b> · ${s} · 纯驾驶约 ${fly(t)}</p><p>${p}</p><p>${b}</p><p>${href(url,'当天地图')}　${refs.split(' ').filter(v=>v.startsWith('h')&&v.length<=3).map(v=>sourceList[v][0]).join(' / ')}</p><hr>`).join('')}<footer>美东时间，未预订。酒店和餐馆按当天情况调整。　${k+1} / 3</footer></article>`).join('')
}
function updatePair(index,n){
 const pair=pairRoads().map(p=>p.num);
 if(pair[1-index]===n)pair[1-index]=pair[index];
 pair[index]=n;[state.wLeft,state.wRight]=pair;storeState();
 if(activeHash()!=='compare-pair'){location.hash='compare-pair';return}
 draw(true);let el=$('#wp'+index);el?.focus({preventScroll:true});
 if(el&&el.getBoundingClientRect().top<90)$('#wv').scrollIntoView({block:'start'})
}
root.addEventListener('change',e=>{if(e.target.matches('[data-wselect]'))updatePair(+e.target.dataset.wselect,+e.target.value)});
function viewPlan(num){
 const p=findRoad(num);
 const body=p.days.map(([city,l,h,topic,miles],i)=>
   `<section class="local-day"><small>${dateStr(i)}　${week(i)} · ${hrange(l,h)}${miles?' · '+miles+' mi':''}</small><h3>${city}</h3><p>${topic}</p></section>`
 ).join('');
 popup(p.title+' · 逐日表',`<p>${p.why}</p><p>${p.trade}</p>${body}<p>${p.caveat}</p><div class="wlinks">${action('wopen:'+p.num,'放进对照','swap','btn outline')}${action('wcsv','下载九案逐日表','down','btn outline')}</div>`);
}

function weaveAct(a,b,c,act){
 switch(a){
 case 'wv':{if(!['coastLate','coastPalace'].includes(b))return;state[b]=!!+c;storeState();draw(true,act);return}
 case 'ws':root.querySelector('#'+b)?.scrollIntoView({block:'start'});return;
 case 'wold':state.n=8;state.last=0;pos.home=0;storeState();location.hash='home';return;
 case 'wview':viewPlan(+b);return;
 case 'left':case 'wopen':case 'right':if($('#modal').open)$('#modal').close();updatePair(a==='right'?1:0,+b);return;
 case 'wduo':state.wLeft=10;state.wRight=3;storeState();draw(true);$('#wv').scrollIntoView({block:'start'});return;
 case 'wexport':weaveExport();return;
 case 'wcsv':$('#modal').close();dl('南行手记_九案逐日对照.csv',weaveCsv(),'text/csv;charset=utf-8');return;
 case 'woff':$('#modal').close();offline(true);return;
 case 'wprint':$('#modal').close();weavePrint();window.print();return;
 case 'wcal':if(needDate())return;$('#modal').close();dl('南行手记_综合九日.ics',weaveCalendar(),'text/calendar;charset=utf-8');return;
 }
}

const glyph={
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3 10h18M7 14h.5m4 0h.5m4 0h.5M7 17.5h.5m4 0h.5"/>',
people:'<circle cx="9" cy="7.2" r="3.45"/><path d="M2 20v-2a6.8 5 0 0 1 13.6 0v2m.2-16a3.3 3.3 0 0 1 0 6.4M18 13.3q4 1 4 5V20"/>',
bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1Z"/>',
book:'<path d="M12 6C9 4 5 3 2 4v15c3-1 7 0 10 2 3-2 7-3 10-2V4c-3-1-7 0-10 2Zm0 0v15"/>',
pin:'<path d="M20 10c0 5.4-8 12-8 12s-8-6.6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3Zm6-3v15m8-12v15"/>',
route:'<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M8 5h9a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9"/>',
food:'<path d="M3 3v5c0 4 7 4 7 0V3M6.5 3v18M20 21V3c-4 1-6 6-5 11h5"/>',
coffee:'<path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2"/>',
print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3m-1-6h1"/><path d="M6 14h12v7H6Z"/>',
down:'<path d="M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4M12 3v12m-5-5 5 5 5-5"/>',
car:'<path d="m4.5 10 2-5h11l2 5M2 18v-5q0-3 3-3h14q3 0 3 3v5H2Zm2 0v2m16-2v2M5.4 14h2.2m8.8 0h2.2"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
list:'<path d="M3 5h.7M3 12h.7M3 19h.7M8 5h13M8 12h13M8 19h13" stroke-width="2.1"/>',
bolt:'<path d="M13.5 2 4 14h7l-.75 8L20 10h-7.5Z"/>',
compass:'<circle cx="12" cy="12" r="9.4"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/>',
bed:'<path d="M2 5v15m0-4h20v4m-1-4v-5a2 2 0 0 0-2-2h-8v7M2 13h9"/><circle cx="6.5" cy="10" r="1.7"/>',
check:'<path d="m4.5 12 5 5L20 6"/>',
todo:'<rect x="4" y="5" width="16" height="17" rx="2"/><rect x="8" y="2" width="8" height="5" rx="2" fill="var(--paper)"/><path d="m8.5 14 2.5 2.5 4.5-5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',home:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
leaf:'<path d="M20 3c-6 5-15-1-16 10a7 7 0 0 0 12 5c4-4 4-11 4-15ZM3 21 14 10"/>',
park:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
ticket:'<path d="M3 5v4a3 3 0 0 1 0 6v4h18v-4a3 3 0 0 1 0-6V5Zm12 1v1m0 4v2m0 4v1"/>',
swap:'<path d="M18 8a7 7 0 0 0-13-1M18 4v5h-5m-7 7a7 7 0 0 0 13 1M6 20v-5h5"/>',
card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
pen:'<path d="m4 16 13-13 4 4-13 13-5 1Zm10-10 4 4"/>',
more:'<path d="M12 5v14M5 12h14"/>'};
const icon=(name,size=19)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name]||glyph.pin}</svg>`;
const $=(x,el=root)=>el.querySelector(x);
const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));

const basekey='tl-southbound-26-v1'+(prefs.exportID?'-'+prefs.exportID:'');
const defaults=()=>({n:8,stars:[],easy:[],tasks:[],menu:{},view:"grid",last:0,rate:false,award:true});
let state=Object.assign(defaults(),prefs);
let canSave=true;
try{
 const cached=JSON.parse(localStorage.getItem(basekey)||'null');
 if(cached && [8,9].includes(cached.n) && ['grid','list'].includes(cached.view) &&
    ['tasks','stars','easy'].every(k=>Array.isArray(cached[k])) && cached.menu &&
    Number.isInteger(cached.last) && cached.last>=0 && cached.last<9)state={...state,...cached};
}catch{canSave=false}
const save=()=>{try{localStorage.setItem(basekey,JSON.stringify(state))}catch{canSave=false}};
const storeState=()=>{save();if(!canSave)toast("本次浏览有效，可下载随身版保存选择")};
let tmr;function toast(s){const b=$('#status');b.textContent=s;b.classList.add("on");clearTimeout(tmr);tmr=setTimeout(()=>b.classList.remove("on"),2350)}
const days=()=>state.n===9?[...dayList,last9,day9]:[...dayList,last8];
const pad=n=>String(n).padStart(2,"0");
const validDate=v=>typeof v==="string"&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
if(!validDate(state.depart))state.depart="";
const dateISO=i=>state.depart?new Date(Date.parse(state.depart)+i*86400000).toISOString().slice(0,10):"第"+(i+1)+"天";
const dateStr=i=>state.depart?dateISO(i).slice(5).replace("-",'.'):dateISO(i);
const week=i=>state.depart?"周"+"日一二三四五六"[new Date(dateISO(i)).getUTCDay()]:"";
const departureField=()=>'<label><span>选填出发日</span> <input type="date" aria-label="选填出发日" min="2000-01-01" max="2099-12-20" data-depart value="'+state.depart+'"><small>只保存在这台设备上，可清空</small></label>';
function needDate(){if(state.depart)return false;toast('请先选出发日，再导出日历');$('#modal [data-depart]')?.focus();return true}
function localTime(day,time){
 const date=dateISO(day), noon=new Date(date+'T12:00:00Z');
 const h=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'}).format(noon));
 return new Date(Date.parse(date+'T'+time+':00Z')+(12-h)*3600000)
}


const dayName=i=>"DAY "+pad(i+1);
const keyDay=i=>i===7&&state.n===9?"d7x":"d"+i;
const choiceID=(i,s)=>keyDay(i)+"/"+s.label;
const choice=(i,s)=>s.choices.includes(state.menu[choiceID(i,s)])?state.menu[choiceID(i,s)]:s.choices[0];
const selected=(i,s)=>food[choice(i,s)];
const isEZ=i=>state.easy.includes(keyDay(i));
const schedule=i=>days()[i].stops.filter(s=>!s.extra||!isEZ(i));
const activeMeals=()=>days().flatMap((d,i)=>d.stops.filter(s=>s.choices).map(s=>({s,i})));
const dist=()=>days().reduce((c,d)=>c+d.miles,0);
const activeHotel=id=>id===1&&state.rate?mtHyatt:hotels[id];
const cost=()=>43500+(state.n===9?12000:0)+(state.rate?20000:0)+(state.award?0:20000);
const listCheck=()=>tasks.map(([a,items],j)=>[a,j===1&&state.n===9?[...items,"预留 Winterthur 宅邸场次，确认接驳、楼梯及取消条款。"]:items]);
const href=(url,label,ic="",cls="quiet")=>url?`<a class="${cls}" href="${esc(urls[url]||url)}" target="_blank" rel="noopener noreferrer">${ic?icon(ic,16):""}${label}</a>`:"";
const locate=(addr,mode="driving")=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(addr)+"&travelmode="+mode;
const navTo=(addr,mode="driving",label="导航")=>addr?href(locate(addr,mode),label,"pin"):"";
const forecast=d=>"https://forecast.weather.gov/MapClick.php?lat="+d.weather[0]+"&lon="+d.weather[1];
const links=v=>v.map(([label,url])=>href(url,label)).join("");
const action=(id,txt,ic="",cls="quiet",attrs="")=>`<button type="button" class="${cls}" data-act="${id}" ${attrs}>${ic?icon(ic):""}${txt}</button>`;
const art=(n,food=false,classname='')=>`<div role="presentation" class="art ${food?'plate':'town'} ${classname} art-col-${n%3} art-row-${Math.floor(n/3)}"></div>`;
const star=(id,label="")=>{let on=state.stars.includes(id);return action('star:'+id,'','bookmark','star'+(on?' chosen':''),`aria-label="${on?'取消收藏':'收藏'}${esc(label)}" title="${on?'取消收藏':'收藏'}" aria-pressed="${on}"`)};
const mark=`<span class="logo"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 51"><path fill="#ef884a" d="M4 32a23.5 23.5 0 1 1 47 0Z"/><path fill="#fff1be" d="M10 31a13 13 0 0 1 26 0Z"/><path fill="#fff3cf" d="M6 21h11v1.6H6zm26-8h16v1H32zM5 25h21v1H5z"/><path fill="#134b3e" d="M2 31q8-6 16-3t8 0q16 4 22-3l7 8-5 5-6 3-5 5-11 4H16l-7-3 5-7 3-3-11-1Zm37-19q-2 12 4 20h-5q-4-10-1-20h2Z"/><path fill="#134b3e" d="M38 12Q30-3 23 10q5-3 12 3c-7-2-12 0-14 6q9-6 15-5-7 2-6 11 1-5 8-10l8 9q1-7-5-10 8 0 12 6-3-9-13-8 5-5 12-3-8-8-14 3Z"/><path d="M28 30c-6 3 15 4 1 8-9 3-11 6-9 11l10 1c-6-7 7-9 7-13s-13-4-9-7" fill="#fff8e8"/></svg><span>南行手记</span></span>`;
let filter="all",textQuery="",stateFilter="all",listView="all";
const activeHash=()=>location.hash.replace(/^#/,'')||'home';
const defaultDay=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const dat=['year','month','day'].map(t=>parts.find(p=>p.type===t).value).join('-');let ix=days().findIndex((d,i)=>dateISO(i)===dat);return ix>=0?ix:Math.min(state.last,state.n-1)};
function setNav(page) {
 const navitems=[["home","行程总览","compass","总览"],["compare","九案合看","grid","九案"],["day-"+defaultDay(),"每日路书","book","路书"],["food","沿途美食","food","美食"],["stay","住宿补给","bed","住宿"],["todo","行前清单","todo","清单"]];
 $('#header').innerHTML=`<div class="wrap navinner"><a href="#home" class="brand" aria-label="南行手记首页">${mark}</a>
 <nav aria-label="主要导航">${navitems.map(([k,n,ic,l])=>`<a href="#${k}" aria-label="${n}" ${k.split('-')[0]===page?'aria-current="page"':''}>${icon(ic,21)}<span>${n}</span><small>${l}</small></a>`).join('')}</nav>
 <div class="tools"><a class="favorite ${page==='saved'?'active':''}" href="#saved" title="行程收藏" aria-label="行程收藏">${icon('bookmark',21)}<span>收藏</span>${state.stars.length?`<b>${state.stars.length}</b>`:''}</a>
 ${action(page==="compare"?"wexport":"export",page==="compare"?"导出专题":"导出路书","down","btn export")}</div></div>`;
 $('#footer').innerHTML=`<div class="wrap footinner"><a href="#home">${mark}</a><span>${checked} 整理　·　美国东部时间　·　行程规划，尚未预订</span>${action('about','使用说明与来源')}</div>`;
}
const lengthSwitch=()=>`<div class="seg" role="group" aria-label="选择旅行天数">${[8,9].map(n=>action("length:"+n,`${n} 天 ${n-1} 晚`,'',state.n===n?'sel':'',`aria-pressed="${state.n===n}"`)).join('')}</div>`;
const pageTitle=(title,en,sub,panel="")=>`<div class="sectiontitle"><div><span class="kicker">${en}</span><h1>${title}</h1><p>${sub}</p></div>${panel}</div>`;
function home(){
return `<section class="hero"><div class="paperlight"></div><div class="wrap herowrap"><div class="heroText">
 <div class="hand"><span></span>Southern Road Trip<span></span></div><h1>一路向南</h1>
 <p class="tagline">从新泽西到萨凡纳的冬季自驾</p>
 <div class="dateline">${departureField()}<span>行程、费用与住宿均为示例，未预订</span></div>
 <div class="heroActs"><a href="#day-${defaultDay()}" class="btn solid">${icon('book',19)}查看每日路书</a>${action("map","路线地图","map","btn plain")}</div>
 </div></div></section>
 <div class="wrap overview">${weaveIntro()}<div class="toolbar"><div class="summaryTitle"><h2>原版每日行程</h2><span class="miles">${icon('route',18)}全程约 ${(Math.round(dist()/10)*10).toLocaleString('en-US')} 英里</span></div><div class="views">${lengthSwitch()}<div role="group" class="viewtgl" aria-label="切换视图">${["grid","list"].map((v,i)=>action("view:"+v,"",v,state.view===v?"on":"","title='"+(i?'列表':'卡片')+"视图' aria-label='"+(i?'列表':'卡片')+"视图' aria-pressed='"+(state.view===v)+"'")).join('')}</div></div></div>
 <div class="grid ${state.view==='list'?'list':''}">${days().map(dayCard).join("")}</div>
 <div class="tail"><div>${icon("leaf",25)}<div><h3>${state.n===8?"第9天留在家休息":"给杜邦庄园留一个下午"}</h3><p>${state.n===8?"想看 Winterthur 节庆展，可以换成九天。前七天保持原样。":"第8天游览庄园，夜宿威尔明顿。第二天只开最后一段。"}</p></div></div>${action("length:"+(state.n===8?9:8),state.n===8?"多住一晚":"改回八天","swap","btn outline")}</div>
 </div>`}
function dayCard(d,i){
 return `<article class="dayCard"><a class="cardLink" href="#day-${i}" aria-label="第 ${i+1} 天，${d.cn}，${d.head}"><div class="picture">${art(d.img)}<div class="daylabel">${dayName(i)}</div></div>
 <div class="cardtext"><div class="carddate">${dateStr(i)}<i>·</i>${week(i)}</div>
 <h3>${d.cn}</h3><div class="eng">${d.en}</div><p>${d.tag}</p><div class="mini">${icon(i===4?'leaf':'car',16)}${i===4?'市内慢游':d.miles+' mi'}<span></span>${icon(d.stay>=0?'bed':'home',17)}${d.stay>=0?'住'+hotels[d.stay].city:'回新泽西'}</div></div></a>${star(keyDay(i),d.cn)}</article>`;
}
function dsTabs(current,link=true){
 return `<div class="datebar">${days().map((d,i)=>`<a class="${current===i?'sel':''}" ${current===i?'aria-current="date"':''} href="#day-${i}"><span>${dateStr(i)} ${week(i)}</span>${d.cn}</a>`).join("")}</div>`;
}
function refs(d){return `<div class="rowlinks">${links(d.refs)}</div>`}
function mealTime(i,s){
 let key=choice(i,s);
 if(key==='smith'&&i===1)return '13:00';
 if(key==='plaza'&&i===7&&state.n===9)return '12:10';
 if(key==='plaza'&&i===7)return '12:50';
 if(key==='oak')return '17:00';
 if(key==='poogan')return '19:00';
 if(key==='bmat'&&s.label==='晚餐')return '18:00';
 return s.time;
}
function stopsFor(i){
 const has=k=>days()[i].stops.some(s=>s.choices&&choice(i,s)===k);
 return schedule(i).filter(s=>{
  if(i===1&&s.name?.startsWith('Lumberton')&&has('smith'))return false;
  if(i===2&&s.name?.includes('Shem Creek')&&has('oak'))return false;
  if(i===7&&s.name?.startsWith('Aberdeen')&&has('plaza'))return false;
  return true;
 }).map(s=>{
  if(s.choices)return {...s,time:mealTime(i,s)};
  if(state.rate&&s.addr===hotels[1].addr){
   let h=activeHotel(1);
   return {...s,addr:h.addr,note:s.note===hotels[1].name?h.name:s.note,link:s.link===hotels[1].site?h.site:s.link}
  }
  return s;
 }).sort((a,b)=>a.time.localeCompare(b.time))
}
function dailyLink(i){
 const d=days()[i],ss=stopsFor(i);
 const orig=i===0?BASE:activeHotel(days()[i-1].stay).addr;
 const dest=d.stay===-1?BASE:activeHotel(d.stay).addr;
 const foodAt=label=>{let meal=ss.find(s=>s.choices&&s.label.includes(label));return meal?selected(i,meal).addr:null};
 const present=addr=>ss.some(s=>s.addr===addr)?addr:null;
 const midday=foodAt('午餐'),supper=foodAt('晚餐');
 const routes=[
  [midday,A.ac,supper],
  [present(A.w),midday],
  [A.c,A.ar,supper],
  [A.old,A.b],
  [A.sh,midday,isEZ(i)?null:A.p],
  [midday,present(A.d),supper],
  [present(A.g),A.t,midday],
  [present(A.f),midday,state.n===9?A.wt:null],
  []
 ];
 const waypoints=[...new Set(routes[i].filter(v=>v&&v!==orig&&v!==dest))];
 const p=new URLSearchParams({api:1,...(orig===BASE?{}:{origin:orig}),destination:dest,travelmode:i===4?'walking':'driving'});
 if(waypoints.length)p.set("waypoints",waypoints.join("|"));
 return "https://www.google.com/maps/dir/?"+p
}

function mealOpt(i,s){
 let id=choiceID(i,s);
 return s.choices.length<2?'':`<div class="altRow"><span>换一家</span>${s.choices.filter(k=>choice(i,s)!==k).map(k=>action("swap:"+i+":"+s.label+":"+k,food[k].name,"","alt")).join("")}</div>`
}
const menuLinks=(r,walk=false)=>`<div class="rowlinks">${navTo(r.addr,walk?'walking':'driving',walk?'步行导航':'导航')}${href(r.menu,"菜单与营业") }${r.book?href(r.book,'查订位'):""}</div>`;
const payNote=r=>r.benefit?`<div class="pay">${icon("card",17)}<span>${r.benefit}</span></div>`:'';
function timeline(i){
 return stopsFor(i).map(s=>{
 let f=s.choices?selected(i,s):null;
 let note=f?f.tip:s.note;
 if(f&&f.key==="smith"&&i===1)note="略过 Wilson 午餐，车上备小食，约 13 点在 Lumberton 吃饭和休息。";
 return `<li class="event ${s.kind}"><time>${s.time}</time><span class="eventIcon">${icon(s.kind,17)}</span>
 <div class="eventText">${f?`<div class="eyebrow">${s.label}　·　${f.town}</div>${star('f:'+f.key,f.name)}`:""}
 <h3>${f?f.name:s.name}${s.extra?'<small>可选</small>':''}</h3>
 ${f?`<strong>${f.special}</strong>`:""}<p>${note}</p>
 ${f?menuLinks(f,i===4||(i===3&&s.label==='午餐')||(i===2&&s.label==='午餐'))+payNote(f)+mealOpt(i,s):`<div class="rowlinks">${navTo(s.addr,i===4||s.name.includes('Smalls')||s.name.startsWith('Rainbow')?'walking':'driving')}${href(s.link,s.link==='ride'?'查询班次':s.kind==="bolt"?'超充信息':'查看官网')}</div>`}
 </div></li>`}).join("")
}
function hotelContent(j,mini=false){
 if(j===-1)return `<div class="panel"><h3>${icon('home')}今晚回家</h3><p>看实时天气和路况，不把抵家时间排得太紧。</p></div>`
 let h=activeHotel(j),rate=j===2&&!state.award?"40,000 分":h.rate;
 return `<div class="lodging ${mini?'panel':''}">${mini?`<h3>${icon('bed')}今晚住这里</h3>`:''}<h4>${h.name}</h4><p class="addr">${h.addr}</p>
 <b class="amount">${rate}</b>
 <p>${j===2&&!state.award?'两晚同一房型用积分，参考合计 40,000 分。优先确认双床。Whitaker 车库停车费另计。':h.info}</p>
 <div class="rowlinks">${navTo(h.addr)}${href(h.site,'酒店官网')}${h.code?href(woh(h.code,h.from,h.to),'查积分房'):href("chase","Chase Travel")}
 ${j===1?(state.rate?href(h.site+'/hotel-info','停车说明')+href(hotels[1].site,'备选 IHG'):href('ihgp','停车费')+href(woh('chsxm',1,3),'备选凯悦')):''}
 ${j===2?href('garage','Whitaker 车库')+href(woh(h.code,4,5),'单查第二晚'):''}</div></div>`
}
function woh(code){return "https://www.hyatt.com/shop/rooms/"+code}
function chargerBlock(ids){
 return ids.map(v=>{const [n,addr,code,q,w]=plugs[v];return `<div class="chargeline"><b>${n}</b><small>${q} 桩 · 最高 ${w} kW</small><p>${addr}</p><div class="rowlinks">${navTo(addr)}${href("https://www.tesla.com/findus/location/supercharger/"+code,"Tesla 站点")}</div></div>`}).join('')
}
function daily(i){
 const d=days()[i];return `<div class="wrap inside"><div class="dayControls"><a class="quiet" href="#home">${icon('grid',16)}全部行程</a><div>${lengthSwitch()}${action("map","路线地图","map")}</div></div>
 ${dsTabs(i)}
 <div class="dayIntro"><div class="dayCover">${art(d.img)}${star(keyDay(i),d.cn)}</div>
 <div><div class="kicker">${dayName(i)}　/　${dateISO(i).replaceAll('-','.')}　${week(i)}</div><h1>${d.head}</h1>
 <p class="routeLine">${d.route}</p><div class="specs"><span>${icon(i===4?'leaf':'car')}约 ${d.miles} mi</span><span>${icon("clock")}${d.span}</span>
 ${href(forecast(d),"天气","sun")}</div>
 <div class="dayActions">${href(dailyLink(i),i===4?'步行路线':'主要路段导航','map','btn solid')}${action("lite:"+i,isEZ(i)?"轻松版已开":"切换轻松版","leaf","btn outline"+(isEZ(i)?" ison":''),`aria-pressed="${isEZ(i)}"`)}</div></div></div>
 <div class="layout"><section class="schedule"><div class="heading"><h2>当天安排</h2><span>${isEZ(i)?'已略去可选停靠':'美东时间 · 均可调整'}</span></div>
 <div class="tipbox">${icon("leaf",21)}<p>${d.short}</p></div>
 <ol class="timeline">${timeline(i)}</ol>
 <aside class="journal"><h3>${icon("book",20)}一路聊聊</h3><p>${d.story}</p></aside>
 </section><aside class="side">
 <div class="panel"><h3>${icon('park')}少走一点路</h3><p>${d.park}</p>${refs(d)}</div>
 ${hotelContent(d.stay,true)}
 <div class="panel"><h3>${icon('bolt')}沿线超充</h3><p>备选站按行程方向列出。优先使用特斯拉车机选站和电池预热，无须每站都停。</p>${chargerBlock(d.ev)}
 <div class="rowlinks">${href('super','查看充电地图')}</div></div>
 <div class="panel"><h3>${icon('map')}出发前看路况</h3><p>主要路段导航只含关键停靠，逐站导航请点时间表内的地址。天气或交通变化时，按实时情况取舍。</p><div class="rowlinks">${d.roads.map(k=>href(k,k.toUpperCase()+" 路况")).join("")}</div></div>
 </aside></div>
 <div class="bottomNav">${i?`<a href="#day-${i-1}" class="btn outline">前一天</a>`:'<a class="btn outline" href="#home">回到总览</a>'}
 ${i<state.n-1?`<a href="#day-${i+1}" class="btn solid">明天 · ${days()[i+1].cn}</a>`:'<a class="btn solid" href="#home">回到总览</a>'}</div></div>`
}
function foodCard(i,s,k,saveOnly=false){
 let r=food[k],active=choice(i,s)===k,fig=r.art>=0;return `<article class="mealCard" data-note="${esc([r.name,r.special,r.town,r.addr,r.tip,days()[i].cn].join(' ').toLowerCase())}">
 <div class="picture">${art(fig?r.art:days()[i].img,fig)}<div class="daylabel">${dateStr(i)} · ${s.label}</div>${star("f:"+k,r.name)}</div>
 <div class="mealbody"><div class="rowtop"><span>${r.town}</span><small class="${active?'picked':''}">${active?"已选入行程":"备选"}</small></div>
 <h3>${r.name}</h3><strong>${r.special}</strong><p>${r.tip}</p>${payNote(r)}
 <div class="street">${r.addr}</div>${menuLinks(r,i===4||i===3&&s.label==='午餐'||i===2&&s.label==='午餐')}
 ${active?`<a class="btn light" href="#day-${i}">${icon('book',18)}查看当天安排</a>`:action("swap:"+i+":"+s.label+":"+k,"换到这顿"+s.label,"swap","btn outline")}</div></article>`
}
function foodItems(){
 let arr=activeMeals().filter(({s,i})=>filter==='all'||+filter===i)
 .flatMap(({i,s})=>[choice(i,s),...s.choices.filter(k=>k!==choice(i,s))].map(k=>({i,s,k})))
 .filter(({i,k,s})=>listView==="all"||listView==="main"&&choice(i,s)===k||listView==="deal"&&food[k].benefit||listView==="own"&&!food[k].benefit);
 return arr.map(({i,s,k})=>foodCard(i,s,k)).join('')
}
function searchFood(){
 const q=textQuery.toLowerCase().trim();let matches=0;
 root.querySelectorAll(".mealCard").forEach(el=>{el.hidden=!el.dataset.note.includes(q);if(!el.hidden)matches++});
 $('#noneFound').hidden=!!matches;
}
function foodPage(){
 return `<section class="wrap inside">${pageTitle('沿途美食','SOUTHERN TABLE','先挑想吃的，换店后会同步到当天的路书。标注的是用餐计划，订位要另行确认。',lengthSwitch())}
 <div class="filters"><div class="chips">${["all",...days().map((d,i)=>i).filter(i=>i!==8)].map(i=>action('filter:'+i,i==='all'?'全部日期':dateStr(i),"",String(filter)===String(i)?"active":"",`aria-pressed="${String(filter)===String(i)}"`)).join('')}</div>
 <div class="filterBottom"><div class="find">${icon('search',19)}<input aria-label="搜索餐馆、地名或菜品" placeholder="搜索城市、菜名或餐厅" type="search" id="query" value="${esc(textQuery)}"></div>
 <div class="chips type">${[["all","全部"],["main","行程内"],["own","随心吃"],["deal","有刷卡提示"]].map(([key,s])=>action('filterType:'+key,s,"",listView===key?"active":"",`aria-pressed="${listView===key}"`)).join('')}</div></div></div>
 <div class="mealgrid">${foodItems()}</div><div class="empty" hidden id="noneFound">${icon('food',29)}<h3>没有符合条件的餐馆</h3>${action("resetFilter","清除筛选","","btn outline")}</div>
 <div class="noteBottom">同一家店可用于不同日期。餐厅和菜品插图为示意，价格与营业时间以当天为准。餐饮额度需先核实，选入行程不会自动订位。</div></section>`
}
function stay(){
 const held=hotels.slice(0,state.n===8?5:6);
 return `<div class="wrap inside">${pageTitle('住宿与补给','REST & RECHARGE','房型按实际入住人数选择。查尔斯顿和萨凡纳各住两晚，充电站仅供参考。',lengthSwitch())}
 <div class="layout stay"><section><div class="heading"><h2>${held.length} 家酒店 · ${state.n-1} 晚</h2><span>按入住顺序</span></div>
 ${held.map((h,i)=>`<article class="hstay"><div class="hphoto">${art(h.img)}<span>${h.city}</span></div><div><div class="hdates">${h.night}　${dateStr(h.from)}　·　${h.to-h.from} 晚</div>${hotelContent(i)}</div></article>`).join('')}
 <div class="noteBottom">积分和房型按早前查询估算，尚未预订。切换查尔斯顿的住宿方案，会同步更新日程、导航和导出文件。</div>
 </section><aside class="side">
 <div class="panel calc"><h3>${icon('cal')}凯悦积分试算</h3><b class="digits">${cost().toLocaleString('en-US')} <span>分</span></b>
 <p>${state.award?'+ 1 张 1–4 类券':'不使用免房券'}${state.rate?' · 全程凯悦':' · 另付查尔斯顿两晚'}</p>
 ${[["award","萨凡纳第二晚用免房券"],["rate","查尔斯顿改用凯悦积分"]].map(([op,name])=>action("calc:"+op,"<span>"+name+"</span><i></i>","","switch "+(state[op]?"on":""),`role="switch" aria-checked="${state[op]}"`)).join('')}
 <small>只更新路书，不会改订或转点。先核对券和库存，留意取消截止时间。</small></div>
 <div class="panel"><h3>${icon('bolt')}沿途超充备选</h3><p>点开日期看地址。桩数与峰值功率仅作参考，实际可用情况以车机为准。</p>
 ${days().map((d,i)=>d.ev.length?`<details><summary>${dateStr(i)} · ${d.cn}</summary>${chargerBlock(d.ev)}</details>`:'').join("")}
 <div class="rowlinks">${links([['特斯拉地图','super'],['冬季驾驶','winter']])}</div></div>
 </aside></div>
 <div class="heading"><h2>刷卡前核对</h2><span>不计入确定节省</span></div><div class="perkgrid">
 <article class="panel"><h3>查尔斯顿两晚</h3><p>若个人 Sapphire Reserve 的 2026 年指定酒店额度仍有 $250，在 Chase Travel 查 IHG，选同一订单连续两晚、Pay Now。假设两晚含税 $260 且合格，返后约 $10，另加 $10 停车。实际报价和余额待核。</p><div class="rowlinks">${links([["Chase Travel","chase"],["卡片条款","csr"]])}</div></article>
 <article class="panel"><h3>十二月的餐桌</h3><p>先给 Bonvoy 添加指定优惠。活动期内在名单里的店直接刷登记的实体卡，单笔 $65 返 $25，最多两次，手机钱包不适用。另查 Reserve 下半年 $150 指定餐饮，刷卡前再核对当日名单。</p><div class="rowlinks">${links([["指定名单","promo"],["添加优惠","amex"],["Chase 餐饮","dining"]])}</div></article>
 <article class="panel"><h3>新季度</h3><p>若已登记且权益不变，常规 Resy 新额度为个人白金和 Schwab 白金每张每季度 $100，金卡上半年 $50。到店确认资格并直接结账。12 月常规额度先按已用或待返处理。</p><div class="rowlinks">${links([["Resy 规则","resy"],["Chase 条件","diningRules"]])}</div></article></div>
 </div>`}
function todo(){
 let t=listCheck(),all=t.reduce((s,[a,v])=>s+v.length,0),done=t.reduce((sum,[a,v],j)=>sum+v.filter((l,m)=>state.tasks.includes(j+"-"+m)).length,0);
 return `<div class="wrap inside">${pageTitle("行前清单","BEFORE YOU GO","逐条勾选，进度保存在此浏览器。出发前可导出一份随身版。",lengthSwitch())}
 <div class="layout"><section><div class="progressTop"><div><h2>准备进度</h2><span>${done} / ${all}</span></div><progress value="${done}" max="${all}"></progress></div>
 ${t.map(([a,v],j)=>`<div class="checklist"><h3>${a}</h3>${v.map((txt,m)=>`<label><input type="checkbox" data-task="${j}-${m}" ${state.tasks.includes(j+"-"+m)?"checked":""}><span>${txt}</span></label>`).join("")}</div>`).join('')}
 ${action('clearTasks','重置勾选','','btn outline')}</section>
 <aside class="side"><div class="panel"><h3>${icon('sun')}沿途天气</h3><p>出发前确认去程，第5天 再看北返。沿海挡风，北卡和弗州早晚备厚衣，遇冻雨不赶路。</p><div class="weathers">${days().map((d,i)=>href(forecast(d),dateStr(i)+"　"+(i===7&&state.n===8?'弗州出发':d.cn),"sun")).join('')}</div></div>
 <div class="panel"><h3>${icon("ticket")}全家门票估算</h3><p>票价组合仅作示例，按实际人数和票种重算。持有效大学生证，长者优惠取决于年龄。</p>
 ${[["里士满内战博物馆","$44–46","rtix"],["查尔斯顿老宅","$39","museum"],["博福特马车","$87","ride"],["萨凡纳海事馆","$43.50–46.50","ships"],...(state.n===9?[["杜邦庄园","$74–76","wtix"]]:[])].map(([n,a,u])=>`<div class="priceLine">${href(u,n)}<b>${a}</b></div>`).join("")}
 <p>全选票面合计约 <b>${state.n===8?'$213.50–218.50':'$287.50–294.50'}</b>，未加预订费、停车费或替代景点。</p></div>
 <div class="panel"><h3>${icon("card")}零碎额度顺路用</h3><p>先看 Uber Cash、Lyft、DoorDash 钱包。走累了就短途打车，冬季晚到可以外卖。仅在钱包显示可用时计入，同一趟车不要重复算不同卡的优惠。</p></div></aside>
 </div></div>`
}


function mapView(){
 const pts=[[324,31,'新泽西',state.n-1,0],[202,196,'里士满',0,0],[183,294,'威尔逊',1,0],[107,452,'查尔斯顿',2,0],[88,471,'博福特',3,0],[55,489,'萨凡纳',4,0],[142,279,'达勒姆 / 杜克',5,1],[200,154,'弗雷德里克斯堡',6,1],...(state.n===9?[[279,77,'威尔明顿',7,1]]:[[242,89,'马里兰州',7,1]])];
 return `<div class="mapgrid"><div class="mapart"><svg viewBox="0 0 394 532" role="img" aria-label="新泽西至萨凡纳往返路线示意">
 <rect width="394" height="532" fill="#cee6e1"/>
 <path fill="#f8f2df" stroke="#b7caba" stroke-width="1.5" d="M-4 0H352L338 27 344 43 338 53 334 75 313 103 302 92 293 87 284 80 281 84 304 110 300 139 284 160 280 191 266 204 274 166 266 129 253 132 249 112 254 92 243 105 240 124 250 142 246 165 235 159 246 174 252 177 243 180 258 194 263 212 278 215 282 235 260 248 271 251 280 247 263 270 239 270 256 276 254 287 236 308 221 309 196 340 193 353 174 362 158 379 150 405 134 415 131 430 118 442 106 453 95 465 91 482 68 485 62 502 60 534H-4Z"/>
 <g fill="none" stroke="#d6cfaf" stroke-width="1.2" stroke-dasharray="4 3"><path d="M300 0L313 28 296 60 279 77 241 75H0M198 76l5 24 45 56m11 77H0m211 117-45-22H105v-12H31l-35 23M57 490l-4-25L0 414"/></g>
 <g fill="#948b6e" font-size="10.5" font-weight="bold" letter-spacing="2.2"><text x="82" y="66">PENNSYLVANIA</text><text x="50" y="208">VIRGINIA</text><text x="38" y="253">NORTH CAROLINA</text><text x="18" y="386">SOUTH CAROLINA</text><text x="13" y="512">GEORGIA</text></g>
 <text x="311" y="311" fill="#669790" font-size="18" font-style="italic" font-family="Georgia" transform="rotate(-60 311 311)" letter-spacing="4">Atlantic Ocean</text>
 <g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5"><path stroke="#106659" d="M324 31L307 57 279 77 242 89 232 108 216 128 200 154 202 196 199 219 202 246 191 270 183 294 160 316 152 339 141 351 110 389 92 409 107 452 88 471 55 489"/>
 <path stroke="#c75b30" stroke-dasharray="5 5" d="M55 489Q51 461 78 433L88 410 107 385 137 349 149 334 159 312 153 295 142 279 168 252 196 219 196 190 193 153 210 123 226 105 241 84 274 71 300 54 324 31"/></g>
 ${pts.map(([x,y,n,i,ret],idx)=>{let l=!!ret||idx===0||idx===5&&false;let dy=idx===0?-9:idx===3?-7:idx===5?9:0;return `<a href="#day-${i}" class="mappt"><circle cx="${x}" cy="${y}" r="6.6" stroke="#fffdf6" stroke-width="2.5" fill="${ret?'#bd552d':'#105746'}"/><text x="${x+(l?-12:12)}" y="${y+5+dy}" text-anchor="${l?'end':'start'}" stroke="${[3,4,5].includes(idx)?'#cee6e1':'#f8f2df'}" stroke-width="4" paint-order="stroke" fill="#113b34" font-weight="700" font-size="14">${n}</text></a>`}).join("")}
 <g transform="translate(33,39)" fill="#194f45"><path d="M0-13 7 9 0 5-7 9Z"/><text x="0" y="-16" text-anchor="middle" font-size="11" font-weight="bold">N</text></g>
 <path d="M304 378h10l4 5h-24l4-5h3v-28l-16 24h16m3-25v25h16" fill="#fff7e0" stroke="#5d938a" stroke-width="1.3"/><path d="M275 392q6 4 12 0t12 0 12 0m-4 7q6 4 12 0t12 0" fill="none" stroke="#6bada5" stroke-width="1.3"/>
 </svg></div><div class="stopsmap"><p>${state.n} 天 ${state.n-1} 晚 · 约 ${(Math.round(dist()/10)*10).toLocaleString('en-US')} 英里</p><div class="legend"><b></b>南下<i></i>北返</div>
 ${days().map((d,i)=>`<a href="#day-${i}"><span>${dateStr(i)}</span> <strong>${d.cn}</strong><small>${d.miles} mi</small></a>`).join("")}<small>路线为示意，距离含市内活动估算。选一天可查看主要路段导航。</small></div></div>`
}
function saved(){
 let ds=days().map((d,i)=>state.stars.includes(keyDay(i))?dayCard(d,i):'').join("");
 let added=new Set(),fs=activeMeals().flatMap(({i,s})=>s.choices.map(k=>{if(added.has(k)||!state.stars.includes("f:"+k))return "";added.add(k);return foodCard(i,s,k,true)})).join("");
 let count=added.size+days().filter((d,i)=>state.stars.includes(keyDay(i))).length;
 return `<section class="wrap inside">${pageTitle("行程收藏","BOOKMARKS","收好感兴趣的日期和餐馆，方便途中再看。",lengthSwitch())}
 ${ds?`<div class="heading"><h2>想去的地方</h2></div><div class="grid">${ds}</div>`:""}
 ${fs?`<div class="heading"><h2>想吃的餐馆</h2></div><div class="mealgrid">${fs}</div>`:""}
 ${!ds&&!fs?`<div class="empty">${icon('bookmark',30)}<h2>还没有收藏</h2><p>点击日期卡片或餐厅右上角的书签，存到这里。</p><a href="#food" class="btn solid">逛逛沿途美食</a></div>`:''}
 ${state.stars.length>count?'<p>另一个行程版本还有收藏，切换天数后可见。</p>':''}</section>`
}
function popup(title,html,kind=''){
 let m=$('#modal');m.className=kind;m.setAttribute('aria-label',title);
 m.innerHTML=`<div class="modalbar"><h2>${title}</h2>${action("close","","close","close",'aria-label="关闭"')}</div><div class="modalcontent">${html}</div>`;
 if(!m.open)m.showModal();m.scrollTop=0;
}
function exportMenu(){popup('导出路书',`<p>下载和打印件含中文原文及你选的日期和路线，仅供自用。</p><div class="depart">${departureField()}</div><p>${state.n} 天 ${state.n-1} 晚，按你现在选的餐厅和游览节奏生成。</p>
 ${[["offline","book","离线网页版","保存完整路书与插画。导航、天气和预订仍需要联网。"],["ics","cal","日历文件","按天导出时间表，可导入苹果或 Google 日历。"],["print","print","打印或存为 PDF","每天一页，带时间、餐厅地址、酒店和超充备选。"]].map(([a,g,l,sub])=>`<button class="exportOpt" data-act="${a}">${icon(g,25)}<span><b>${l}</b><small>${sub}</small></span></button>`).join("")}`)}
function dl(name,data,mime){
 let u=URL.createObjectURL(new Blob([data],{type:mime}));let a=document.createElement('a');a.download=name;a.href=u;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)
}
// Export only this guide. Do not serialize the host navigation, search fields or history.
async function offline(unified=false){
 try{
  const sheet=document.getElementById('trip-css');
  let stylesheet;
  const encodeText=(mime,text)=>{
   const bytes=new TextEncoder().encode(text);
   let raw='';
   for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return 'data:'+mime+';charset=utf-8;base64,'+btoa(raw);
  };
  if(sheet.href.startsWith('data:'))stylesheet=sheet.href;
  else{
   let css=Array.from(sheet.sheet.cssRules,r=>r.cssText).join('\n');
   for(const key of ['town','food','hero']){
    const img=new Image();
    img.src='/southbound/'+key+'.webp';
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    canvas.getContext('2d').drawImage(img,0,0);
    const packed=canvas.toDataURL('image/webp',.92);
    const path='/southbound/'+key+'.webp';
    css=css.replaceAll(img.src,packed).replaceAll(path,packed);
    if(!css.includes(packed))throw new Error('Image not embedded');
    canvas.width=canvas.height=0;
   }
   stylesheet=encodeText('text/css',css);
  }
  const selection=Object.fromEntries([...Object.keys(defaults()),'depart','wLeft','wRight','coastLate','coastPalace'].filter(k=>Object.hasOwn(state,k)).map(k=>[k,state[k]]));
  selection.exportID=Date.now();selection.openWeave=unified;
  const app=encodeText('text/javascript','('+startSouthbound.toString()+')('+JSON.stringify(selection)+');');
  const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
   <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
   <meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow,noarchive">
   <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src data:; script-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
   <title>南行手记 · 离线随身版</title><link rel="stylesheet" id="trip-css" href="${stylesheet}">
   <script defer src="${app}"></script></head><body class="tl-southbound"><div id="roadbook">
   <a class="skip" href="#content">跳到行程</a><header id="header"></header><main id="content" tabindex="-1"></main>
   <footer id="footer"></footer><dialog id="modal" aria-label="路书工具"></dialog>
   <div id="status" role="status" aria-live="polite"></div><div id="paper"></div></div></body></html>`;
  dl(unified?'南行手记_九案合看.html':'南行手记_'+state.n+'日离线版.html',html,'text/html;charset=utf-8');
  toast('离线网页已生成');
 }catch{toast('未能打包插画，请重新加载后再试，或选择打印。')}
}
const icsEscape=s=>s.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/[,;]/g,x=>'\\'+x);
function calText(){
 let out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Southbound//Road Book//ZH','CALSCALE:GREGORIAN','X-WR-CALNAME:南行手记'];
 let stamp=t=>t.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 days().forEach((d,i)=>{
 let list=stopsFor(i);
 let startT=localTime(i,list[0].time);
 let endT=localTime(i,list.at(-1).time);endT.setTime(endT.getTime()+3600000);
 let body=list.map(s=>s.time+'   '+(s.choices?selected(i,s).name+" · "+selected(i,s).addr:s.name+(s.addr?' · '+s.addr:''))).join("\n")+"\n\n"+d.short+(d.stay>=0?"\n住宿 · "+activeHotel(d.stay).name+" · "+activeHotel(d.stay).addr:"")+"\n"+dailyLink(i);
 out.push('BEGIN:VEVENT','UID:southbound-'+state.depart+'-'+keyDay(i)+'@roadbook.invalid','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(startT),'DTEND:'+stamp(endT),'TRANSP:TRANSPARENT','SUMMARY:'+icsEscape(dayName(i)+' · '+d.cn+' · '+d.head),'LOCATION:'+icsEscape(d.route),'DESCRIPTION:'+icsEscape(body),'END:VEVENT');
 });
 out.push('END:VCALENDAR');
 return out.map(l=>{let e=new TextEncoder(),cnt=0,res="";for(let c of l){let size=e.encode(c).length;if(cnt+size>74){res+="\r\n ";cnt=1}res+=c;cnt+=size}return res}).join('\r\n')+'\r\n';
}
function preparePrint(){
 if(activeHash().split('-')[0]==='compare'){weavePrint();return;}
 $("#paper").innerHTML=days().map((d,i)=>`<article><header><b>南行手记 · ${dayName(i)}　/　${dateISO(i)}　${week(i)}</b><span>${d.route}</span></header><h1>${d.head}</h1><p>${d.span}　约 ${d.miles} 英里　|　${d.short}</p>
 ${stopsFor(i).map(s=>{let r=s.choices?selected(i,s):null;return `<section><time>${s.time}</time><div><b>${r?r.name:s.name}</b>　${r?r.special:s.note}<small>${r?r.addr+(r.benefit?' · '+r.benefit:''):(s.addr||'')}</small></div></section>`}).join("")}
 <p><b>停车</b>　${d.park}</p>
 ${d.stay<0?'':`<p><b>住宿</b>　${activeHotel(d.stay).name}<br>${activeHotel(d.stay).addr}</p>`}
 ${d.ev.length?`<p><b>超充备选</b>　${d.ev.map(n=>plugs[n][1]).join("　/　")}</p>`:""}
 <footer>美东时间　·　以当天路况及实际预约为准　　${i+1} / ${state.n}</footer></article>`).join("")
}
let pos={};let previous="";
function draw(keep=false,focusID=''){
 const h=activeHash(),[mode,suffix]=h.split('-');let i=Number(suffix);
 const page=mode==='day'&&Number.isInteger(i)&&i>=0&&i<state.n?"day":(["home","food","stay","todo","saved","compare"].includes(mode)?mode:"home");
 if(page==="day"){state.last=i;save()}
 const content=$('#content'),scroll=window.scrollY;
 const oldTabs=$('.datebar')?.scrollLeft,chipScroll=$('.chips')?.scrollLeft;
 setNav(page);document.title=(page==='day'?days()[i].cn:({home:'一路向南',compare:'九案合看',stay:'住宿补给',food:'沿途美食',todo:'行前清单',saved:'收藏'})[page])+" · 南行手记"+(prefs.exportID?" · 离线随身版":" · 廖天 | Tian Liao");
 document.dispatchEvent(new CustomEvent('tl:road-title',{detail:document.title}));
 content.innerHTML=page==="day"?daily(i):({home,food:foodPage,stay,todo,saved,compare:weavePage})[page]();
 if(!['home','saved'].includes(page))content.insertAdjacentHTML('afterbegin','<p class="source-language">长篇旅行笔记保留中文原文。</p>');
 if(page==="day"){let bar=$('.datebar'),a=$('.datebar .sel');bar.scrollLeft=keep&&previous===h&&oldTabs!==undefined?oldTabs:a.offsetLeft-(bar.clientWidth-a.offsetWidth)/2;}
 if(page==="food"){
  searchFood(); if(chipScroll)$('.chips').scrollLeft=chipScroll;
  $('#query').addEventListener('input',e=>{textQuery=e.target.value;searchFood()})
 }
 if(!keep){content.focus({preventScroll:true});window.scrollTo(0,['home','food','saved'].includes(h)?(pos[h]||0):0)}
 else window.scrollTo(0,scroll);
 if(focusID){let item=root.querySelector('button[data-act="'+focusID+'"]');if(item)item.focus({preventScroll:true})}
 previous=h;
}
function dispatch(act,target){
 let [a,b,c,k]=act.split(":");
 if(a.startsWith("w")||a==="left"||a==="right"){weaveAct(a,b,c,act);return}
 switch(a){
 case 'close':$('#modal').close();return;
 case 'star':{
  let id=act.slice(5),on=!state.stars.includes(id);
  state.stars=on?[...state.stars,id]:state.stars.filter(v=>v!==id);storeState();
  if(activeHash()==="saved")draw(true);else{root.querySelectorAll('[data-act="'+act+'"]').forEach(s=>{s.classList.toggle('chosen',on);s.setAttribute("aria-pressed",on);let title=on?"取消收藏":"收藏";s.title=title;s.setAttribute('aria-label',title+s.getAttribute('aria-label').replace(/^(取消)?收藏/,''))});setNav(activeHash().split('-')[0])}
  toast(on?'已加入收藏':'已从收藏移除');return}
 case 'view':state.view=b;break;
 case 'length':{if(state.n===+b)return;state.n=+b;state.last=Math.min(state.last,state.n-1);
  pos={};storeState();
  if(activeHash()==='day-8'&&+b===8){location.hash="day-7";return}
  toast(state.n===9?'已加入杜邦庄园，第9天回家':'已切换为 第8天直接回家');break}
 case 'lite':{let key=keyDay(+b);state.easy=state.easy.includes(key)?state.easy.filter(x=>x!==key):state.easy.concat(key);toast(isEZ(+b)?'已省略可选停靠':'已恢复完整行程');break}
 case 'filter':filter=b;break;
 case 'filterType':listView=b;break;
 case 'resetFilter':filter="all";listView="all";textQuery="";break;
 case 'swap':{
  const s=days()[+b].stops.find(e=>e.label===c);if(!s?.choices.includes(k))return;
  state.menu[choiceID(+b,s)]=k;toast('已换到 '+dateStr(+b)+' '+c+'，尚未订位');break}
 case 'calc':state[b]=!state[b];if(b==='rate')toast('已更新住宿和导航 · '+(state.rate?'Hyatt House':'Holiday Inn Express'));break;
 case 'map':popup('全程路线',mapView(),'mapmodal');return;
 case 'about':popup('使用说明与来源',`<p>路书按冬季自驾的示例编排。图为原创旅行插画，地图用于理解顺序。里程与时间是含当地活动的估算，遇到积雪或封路请另作安排。</p><p>网页从未代订，选择餐馆、收藏和勾选仅保存在本浏览器。网页不会读取消费记录或实时余额。需要跨设备保留选择，可导出离线版。</p>
 <h3>核对与更新</h3><p>整理于 2026 年 12 月 14 日。各站时间、菜单、活动、返款和房型可能变化。打开每天的官网链接检查日期及规则。</p><div class="rowlinks">${links([['美国天气局','https://www.weather.gov/'],["特斯拉站点","super"],["Resy","resy"],["Chase","csr"],["凯悦","https://www.hyatt.com/"]])}</div><h3>导航与估算</h3><p>路程按新泽西往返估算，未预填具体起点或家庭住址。请在地图中确认实际出发地和返程终点。</p>
 <h3>本机记录</h3><p>行程天数、餐馆选择、收藏和清单只保存在这台设备上。清除后将恢复初始选择。</p>
 ${action('forget','清除本机记录','','btn outline')}`);return;
 case 'forget':popup('清除本机记录',`<p>要清除这份路书里的全部选择、收藏和行前勾选吗？</p><div class="dayActions">${action('close','取消','','btn outline')}${action('forgetYes','确定清除','','btn solid')}</div>`);return;
 case 'forgetYes':{
  $('#modal').close();state={...defaults(),depart:""};filter='all';textQuery='';stateFilter='all';listView='all';
  try{localStorage.removeItem(basekey)}catch{canSave=false}
  if(activeHash()!=='home')location.hash='home';else draw();
  toast(canSave?'本机记录已清除':'已重置当前页面，浏览器未允许清除存储');return;
 }
 case 'export':exportMenu();return;
 case 'offline':$('#modal').close();offline();return;
 case 'ics':if(needDate())return;$('#modal').close();dl('南行手记_'+state.n+'天.ics',calText(),'text/calendar;charset=utf-8');return;
 case 'print':$('#modal').close();preparePrint();window.print();return;
 case 'clearTasks':popup("重置行前清单",`<p>将清空已勾选的行前事项。餐馆选择和收藏会保留。</p><div class="dayActions">${action("close","取消","","btn outline")}${action("confirmClear","确定重置","","btn solid")}</div>`);return;
 case 'confirmClear':state.tasks=[];$('#modal').close();break;
 default:return;
 }
 storeState();draw(true,act);
}
root.addEventListener('click',e=>{
 let button=e.target.closest('[data-act]');if(button){dispatch(button.dataset.act,button);return}
 let local=e.target.closest('a[href^="#"]');
 if(local&&local.getAttribute("href")!=="#content"){
  if($('#modal').open)$('#modal').close();
  if(location.hash===local.getAttribute('href')){e.preventDefault();window.scrollTo(0,0)}
  else {pos[activeHash()]=window.scrollY;const h=local.getAttribute("href").slice(1);if(local.closest('#header,#footer'))pos[h]=0}
 }
 if(e.target.id==="modal"){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}
});
root.addEventListener("change",e=>{
 if(e.target.matches('[data-depart]')){
   const v=e.target.value;state.depart=validDate(v)&&e.target.validity.valid?v:"";
   root.querySelectorAll('[data-depart]').forEach(e=>e.value=state.depart);storeState();
   if(!$('#modal').open)draw(true);return
 }
 if(!e.target.matches('[data-task]'))return;
 let k=e.target.dataset.task;state.tasks=e.target.checked?[...state.tasks,k]:state.tasks.filter(x=>x!==k);storeState();draw(true);
 root.querySelector('[data-task="'+k+'"]').focus({preventScroll:true})
});
window.addEventListener("hashchange",()=>{if($('#modal').open)$('#modal').close();draw()});
window.addEventListener("beforeprint",preparePrint);window.addEventListener("afterprint",()=>{$("#paper").innerHTML=""});
if(prefs.openWeave&&!location.hash){try{history.replaceState(null,'','#compare')}catch{location.hash='compare'}}
try{history.scrollRestoration='manual'}catch{}
draw();

}
startSouthbound({});
