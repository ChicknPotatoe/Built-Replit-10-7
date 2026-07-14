-- ============================================================
-- Built In By For — Master Data Migration
-- Creates builders_master, ethan_builders, building_locations
-- Updates existing builders table from CSV as source of truth
-- ============================================================

-- ─── 1. DDL: New Tables ────────────────────────────────────

CREATE TABLE IF NOT EXISTS builders_master (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  street_address TEXT,
  city          TEXT NOT NULL,
  state         TEXT NOT NULL,
  zip           TEXT,
  region        TEXT NOT NULL DEFAULT 'Unknown',
  instagram     TEXT,
  facebook      TEXT,
  pinterest     TEXT,
  tiktok        TEXT,
  business_type TEXT NOT NULL DEFAULT 'Solo Builder',
  maturity      TEXT NOT NULL DEFAULT 'Professional',
  source_status TEXT NOT NULL DEFAULT 'Existing',
  notes         TEXT,
  geocodable    BOOLEAN GENERATED ALWAYS AS (
    street_address IS NOT NULL AND street_address <> '' AND
    city           IS NOT NULL AND city           <> '' AND
    state          IS NOT NULL AND state          <> '' AND
    zip            IS NOT NULL AND zip            <> ''
  ) STORED,
  UNIQUE (name, city, state)
);

CREATE TABLE IF NOT EXISTS ethan_builders (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  street_address TEXT,
  city          TEXT,
  state         TEXT,
  zip           TEXT,
  region        TEXT NOT NULL DEFAULT 'Unknown',
  instagram     TEXT,
  facebook      TEXT,
  pinterest     TEXT,
  tiktok        TEXT,
  business_type TEXT NOT NULL DEFAULT 'Solo Builder',
  maturity      TEXT NOT NULL DEFAULT 'Professional',
  source_status TEXT NOT NULL DEFAULT 'Confirmed',
  notes         TEXT,
  UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS building_locations (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  street_address TEXT,
  city          TEXT,
  state         TEXT,
  zip           TEXT,
  region        TEXT NOT NULL DEFAULT 'Unknown',
  website       TEXT,
  instagram     TEXT,
  facebook      TEXT,
  pinterest     TEXT,
  tiktok        TEXT,
  location_type TEXT NOT NULL,
  programs      TEXT,
  business_type TEXT NOT NULL DEFAULT 'School/Training',
  notes         TEXT,
  maturity      TEXT NOT NULL DEFAULT 'Professional',
  geocodable    BOOLEAN GENERATED ALWAYS AS (
    street_address IS NOT NULL AND street_address <> '' AND
    city           IS NOT NULL AND city           <> '' AND
    state          IS NOT NULL AND state          <> '' AND
    zip            IS NOT NULL AND zip            <> ''
  ) STORED,
  UNIQUE (name, city, state)
);

-- ─── 2. Add missing columns to platform builders table ─────

ALTER TABLE builders ADD COLUMN IF NOT EXISTS business_type  VARCHAR(100);
ALTER TABLE builders ADD COLUMN IF NOT EXISTS source_status  VARCHAR(50);
ALTER TABLE builders ADD COLUMN IF NOT EXISTS tiktok_url     VARCHAR(500);

-- ─── 3. Populate builders_master ──────────────────────────

INSERT INTO builders_master (name, street_address, city, state, zip, region, instagram, facebook, pinterest, tiktok, business_type, maturity, source_status, notes) VALUES
('Mark Jupiter','191 Plymouth St','Brooklyn','NY','11201','Northeast','https://www.instagram.com/markjupiterdumbo/','https://www.facebook.com/MARKJUPITERDUMBO',NULL,NULL,'Custom Furniture Business','Expert','Verified',$$DUMBO showroom + workshop. Also confirmed podcast guest of THE BUILD with ETHAN (Ep. 010) — cross-reference ethan_builders table, do not duplicate.$$),
('Vermont Woods Studios','538 Huckle Hill Rd','Vernon','VT','05354','Northeast','https://www.instagram.com/vermontwoodsstudios/','https://www.facebook.com/VermontWoodsStudios',NULL,NULL,'Retailer/Gallery','Professional','Verified',$$12 employees per BBB. Stonehurst showroom on 109 acres. Retails/represents many independent VT makers rather than being a single workshop.$$),
('Hardwood Artisans','21405 Business Ct','Elkwood','VA','22718','Southeast','https://www.instagram.com/hardwoodartisans/','https://www.facebook.com/HardwoodArtisans/',NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Woodcraft Furniture Co.','1065 Reading Road Unit A','Mason','OH','45040','Midwest','https://instagram.com/woodcraftfurnitureonline','https://www.facebook.com/woodcraftmason/',NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Center of the World Woodshop','4102 Hanover Rd P.O. Box 105','New Troy','MI','49119','Midwest',NULL,'https://www.facebook.com/CenterOfTheWorldWood/',NULL,NULL,'Small Shop (2-9)','Expert','Existing',NULL),
('Iron Timbers','98 S Maple St','Osgood','IN','47037','Midwest','https://instagram.com/irontimbers','https://facebook.com/itimbers',NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Rob''s Kentucky Woodshop','732-C Lyndon Lane','Louisville','KY','40222','Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Square Nail Chicago','2535 W Armitage Ave','Chicago','IL','60647','Midwest','https://instagram.com/squarenailchicago',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Cannon Custom Woodworking',NULL,'Bethel','OH',NULL,'Midwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Kase Custom',NULL,'Mesa','AZ','85210','Southwest','https://www.instagram.com/kase_custom/','https://www.facebook.com/kasecustom/',NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('West Barnet Woodworks',NULL,'West Barnet','VT',NULL,'Northeast',NULL,'https://www.facebook.com/westbarnetwoodworks/',NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('BostonWood Furniture',NULL,'Boston','MA',NULL,'Northeast','https://www.instagram.com/bostonwoodfurniture/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Rockledge Farm Woodworks','58 Ascutney Basin Road','Weathersfield','VT','05062','Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Cold River Furniture',NULL,'New Hampshire','NH',NULL,'Northeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Owain Harris Furniture',NULL,'New Hampshire','NH',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Professional','Verified',$$Also teaches Advanced Furniture Studio at Center for Furniture Craftsmanship — cross-reference building_locations.$$),
('New Hampshire Accents',NULL,'Hampton','NH',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Cookeville Woodworking',NULL,'Corinth','VT',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Designable Makes',NULL,'Connecticut','CT',NULL,'Northeast','https://www.instagram.com/designablemakes/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Planeta Woodworking',NULL,'Durham','CT',NULL,'Northeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Cherry Brook Woodworks',NULL,'Connecticut','CT',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Salisbury Artisans',NULL,'Northwest Connecticut','CT',NULL,'Northeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('The Factory Workers',NULL,'Collingswood','NJ',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Wood Touch LLC','12 Maple Ave Building D','Pine Brook','NJ','07058','Northeast','https://www.instagram.com/woodtouchus/','https://www.facebook.com/Woodtouchus/',NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Made By Muermanns',NULL,'New Jersey','NJ',NULL,'Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Bicyclette Furniture',NULL,'Brunswick','ME','04011','Northeast','https://www.instagram.com/_bicyclette',NULL,'https://www.pinterest.com/bicyclettefurniture/',NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Kevin Rodel Furniture','14 Maine Street','Brunswick','ME','04011','Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Professional','Existing',NULL),
('Nick Benton Woodworks',NULL,'Doylestown','PA','18901','Northeast','https://www.instagram.com/wood_repurposed',NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Tiny Woodshop',NULL,'Brooklyn','NY','11201','Northeast','https://www.instagram.com/tiny_woodshop',NULL,NULL,NULL,'Solo Builder','Professional','Existing',NULL),
('North Standard',NULL,'Philadelphia','PA','19130','Northeast','https://www.instagram.com/northstandardphl',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Zack Deluca',NULL,'Philadelphia','PA','19130','Northeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Emmor Works','1 Coleman Ct Unit E','Vincentown','NJ','08088','Northeast','https://www.instagram.com/EmmorWorks/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Country Lane Furniture','10 Nathan Lane','Annville','PA','17003','Northeast','https://www.instagram.com/countrylanefurniture/','https://www.facebook.com/clfstore/','https://www.pinterest.com/clfstore/',NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Bayne Custom Woodworking',NULL,'Mt. Juliet','TN',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Verified',$$Also confirmed THE BUILD with ETHAN connection candidate — verify against ethan_builders table.$$),
('S&S Woodworking',NULL,'Nashville','TN',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Verified',NULL),
('Built by Stevie',NULL,'East Nashville','TN',NULL,'Southeast','https://www.instagram.com/builtbystevie',NULL,NULL,NULL,'Solo Builder','Professional','Verified',NULL),
('Cut Twice Woodworks',NULL,'Nashville','TN',NULL,'Southeast',NULL,NULL,NULL,'https://www.tiktok.com/@cuttwicewood','Small Shop (2-9)','Professional','New','Strong TikTok/short-form presence.'),
('Southern Maple Co.',NULL,'Nashville','TN',NULL,'Southeast','https://www.instagram.com/southernmapleco',NULL,NULL,NULL,'Solo Builder','Amateur','New','Owner Randy; furniture + cabinets.'),
('Railyard Studios',NULL,'Nashville','TN',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','New','Reclaimed railroad steel + hardwood; artisan/craftsman furniture.'),
('Tennessee Woodworks',NULL,'Nashville','TN',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','New','Farmhouse-style solid-oak tables; build-your-own custom shop; owner Eddie Zingleman is blind.'),
('Holz Wood Shop',NULL,'Miami','FL',NULL,'Southeast','https://www.instagram.com/holzwoodshop/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Sallie Plumley Studio',NULL,'Richmond','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Professional','Existing',NULL),
('Bully Woodworking',NULL,'Virginia','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Iron Oak',NULL,'Richmond','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Alicia Dietz Studios',NULL,'Richmond','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Expert','Existing',NULL),
('Daniel Rickey Furniture',NULL,'Richmond','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Professional','Existing',NULL),
('Quality Woodworking',NULL,'Richmond','VA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Charleston Furniture Maker',NULL,'Charleston','SC',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Landrum Tables',NULL,'Charleston','SC',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Custom Woodcrafter',NULL,'South Carolina','SC',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Jaworski Woodworks',NULL,'Charleston','SC',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('McLaughlin Woodworks',NULL,'Baltimore','MD',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Smith Custom Woodworks',NULL,'Baltimore','MD',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Anything Wood & Metal',NULL,'Baltimore','MD',NULL,'Southeast','https://www.instagram.com/anythingwoodandmetal/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Alabama Sawyer',NULL,'Birmingham','AL',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Robin Wade Furniture',NULL,'Alabama','AL',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Cowbridge Furniture',NULL,'Charlotte','NC','28203','Southeast',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Georgia Artisan',NULL,'Georgia','GA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Custom By Marius',NULL,'Atlanta','GA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Woodbee Woodworks',NULL,'Atlanta','GA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Skylar Morgan Furniture',NULL,'Atlanta','GA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Guice Wood Works','122 Halstead Rd','Ocean Springs','MS','39564','Southeast','https://www.instagram.com/guicewoodworks',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Reclaimed Reserve',NULL,'Danville','KY',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Chamfer Woodworking',NULL,'Unknown','XX',NULL,'Unknown',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','New-Resolved',$$Resolves the previously flagged 'Chamfer Creations' entry. Site: chamfer.us. Hobbyist-turned-seller, modest portfolio. Fill address/IG on next pass.$$),
('Archer Furniture',NULL,'Chicago','IL',NULL,'Midwest','https://www.instagram.com/archerfurnitureco/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('What WE Make',NULL,'Algonquin','IL',NULL,'Midwest','https://www.instagram.com/whatwemake',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('BARN XO','800 US Hwy 45','Mundelein','IL','60060','Midwest',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',$$Family business since 2013; 15,000 sq ft showroom.$$),
('Stine Woodworking',NULL,'Dow','IL',NULL,'Midwest',NULL,'https://www.facebook.com/davidstinefurniture/','https://www.pinterest.com/davidstinefurniture/',NULL,'Custom Furniture Business','Expert','Existing','Featured in Architectural Digest. 500-acre family land.'),
('Hunt & Noyer Furniture',NULL,'Michigan','MI',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Workshop Detroit',NULL,'Detroit','MI',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing','CONFIRMED as a furniture MAKER (reclaimed wood), not an educational center — do not confuse with a workshop school listing.'),
('Columbus Furniture Co.',NULL,'Columbus','OH',NULL,'Midwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Edgework Creative',NULL,'Columbus','OH',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Urban Timber',NULL,'Columbus','OH',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Table Bar',NULL,'Cincinnati','OH','45202','Midwest','https://www.instagram.com/tablebarco',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Four Fields Furniture',NULL,'West St Paul','MN',NULL,'Midwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Willie Willette Works',NULL,'Minneapolis','MN',NULL,'Midwest','https://www.instagram.com/williewilletteworks/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Wood From the Hood',NULL,'Minneapolis','MN',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Sustar Woodworks',NULL,'Milwaukee','WI',NULL,'Midwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('The Wood Cycle',NULL,'Oregon','WI',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Aronson Woodworks',NULL,'Iowa','IA',NULL,'Midwest',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('515 Customized Woodworks',NULL,'Pleasant Hill','IA',NULL,'Midwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Unruh Furniture',NULL,'Kansas City','MO',NULL,'Midwest','https://www.instagram.com/unruhfurniture/',NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Beyond Makers',NULL,'Indiana','IN',NULL,'Midwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('KDA Furniture','7702 Bluffton Rd','Fort Wayne','IN','46809','Midwest','https://www.instagram.com/kda_furniture/',NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing','44 years in business; 15+ employees; commercial furniture for educational/medical/corporate. FLAG: may exceed pure-custom target profile.'),
('Lambright Comfort Chairs','1150 S 700 W','Topeka','IN','46571','Midwest',NULL,'https://www.facebook.com/profile.php?id=1204763936242486',NULL,NULL,'Small Shop (2-9)','Professional','Existing','Amish-crafted RV furniture specialist.'),
('Camber Woodworking',NULL,'Unknown','XX',NULL,'Unknown',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','New-Resolved',$$Resolves the previously flagged 'Cember Woodworking' entry (likely misspelling). Active Danish/mid-century modern hardwood furniture maker. Region/address TBD.$$),
('Parkman Woodworks',NULL,'Los Angeles','CA',NULL,'West Coast','https://www.instagram.com/parkmanwoodworks/',NULL,NULL,NULL,'Custom Furniture Business','Expert','Verified','100-year-old LA workshop; urban-salvage slabs; in-house team.'),
('Offerman Woodshop',NULL,'Los Angeles','CA',NULL,'West Coast','https://www.instagram.com/offermanwoodshop',NULL,NULL,NULL,'Custom Furniture Business','Expert','Verified',$$490K IG followers. Collective of woodworkers led by Nick Offerman, based in East LA. Also runs Allied Woodshop teaching partnership — cross-reference building_locations.$$),
('Kiwi Wood Shop',NULL,'San Diego','CA',NULL,'West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Eric Christopher Art','5325 Gravenstein Hwy N','Sebastopol','CA','95472','West Coast','https://www.instagram.com/ericchristopherart/','https://www.facebook.com/ericchristopherart/','https://www.pinterest.com/lumberstoreca/',NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Neil Woodworking',NULL,'Boulder Creek','CA',NULL,'West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing','Combines traditional joinery with CNC precision; also digital lutherie.'),
('AE Wood Products','32765 Hilltop Blvd','Running Springs','CA','92382','West Coast','https://www.instagram.com/aewoodproducts/','https://www.facebook.com/AEWoodProducts/',NULL,NULL,'Small Shop (2-9)','Professional','Existing','On-site sawmill and kiln.'),
('Funky Furniture','5391 College Avenue','Oakland','CA','94618','West Coast','https://www.instagram.com/funkyfurnituresf/','https://www.facebook.com/funkyfurnituresf/',NULL,NULL,'Small Shop (2-9)','Professional','Existing','24+ years established; eco-friendly, flame-retardant-free furniture.'),
('Built for Keeps',NULL,'Seattle','WA',NULL,'West Coast',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing','FSC-certified materials; trade program for designers. Founded 2017-2018.'),
('Milbourn Woodworks',NULL,'Portland','OR',NULL,'West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('16th Workshop',NULL,'Seattle','WA',NULL,'West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Hammer and Hand','1020 SE Harrison Street','Portland','OR','97214','West Coast','https://www.instagram.com/hammerandhandbuilds','https://www.facebook.com/HammerAndHand',NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Hein''s Wood Werk','1110 Centennial Blvd','Bend','OR','97702','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Crafthammer Designs',NULL,'Seattle','WA','98104','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('The Seamstress & Carpenter',NULL,'Seattle','WA','98104','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Terra-Steel','63004 18th St Ste 101','Bend','OR','97701','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Castellano Furniture','220 N Columbia Blvd','Portland','OR','97217','West Coast',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Elpis & Wood',NULL,'Seattle','WA','98104','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Akamai Woodworks','1052 SE Paiute Way','Bend','OR','97702','West Coast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('ecopdx','2289 N Interstate Ave','Portland','OR','97227','West Coast','https://www.instagram.com/ecopdx',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Tirto Furniture','1908 E Mercer St','Seattle','WA','98112','West Coast','https://www.instagram.com/tirtofurniture',NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',NULL),
('Wagner Furniture','916 SW Higgins Ave','Missoula','MT','59803','West Coast','https://www.instagram.com/wagnersfurnitureanddesign/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing','Family-owned, 70+ years in business.'),
('Austin Joinery','21419 Martin Ln Unit 290','Pflugerville','TX','78660','Southwest','https://www.instagram.com/austinjoinery','https://www.facebook.com/austin.joinery',NULL,NULL,'Small Shop (2-9)','Professional','New','Owner Matt + small team; custom dining/game tables.'),
('Gudde Co.',NULL,'Austin','TX',NULL,'Southwest','https://www.instagram.com/guddeco','https://www.facebook.com/theguddeco',NULL,NULL,'Solo Builder','Professional','New','Solo maker Dane Gudde; heirloom custom furniture + musician road cases. No street address published.'),
('Petrified Design','6601 Shirley Ave','Austin','TX','78752','Southwest','https://www.instagram.com/petrifieddesign','https://www.facebook.com/PetrifiedDesign',NULL,NULL,'Small Shop (2-9)','Professional','New','Tyson Pendergrass; 2-10 employees; furniture + cabinetry + fabrication. By appointment.'),
('Michael Colca Custom Furniture','711 Turtle Hill','Driftwood','TX','78619','Southwest',NULL,NULL,NULL,NULL,'Solo Builder','Professional','New-Flag',$$Studio since 1978; Arts & Crafts style; featured in Architectural Digest/Texas Monthly. FLAG: dated web presence (site copyright 2015), no IG found — verify current activity by phone before onboarding.$$),
('Dallas County Woodworks',NULL,'Dallas','TX',NULL,'Southwest','https://www.instagram.com/dallas_county_woodworks',NULL,NULL,NULL,'Solo Builder','Professional','New','Solo maker Ben Pruette; heirloom tables, bookcases, credenzas. No street address published.'),
('The Wooden Road Home',NULL,'Austin','TX',NULL,'Southwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','New','Owner Zach Leick; live-edge, epoxy river tables, reclaimed wood.'),
('Where Wood Meets Steel','4903 Washington St','Denver','CO','80216','Southwest','https://www.instagram.com/wherewoodmeetssteel',NULL,NULL,NULL,'Custom Furniture Business','Expert','New-Flag',$$Est. 2007. On-site sawmill, kilns, wood shop + metal fabrication; showroom. FLAG: may exceed 10-employee target — verify headcount before onboarding.$$),
('House of Alpine','4520 S Navajo St Ste H','Englewood','CO','80110','Southwest','https://www.instagram.com/houseofalpine','https://www.facebook.com/houseofalpine',NULL,NULL,'Small Shop (2-9)','Professional','New','Est. 2016. Founder/lead Mike Rudd; solid-wood custom, by appointment.'),
('Dust & Spark',NULL,'Longmont','CO',NULL,'Southwest','https://www.instagram.com/dustandspark','https://www.facebook.com/dustandspark','https://www.pinterest.com/dustandspark',NULL,'Small Shop (2-9)','Professional','New','Est. 2018. Founder Scott Hensen; wood + steel furniture & architectural metalwork. Confirm Boulder vs Longmont + street address.'),
('Ethos Furniture','201 E Las Animas St Ste 107','Colorado Springs','CO','80903','Southwest','https://www.instagram.com/ethosfurniture',NULL,NULL,NULL,'Small Shop (2-9)','Professional','New-Flag',$$Est. 2020. Co-founders Ross Beard & Scott Garbe. FLAG: multiple Front Range showrooms/stockists + commercial millwork — verify scale before onboarding.$$),
('Blackwood Custom Furniture',NULL,'Denver','CO',NULL,'Southwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','New','Solo maker Kai; reclaimed-beam tables/benches.'),
('Purpose and Pine',NULL,'Denver','CO',NULL,'Southwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','New','Reclaimed/urban-salvage + steel; live-edge, beetle-kill pine.'),
('Benham Design Concepts',NULL,'Colorado Springs','CO',NULL,'Southwest',NULL,NULL,NULL,NULL,'Solo Builder','Professional','New','Solo maker Brian; wood/stone/glass/metal art furniture; decades of experience.'),
('Ironwood Mills',NULL,'Phoenix','AZ',NULL,'Southwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Baker Hesseldenz',NULL,'Tucson','AZ',NULL,'Southwest',NULL,NULL,NULL,NULL,'Custom Furniture Business','Expert','Existing',$$Luxury pricing $4K-$28K+; trade-only showrooms nationwide. Founded 2006.$$),
('Timberline Woodworks','1040 Sandretto Dr Ste A','Prescott','AZ','86305','Southwest','https://www.instagram.com/timberlinewoodworksco/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing','Custom cabinetry since 2002. Also separate Timberline Woodworks entities exist for dining tables and Idaho home decor — verify which is intended.'),
('Boyd & Allister','1200 Hickox St','Santa Fe','NM','87505','Southwest','https://www.instagram.com/boydandallister',NULL,NULL,NULL,'Custom Furniture Business','Expert','Verified',$$Est. 2010 in a former tortilla factory. Owner Jonathan Boyd + small team. Benchmade = ready-to-buy bed/furniture line. ~17K IG followers.$$),
('Scott Ernst Custom Woodworks',NULL,'Santa Fe','NM',NULL,'Southwest',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Verified','Case goods, seating, breakfronts.'),
('Wellbeloved Woodworks','6 Amigo Ln','Santa Fe','NM','87508','Southwest',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','New','Solo maker Dylan Weller (3rd-gen); furniture, guitars, wooden caskets. No IG/FB found; address from third-party filing.'),
('Andy Sanchez Furniture','4 Archibeque Dr','Algodones','NM','87001','Southwest','https://www.instagram.com/andysanchezfurniture','https://www.facebook.com/AndySanchezFurnitureArt',NULL,NULL,'Small Shop (2-9)','Professional','New','Family studio since ~1988; live-edge with inlaid stones/gems.'),
('Mexico Lindo Santa Fe',NULL,'Santa Fe','NM',NULL,'Southwest','https://www.instagram.com/mexicolindosantafe',NULL,NULL,NULL,'Solo Builder','Amateur','New','Repurposed antique Mexican hardwoods; third-generation artisans.'),
('Grain and Grange Furniture','1312 S Agnew Avenue','Oklahoma City','OK','73108','Southwest','https://www.instagram.com/grainandgrangemarket/','https://www.facebook.com/grainandgrange/',NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Global Custom Furniture',NULL,'Unknown','XX',NULL,'Unknown',NULL,NULL,NULL,NULL,'Custom Furniture Business','Professional','Existing','Location unknown; commercial/restaurant hospitality focus.'),
('NUMI Studio',NULL,'Unknown','XX',NULL,'Unknown','https://www.instagram.com/numi__studio/','https://www.facebook.com/numi.furniture/',NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('SAR Studio',NULL,'Unknown','XX',NULL,'Unknown',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','New-Resolved',$$Resolves the previously flagged 'Sar Furniture California' entry. Site: sar-studio.com, minimal presence. Confirm this is furniture (vs. broader design) before final inclusion.$$),
('Bath Built Custom Furniture','120-2553 Montrose Ave','Abbotsford','BC','V2S3T4','International','https://www.instagram.com/bathbuiltfurniture/',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Alaska Woodcrafters',NULL,'Anchorage','AK','99503','Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('The Alaska Wood Shop',NULL,'Wasilla','AK',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('VPW Designs',NULL,'Girdwood','AK',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Alaska Log Furnishings',NULL,'Mat-Su Valley','AK',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('True Alaska Furniture',NULL,'Alaska','AK',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Hobbyist','Existing',NULL),
('Satoshi Yamauchi',NULL,'Honolulu','HI',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Expert','Existing',NULL),
('Honolulu Furniture Company',NULL,'Honolulu','HI',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Hawaiian Hardwood Furniture',NULL,'Waimanalo','HI','96795','Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Elon''s Custom Furniture',NULL,'Oahu','HI',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Hanai Works',NULL,'Haleiwa','HI',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Ainakoa Wood Company',NULL,'Big Island','HI',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Amateur','Existing',NULL),
('Rust & Root Furniture',NULL,'Waimanalo','HI','96795','Alaska/Hawaii','https://www.instagram.com/rustandrootfurniture',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Existing',NULL),
('Jess Crow (Crow Creek Designs)',NULL,'Alaska','AK',NULL,'Alaska/Hawaii',NULL,NULL,NULL,NULL,'Solo Builder','Professional','New','THE BUILD with ETHAN podcast guest Ep. 004 — epoxy/resin + wood functional art.')
ON CONFLICT (name, city, state) DO UPDATE SET
  street_address = COALESCE(EXCLUDED.street_address, builders_master.street_address),
  zip            = COALESCE(EXCLUDED.zip,            builders_master.zip),
  region         = EXCLUDED.region,
  instagram      = COALESCE(NULLIF(EXCLUDED.instagram,''), builders_master.instagram),
  facebook       = COALESCE(NULLIF(EXCLUDED.facebook,''), builders_master.facebook),
  pinterest      = COALESCE(NULLIF(EXCLUDED.pinterest,''), builders_master.pinterest),
  tiktok         = COALESCE(NULLIF(EXCLUDED.tiktok,''), builders_master.tiktok),
  business_type  = EXCLUDED.business_type,
  maturity       = EXCLUDED.maturity,
  source_status  = EXCLUDED.source_status,
  notes          = CASE WHEN builders_master.notes IS NULL THEN EXCLUDED.notes
                        WHEN EXCLUDED.notes IS NULL THEN builders_master.notes
                        ELSE builders_master.notes || '; ' || EXCLUDED.notes END;

-- ─── 4. Populate ethan_builders ───────────────────────────

INSERT INTO ethan_builders (name, street_address, city, state, zip, region, instagram, facebook, pinterest, tiktok, business_type, maturity, source_status, notes) VALUES
('Ethan Abramson (THE BUILD with ETHAN)',NULL,'New York','NY',NULL,'Northeast','https://www.instagram.com/thebuildwithethan',NULL,NULL,'https://www.tiktok.com/@thebuildwithethan','Influencer/Content Creator','Expert','Confirmed',$$Brand owner/host. Furniture maker since 2008. Podcast host of Building a Furniture Brand (177 episodes across 12 seasons). National event emcee (IWF, AWFS, WorkbenchCon). 71K IG followers.$$),
('Ramon Valdez (Ramon Valdez Fine Furniture)',NULL,'Farmington','NM',NULL,'Southwest','https://www.instagram.com/ramonartful',NULL,NULL,NULL,'Solo Builder','Expert','Confirmed','Podcast guest Ep. 022 AND IWF Influencers Lounge speaker. Fine/heirloom furniture, marquetry. CORRECTED HANDLE from prior @ramonvaldez.'),
('Mike Coffey (Coffey Custom Builds)','1062 First Right Rd','El Dorado','CA','95623','West Coast','https://www.instagram.com/coffeycustombuilds',NULL,NULL,'https://www.tiktok.com/@coffeycustombuilds','Custom Furniture Business','Professional','Confirmed','Podcast guest Ep. 021 AND IWF Lounge speaker. 123K IG followers. FLAG: substantial commercial millwork/cabinetry — may exceed pure-custom profile.'),
('Nolan Thompson (Nolan Built)',NULL,'Newport News','VA',NULL,'Southeast','https://www.instagram.com/nolanbuilt',NULL,NULL,NULL,'Solo Builder','Professional','Confirmed','Podcast guest Ep. 049 AND IWF Lounge speaker. High-end tables and conference tables.'),
('Ronnie Fulton (Fulton Fine Woodworks)','155 Cherry Hill Dr','Georgetown','KY','40324','Southeast','https://www.instagram.com/fultonfinewoodworks','https://www.facebook.com/fultonfinewoodworks',NULL,NULL,'Custom Furniture Business','Expert','Confirmed','Podcast guest Ep. 038 AND IWF Lounge speaker. 118K IG followers. FLAG: broad architectural/construction services beyond furniture.'),
('Daniel Wellens (Country Tables & Furniture)','14025 County Rd 43','Cologne','MN',NULL,'Midwest','https://www.instagram.com/daniel.wellens',NULL,NULL,'https://www.tiktok.com/@the_voice_of_woodworking','Solo Builder','Expert','Confirmed',$$Podcast guest Ep. 035 AND IWF Lounge speaker. HGTV personality. FLAG: Country Tables business CLOSED after 15 years. Still active as individual maker. CORRECTED HANDLE from defunct @countrytables.$$),
('Keith Johnson (KJ Sawdust)',NULL,NULL,'NJ',NULL,'Northeast','https://www.instagram.com/kjsawdust',NULL,NULL,NULL,'Solo Builder','Expert','Confirmed','IWF Lounge speaker. 290K IG followers. NJ furniture maker + content creator; Lamello dealer; hosts Shop Sounds podcast.'),
('Sarah Listi (Tool Girl''s Garage)',NULL,NULL,'TX',NULL,'Southwest','https://www.instagram.com/toolgirlsgarage',NULL,NULL,NULL,'Influencer/Content Creator','Professional','Confirmed-Partial','IWF Lounge speaker only (connected via IWF, not podcast). Primarily tool-review content creator. CORRECTED HANDLE from prior @toolgirls_garage.'),
('Char Miller-King (The Wooden Maven)',NULL,'Atlanta','GA',NULL,'Southeast','https://www.instagram.com/woodenmaven',NULL,NULL,NULL,'Influencer/Content Creator','Professional','Confirmed-Partial','IWF Lounge speaker only. Primarily educator/content creator/makerspace teacher. CORRECTED HANDLE from prior @thewoodenmaven.'),
('Huy Huynh (Alabama Woodworker)',NULL,'Huntsville','AL',NULL,'Southeast','https://www.instagram.com/alabamawoodworker','https://www.facebook.com/AlabamaWoodworker/',NULL,NULL,'Solo Builder','Amateur','Confirmed-Partial','IWF Lounge speaker only. Part-time hobbyist — full-time aerospace engineer. Occasional commissions only.'),
('Jonathan Katz-Moses (Katz Moses Tools)',NULL,'Santa Barbara','CA',NULL,'West Coast','https://www.instagram.com/jonathankatzmoses',NULL,NULL,NULL,'Retailer/Gallery','Expert','Confirmed','Podcast guest Ep. 036 AND IWF Lounge speaker. Primarily a woodworking TOOL company + large YouTube channel.'),
('Jomo Tariku (Jomo Furniture)',NULL,'Springfield','VA',NULL,'Southeast','https://www.instagram.com/jomofurniture',NULL,NULL,NULL,'Custom Furniture Business','Expert','Confirmed',$$Podcast guest Ep. 026. Ethiopian-American designer; work in permanent collections of the Met, LACMA, and other major museums; pieces used in Black Panther: Wakanda Forever.$$),
('Martin Goebel (Goebel & Co. Furniture)',NULL,'St. Louis','MO',NULL,'Midwest','https://www.instagram.com/goebel_co_furniture',NULL,NULL,NULL,'Custom Furniture Business','Expert','Confirmed',$$Podcast guest Ep. 020. RISD MFA; apprenticed under James Krenov. 15,000 sq ft facility, 6 full-time + 4 part-time makers. FLAG: vertically-integrated, likely exceeds under-10-employee target.$$),
('Stefan Rurak (Stefan Rurak Studio)',NULL,'Brooklyn','NY',NULL,'Northeast','https://www.instagram.com/stefanrurakstudio',NULL,NULL,NULL,'Solo Builder','Expert','Confirmed','Podcast guest Ep. 074. Sculptural furniture-as-art; repped by Todd Merrill Studio.'),
('Paul Mencel (Philadelphia Table Company)',NULL,'Philadelphia','PA',NULL,'Northeast','https://www.instagram.com/philadelphiatablecompany',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed','Podcast guest Ep. 089 & 175. Founded 2014; ~6-9 employees, 8,000 sq ft. Also runs mentorship program.'),
('Kwadwo Som-Pimpong (Crafted Glory)',NULL,'Clyde','NC',NULL,'Southeast','https://www.instagram.com/craftedglory',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed','Podcast guest Ep. 135. Sculptural heirloom luxury furniture blending Ghanaian artistry + Scandinavian design. Team of 3.'),
('Candice Luter (Candice Luter Art + Interiors)',NULL,'Cedar Rapids','IA',NULL,'Midwest','https://www.instagram.com/candiceluter',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed','Podcast guest Ep. 163. FLAG: primarily fiber art/décor, not core furniture.'),
('Vic Tesolin (Vic Tesolin Woodworks)',NULL,'Burlington','ON',NULL,'International','https://www.instagram.com/vic_tesolin_woodworks',NULL,NULL,NULL,'School/Training','Expert','Confirmed','Podcast guest Ep. 165. Hand-tool educator; author, Fine Woodworking contributor. FLAG: primarily education, limited commissions.'),
('Austin Waldo (Austin School of Furniture)','1600 W Stassney Ln','Austin','TX',NULL,'Southwest','https://www.instagram.com/austinschooloffurniture',NULL,NULL,NULL,'School/Training','Professional','Confirmed','Podcast guest Ep. 137 & 154. Nonprofit furniture school + personal brand Waldo Furniture Co.'),
('Richie Duncan (Kodama / Kodama Zomes)',NULL,'Portland','OR',NULL,'West Coast','https://www.instagram.com/kodamazomes',NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed-Defunct','Podcast guest Ep. 142. DEFUNCT: ceased operations Sept 30 2025 per own website. DO NOT ONBOARD — archive/portfolio only.'),
('Dave Puncochar (Good Wood Nashville)',NULL,'Nashville','TN',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed','Podcast guest Ep. 012.'),
('Jordan Rose (GoodWood Nola)',NULL,'New Orleans','LA',NULL,'Southeast',NULL,NULL,NULL,NULL,'Small Shop (2-9)','Professional','Confirmed','Podcast guest Ep. 002.'),
('Chris Salomone (Foureyes Furniture)',NULL,NULL,NULL,NULL,'Unknown',NULL,NULL,NULL,NULL,'Influencer/Content Creator','Professional','Confirmed','Podcast guest Ep. 028. FLAG: content-creator-leaning.'),
('Doc Wright (The Wright Edge)',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/thewrightedge','https://www.facebook.com/The-Wright-Edge',NULL,NULL,'Custom Furniture Business','Professional','Confirmed','Podcast guest Ep. 003 AND IWF Lounge speaker. Custom furniture + big slabs/urban wood.'),
('Anne Briggs (Anne of All Trades)',NULL,'Nashville','TN',NULL,'Southeast','https://www.instagram.com/anneofalltrades',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED in Ethan''s actual content — no podcast/IWF/tag evidence found. 333K IG followers. Retained pending further verification.'),
('Izzy Swan',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/izzyswan_woodworking',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED as podcast guest. WAS an IWF 2022 Lounge speaker (peripheral event connection only). CORRECTED HANDLE from prior @izzy_swan.'),
('Canadian Woodworks',NULL,'Ontario','ON',NULL,'International','https://www.instagram.com/canadianwoodworks',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Ariele Alasko',NULL,'Brooklyn','NY',NULL,'Northeast','https://www.instagram.com/arielalasko',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Mike Pekovich',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/mikepekovich',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found. Fine Woodworking art director.'),
('Marc J. Spagnuolo (Wood Whisperer)',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/thewoodwhisperer',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('MWA Woodworks',NULL,'Tennessee','TN',NULL,'Southeast','https://www.instagram.com/mwa_woodworks',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Brendan Gaffney',NULL,'Kentucky','KY',NULL,'Southeast','https://www.instagram.com/brendangaffney',NULL,NULL,NULL,'Influencer/Content Creator','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Fix This Build That',NULL,'Nashville','TN',NULL,'Southeast','https://www.instagram.com/fixthisbuildthat',NULL,NULL,NULL,'Influencer/Content Creator','Expert','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found. Large YouTube/DIY channel (1M+ subscribers), not a commission builder.'),
('Scott Dow Art','11543 Rt. 6','Corry','PA','16407','Northeast','https://www.instagram.com/the._.dow',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Built by Bec Designs',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/builtbybecdesigns',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Shawn Kirsch',NULL,'Oakland','CA',NULL,'West Coast','https://www.instagram.com/shawnkirsch',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Sawdust Woman',NULL,'Philadelphia','PA',NULL,'Northeast','https://www.instagram.com/sawdustwoman',NULL,NULL,NULL,'Influencer/Content Creator','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('PJ Woodwork',NULL,'Chicago','IL',NULL,'Midwest','https://www.instagram.com/pjwoodwork_',NULL,NULL,NULL,'Solo Builder','Amateur','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Woodworking Esquire',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/woodworkingesquire',NULL,NULL,NULL,'Influencer/Content Creator','Amateur','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Andaluz Woodwork',NULL,'Northern New Mexico','NM',NULL,'Southwest','https://www.instagram.com/andaluzwoodwork',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Spacecadet Woodworks',NULL,'Austin','TX',NULL,'Southwest','https://www.instagram.com/spacecadetwoodworks',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('The Furniture Makers Co',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/thefurnituremakersco',NULL,NULL,NULL,'Custom Furniture Business','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Ryan Daltry',NULL,'Houston','TX',NULL,'Southwest','https://www.instagram.com/daltrywoodworks',NULL,NULL,NULL,'Solo Builder','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found.'),
('Zac Builds',NULL,NULL,NULL,NULL,'Unknown','https://www.instagram.com/zacbuilds',NULL,NULL,NULL,'Influencer/Content Creator','Professional','Not-Confirmed','NOT CONFIRMED — no evidence of Ethan connection found. Large content creator.'),
('Mark Jupiter',NULL,'Brooklyn','NY',NULL,'Northeast','https://www.instagram.com/markjupiterdumbo/',NULL,NULL,NULL,'Custom Furniture Business','Expert','Confirmed',$$Podcast guest Ep. 010. Cross-referenced from builders table.$$)
ON CONFLICT (name) DO UPDATE SET
  instagram     = COALESCE(NULLIF(EXCLUDED.instagram,''), ethan_builders.instagram),
  facebook      = COALESCE(NULLIF(EXCLUDED.facebook,''), ethan_builders.facebook),
  tiktok        = COALESCE(NULLIF(EXCLUDED.tiktok,''), ethan_builders.tiktok),
  source_status = EXCLUDED.source_status,
  notes         = CASE WHEN ethan_builders.notes IS NULL THEN EXCLUDED.notes
                       WHEN EXCLUDED.notes IS NULL THEN ethan_builders.notes
                       ELSE ethan_builders.notes || '; ' || EXCLUDED.notes END;

-- ─── 5. Populate building_locations ───────────────────────

INSERT INTO building_locations (name, street_address, city, state, zip, region, website, instagram, facebook, pinterest, tiktok, location_type, programs, business_type, notes, maturity) VALUES
('Center for Furniture Craftsmanship','25 Mill St','Rockport','ME','04856','Northeast','https://woodschool.org','https://www.instagram.com/cfcwoodschool','https://www.facebook.com/CenterforFurnitureCraftsmanship',NULL,NULL,'Nonprofit Furniture School','Nine-month Comprehensive; 12-week Furniture & 8-week Turning Intensives; 1-2 week Workshops; Fellowships; community classes; Messler Gallery','School/Training','Founded by Peter Korn (executive director). Nonprofit, international school. Ph (207) 594-5611. Owain Harris (in builders table) teaches Advanced Furniture Studio here.','Expert'),
('Sam Beauford Woodworking Institute','1375 N Main St Bldg 41','Adrian','MI','49221','Midwest','https://sbwi.edu',NULL,'https://www.facebook.com/SamBeaufordWoodshop',NULL,NULL,'Woodworking College (ACCSC-accredited)','Full-time fine furniture & wood design; week-long Windsor chair, timber framing, carving, turning, cabinet making','School/Training','501(c)(3) incorporated Apr 2017. On Adrian Center for the Arts campus.','Expert'),
('North Bennet Street School','150 North St','Boston','MA','02109','Northeast','https://nbss.edu','https://www.instagram.com/northbennet',NULL,NULL,NULL,'Private Vocational/Trade School (est. 1881)','Two-year Cabinet & Furniture Making; Carpentry; Preservation Carpentry; community ed courses','School/Training','Oldest trade school in the US. 64,000 sq ft facility. Ph (617) 227-0155.','Expert'),
('The Krenov School','440 Alger St','Fort Bragg','CA','95437','West Coast','https://thekrenovschool.org','https://www.instagram.com/thekrenovschool','https://www.facebook.com/thekrenovschool',NULL,NULL,'Public Community-College Fine Woodworking Program','Nine-month Fine Woodworking program; summer intensives (WOD-70A/70B)','School/Training','Founded 1981, formerly College of the Redwoods. Part of Mendocino College. Director Laura Mays. Ph (707) 964-7056.','Expert'),
('Marc Adams School of Woodworking','5504 E 500 N','Franklin','IN','46131','Midwest','https://marcadams.com',NULL,'https://www.facebook.com/The.MASW',NULL,NULL,'Private Woodworking School (40000+ sq ft)','Week-long workshops across all disciplines; day classes; turning center','School/Training','34+ years. Largest hands-on woodworking school in US. Ph (317) 535-4013.','Expert'),
('Penland School of Craft','67 Doras Trail','Penland','NC','28765','Southeast','https://penland.org','https://www.instagram.com/penlandschool','https://www.facebook.com/PenlandSchool',NULL,NULL,'Nonprofit Craft Education Center (est. 1929)','1-, 2-, and 8-week sessions in wood + 9 other media; 3-year residencies; Penland Gallery','School/Training','400-acre campus, ~1,200 students/yr. Gallery ph (828) 765-6211.','Expert'),
('Charleston Woodworking School','2338 Ashley River Road','Charleston','SC',NULL,'Southeast','https://www.charlestonwoodworkingschool.com/','https://www.instagram.com/charlestonwoodworkingschool','https://www.facebook.com/CharlestonWoodworkingSchool/',NULL,NULL,'Woodworking School','9-month professional intensive (1100 hrs) — max 15 students','School/Training','Licensed by SC Commission on Higher Education. Founded 2013.','Expert'),
('Vermont Woodworking School','148 Main Street','Fairfax','VT','05454','Northeast','https://www.vermontwoodworkingschool.com','https://www.instagram.com/vt_woodworkingschool',NULL,NULL,NULL,'Woodworking School','Immersion Program (4-5 semesters) + workshops','School/Training','6,000 sq ft historic barn facility. Founded 2007. Ph (802) 849-2013.','Expert'),
('NextFab','1800 N. American Street','Philadelphia','PA',NULL,'Northeast','https://nextfab.com/','https://www.instagram.com/nextfab_phl',NULL,NULL,NULL,'Makerspace','Woodworking + 3D printing + electronics + business incubation','Makerspace','500+ members. 24/7 access. Founded 2009. South Philly location CLOSED July 2024 — North Philly location active.','Expert'),
('Woodcraft (Atlanta)','8560 Holcomb Bridge Rd Suite 115','Alpharetta','GA','30022','Southeast','https://www.woodcraft.com/pages/store/atlanta',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (770) 587-3372. Part of 69+ location national chain.','Professional'),
('Woodcraft (Boston-Woburn)','185 New Boston Street','Woburn','MA','01801','Northeast','https://www.woodcraft.com/pages/store/woburn',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (781) 935-6414.','Professional'),
('Woodcraft (Boston-Walpole)','3 Walpole Park South','Walpole','MA','02081','Northeast','https://www.woodcraft.com/pages/store/walpole',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (508) 668-2413.','Professional'),
('Woodcraft (Chicago Area)','504 Ogden Ave','Downers Grove','IL','60517','Midwest','https://www.woodcraft.com',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Part of 69+ location national chain.','Professional'),
('Woodcraft (Denver)','6770 S Peoria Street','Centennial','CO','80112','Southwest','https://www.woodcraft.com/pages/store/denver',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (303) 290-0007.','Professional'),
('Woodcraft (Orlando)','8155 South US Highway 17-92','Casselberry','FL','32730','Southeast','https://www.woodcraft.com/pages/store/orlando',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (407) 260-5002.','Professional'),
('Woodcraft (Grand Rapids)','2914 Broadmoor SE','Grand Rapids','MI','49512','Midwest','https://www.woodcraft.com/pages/store/grand-rapids',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (616) 957-9663.','Professional'),
('Woodcraft (Indianapolis)','7330 East 86th Street','Indianapolis','IN','46256','Midwest','https://www.woodcraft.com/pages/store/indianapolis',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (317) 578-3400.','Professional'),
('Woodcraft (Louisville)','1850 So. Hurstbourne Parkway Ste 148','Louisville','KY','40220','Southeast','https://www.woodcraft.com/pages/store/louisville',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (502) 671-0900.','Professional'),
('Woodcraft (Lexington)','3028 Blake James Drive','Lexington','KY','40509','Southeast','https://www.woodcraft.com/pages/store/lexington',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (859) 231-9663.','Professional'),
('Woodcraft (Honolulu)','1311 Kalani Street #101','Honolulu','HI','96817','Alaska/Hawaii','https://www.woodcraft.com/pages/store/honolulu',NULL,NULL,NULL,NULL,'Retail + Classes','Woodworking classes beginner to advanced','Retailer/Gallery','Ph (808) 841-9876. Only Hawaii location.','Professional'),
('Austin School of Furniture','1600 W Stassney Ln','Austin','TX',NULL,'Southwest',NULL,'https://www.instagram.com/austinschooloffurniture',NULL,NULL,NULL,'Nonprofit Woodworking School (~5000 sq ft)','Furniture-making instruction; founder also runs Waldo Furniture Co. commission side-brand','School/Training','Founder Austin Waldo is also THE BUILD with ETHAN podcast guest Ep. 137 & 154 — cross-reference ethan_builders table. Founder of Texas Woodworking Festival.','Professional')
ON CONFLICT (name, city, state) DO UPDATE SET
  street_address = COALESCE(EXCLUDED.street_address, building_locations.street_address),
  zip            = COALESCE(EXCLUDED.zip, building_locations.zip),
  website        = COALESCE(NULLIF(EXCLUDED.website,''), building_locations.website),
  instagram      = COALESCE(NULLIF(EXCLUDED.instagram,''), building_locations.instagram),
  facebook       = COALESCE(NULLIF(EXCLUDED.facebook,''), building_locations.facebook),
  location_type  = EXCLUDED.location_type,
  programs       = COALESCE(NULLIF(EXCLUDED.programs,''), building_locations.programs),
  notes          = CASE WHEN building_locations.notes IS NULL THEN EXCLUDED.notes
                        WHEN EXCLUDED.notes IS NULL THEN building_locations.notes
                        ELSE building_locations.notes || '; ' || EXCLUDED.notes END;

-- ─── 6. Update existing platform builders table from builders_master ──

UPDATE builders b
SET
  instagram_url    = COALESCE(NULLIF(bm.instagram,''),  b.instagram_url),
  facebook_url     = COALESCE(NULLIF(bm.facebook,''),   b.facebook_url),
  pinterest_url    = COALESCE(NULLIF(bm.pinterest,''),  b.pinterest_url),
  tiktok_url       = COALESCE(NULLIF(bm.tiktok,''),     b.tiktok_url),
  business_address = COALESCE(
    NULLIF(TRIM(COALESCE(bm.street_address||', ','')||bm.city||', '||bm.state||COALESCE(' '||bm.zip,'')), ''),
    b.business_address
  ),
  maturity         = bm.maturity,
  business_type    = bm.business_type,
  source_status    = bm.source_status,
  admin_notes      = CASE
    WHEN b.admin_notes IS NULL THEN bm.notes
    WHEN bm.notes IS NULL      THEN b.admin_notes
    ELSE b.admin_notes || ' | ' || bm.notes
  END,
  verified         = CASE WHEN bm.source_status IN ('Verified','Confirmed') THEN true ELSE b.verified END,
  status           = CASE WHEN bm.source_status IN ('Verified','Confirmed') THEN 'verified' ELSE b.status END,
  updated_at       = NOW()
FROM builders_master bm
WHERE LOWER(TRIM(b.business_name)) = LOWER(TRIM(bm.name));

-- ─── 7. Insert new builders from masters not yet on platform ──

INSERT INTO users (id, email, first_name, last_name, user_type)
SELECT
  'seed_' || LOWER(REGEXP_REPLACE(bm.name, '[^a-zA-Z0-9]', '', 'g'))::varchar(20),
  'placeholder+' || LOWER(REGEXP_REPLACE(bm.name, '[^a-zA-Z0-9]', '', 'g'))::varchar(30) || '@builtinbyfor.com',
  SPLIT_PART(bm.name, ' ', 1),
  TRIM(SUBSTRING(bm.name FROM POSITION(' ' IN bm.name))),
  'builder'
FROM builders_master bm
WHERE bm.city <> 'Unknown'
  AND NOT EXISTS (
    SELECT 1 FROM builders b WHERE LOWER(TRIM(b.business_name)) = LOWER(TRIM(bm.name))
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO builders (user_id, business_name, bio, specialties, location, zip_code, latitude, longitude,
                      hourly_rate, rating, review_count, maturity, verified, is_active, status,
                      instagram_url, facebook_url, pinterest_url, tiktok_url, business_address,
                      business_type, source_status)
SELECT
  'seed_' || LOWER(REGEXP_REPLACE(bm.name, '[^a-zA-Z0-9]', '', 'g'))::varchar(20),
  bm.name,
  'Custom furniture maker in ' || bm.city || ', ' || bm.state || '. ' ||
    CASE bm.maturity
      WHEN 'Expert' THEN 'Expert-level craftsmanship with a distinguished portfolio.'
      WHEN 'Professional' THEN 'Professional-grade custom work.'
      ELSE 'Passionate artisan creating one-of-a-kind pieces.'
    END,
  ARRAY['Custom Furniture', 'Hardwood', bm.business_type],
  bm.city || ', ' || bm.state,
  COALESCE(bm.zip, ''),
  '0', '0',
  CASE bm.maturity WHEN 'Expert' THEN 85 WHEN 'Professional' THEN 65 ELSE 40 END,
  CASE bm.maturity WHEN 'Expert' THEN 4.7 WHEN 'Professional' THEN 4.2 ELSE 3.8 END,
  CASE bm.maturity WHEN 'Expert' THEN 45 WHEN 'Professional' THEN 22 ELSE 9 END,
  bm.maturity,
  bm.source_status IN ('Verified','Confirmed'),
  true,
  CASE WHEN bm.source_status IN ('Verified','Confirmed') THEN 'verified' ELSE 'identified' END,
  NULLIF(bm.instagram,''),
  NULLIF(bm.facebook,''),
  NULLIF(bm.pinterest,''),
  NULLIF(bm.tiktok,''),
  TRIM(COALESCE(bm.street_address||', ','')||bm.city||', '||bm.state||COALESCE(' '||bm.zip,'')),
  bm.business_type,
  bm.source_status
FROM builders_master bm
WHERE bm.city <> 'Unknown'
  AND NOT EXISTS (
    SELECT 1 FROM builders b WHERE LOWER(TRIM(b.business_name)) = LOWER(TRIM(bm.name))
  );

-- ─── 8. Views and Indexes ─────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_builders_master_state_region  ON builders_master (state, region);
CREATE INDEX IF NOT EXISTS idx_builders_master_business_type ON builders_master (business_type);
CREATE INDEX IF NOT EXISTS idx_ethan_builders_source_status  ON ethan_builders (source_status);
CREATE INDEX IF NOT EXISTS idx_building_locations_type        ON building_locations (location_type);
CREATE INDEX IF NOT EXISTS idx_builders_source_status         ON builders (source_status);
CREATE INDEX IF NOT EXISTS idx_builders_business_type         ON builders (business_type);

CREATE OR REPLACE VIEW onboard_ready AS
  SELECT id, name, city, state, region, instagram, business_type, maturity, source_status, notes, geocodable
  FROM builders_master
  WHERE source_status IN ('Confirmed','Verified','New')
    AND business_type NOT IN ('Influencer/Content Creator','Retailer/Gallery')
    AND source_status NOT LIKE '%Defunct%'
    AND source_status NOT LIKE '%Flag%';

-- ─── 9. Final counts ─────────────────────────────────────

SELECT 'builders_master'   AS tbl, COUNT(*) FROM builders_master
UNION ALL
SELECT 'ethan_builders',          COUNT(*) FROM ethan_builders
UNION ALL
SELECT 'building_locations',      COUNT(*) FROM building_locations
UNION ALL
SELECT 'platform builders',       COUNT(*) FROM builders
UNION ALL
SELECT 'onboard_ready',           COUNT(*) FROM onboard_ready;
