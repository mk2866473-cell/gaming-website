/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RawDmcSpec {
  code: string;
  name: string;
  hex: string;
}

export interface DmcColor extends RawDmcSpec {
  r: number;
  g: number;
  b: number;
  labL: number;
  labA: number;
  labB: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const x = (lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375) / 0.95047;
  const y = lr * 0.2126729 + lg * 0.7151522 + lb * 0.0721750;
  const z = (lr * 0.0193339 + lg * 0.1191920 + lb * 0.9503041) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/**
 * Full 489-colour standard solid DMC stranded-cotton embroidery floss range
 * (Classic solid shades + B5200/Blanc/Ecru + 01-35 modern extension shades).
 */
const RAW_DMC_CATALOG: RawDmcSpec[] = [
  { code: 'B5200', name: 'Snow White', hex: '#FFFFFF' },
  { code: 'Blanc', name: 'White', hex: '#FCFBF8' },
  { code: 'Ecru', name: 'Ecru', hex: '#F0EADA' },
  { code: '01', name: 'White Tin', hex: '#E3E3E6' },
  { code: '02', name: 'Tin', hex: '#CBCBD1' },
  { code: '03', name: 'Medium Tin', hex: '#A9A9B0' },
  { code: '04', name: 'Dark Tin', hex: '#888890' },
  { code: '05', name: 'Light Driftwood', hex: '#C6BBAE' },
  { code: '06', name: 'Medium Light Driftwood', hex: '#AC9F90' },
  { code: '07', name: 'Driftwood', hex: '#8B7D6E' },
  { code: '08', name: 'Dark Driftwood', hex: '#695C4F' },
  { code: '09', name: 'Very Dark Cocoa', hex: '#4D3B31' },
  { code: '10', name: 'Very Light Tender Green', hex: '#E3EDBE' },
  { code: '11', name: 'Light Tender Green', hex: '#CFDFA0' },
  { code: '12', name: 'Tender Green', hex: '#B7CE7B' },
  { code: '13', name: 'Medium Light Nile Green', hex: '#B4DFBD' },
  { code: '14', name: 'Pale Apple Green', hex: '#C5E39F' },
  { code: '15', name: 'Apple Green', hex: '#A7D37A' },
  { code: '16', name: 'Light Chartreuse', hex: '#CEE272' },
  { code: '17', name: 'Light Yellow Plum', hex: '#EDE06A' },
  { code: '18', name: 'Yellow Plum', hex: '#DFCE4E' },
  { code: '19', name: 'Medium Light Autumn Gold', hex: '#EBB668' },
  { code: '20', name: 'Shrimp', hex: '#F2A38C' },
  { code: '21', name: 'Light Alizarin', hex: '#D96F62' },
  { code: '22', name: 'Alizarin', hex: '#B4453E' },
  { code: '23', name: 'Apple Blossom', hex: '#EFE1E5' },
  { code: '24', name: 'White Lavender', hex: '#DDD7E9' },
  { code: '25', name: 'Ultra Light Lavender', hex: '#CBC2DF' },
  { code: '26', name: 'Pale Lavender', hex: '#B4A9CF' },
  { code: '27', name: 'White Violet', hex: '#EBE7F2' },
  { code: '28', name: 'Medium Light Eggplant', hex: '#8C74A1' },
  { code: '29', name: 'Eggplant', hex: '#684F7D' },
  { code: '30', name: 'Medium Light Blueberry', hex: '#7A81AD' },
  { code: '31', name: 'Blueberry', hex: '#5A6190' },
  { code: '32', name: 'Dark Blueberry', hex: '#434A75' },
  { code: '33', name: 'Fuchsia', hex: '#BA4B82' },
  { code: '34', name: 'Dark Fuchsia', hex: '#9A3063' },
  { code: '35', name: 'Very Dark Fuchsia', hex: '#731E49' },
  { code: '150', name: 'Ultra Very Dark Dusty Rose', hex: '#AB0249' },
  { code: '151', name: 'Very Light Dusty Rose', hex: '#F0CED4' },
  { code: '152', name: 'Medium Light Shell Pink', hex: '#E2A099' },
  { code: '153', name: 'Very Light Violet', hex: '#E6CCD9' },
  { code: '154', name: 'Very Dark Grape', hex: '#572433' },
  { code: '155', name: 'Medium Dark Blue Violet', hex: '#9891B6' },
  { code: '156', name: 'Medium Light Blue Violet', hex: '#A3AED1' },
  { code: '157', name: 'Very Light Cornflower Blue', hex: '#BBC3D9' },
  { code: '158', name: 'Medium Very Dark Cornflower Blue', hex: '#4C526E' },
  { code: '159', name: 'Light Grey Blue', hex: '#C7CAD7' },
  { code: '160', name: 'Medium Grey Blue', hex: '#999FB7' },
  { code: '161', name: 'Grey Blue', hex: '#7880A4' },
  { code: '162', name: 'Ultra Very Light Blue', hex: '#DBECF5' },
  { code: '163', name: 'Medium Celadon Green', hex: '#4D8361' },
  { code: '164', name: 'Light Forest Green', hex: '#C8D8B8' },
  { code: '165', name: 'Very Light Moss Green', hex: '#EFF4A4' },
  { code: '166', name: 'Medium Light Moss Green', hex: '#C0C840' },
  { code: '167', name: 'Very Dark Yellow Beige', hex: '#A77C49' },
  { code: '168', name: 'Very Light Pewter', hex: '#D1D1D1' },
  { code: '169', name: 'Light Pewter', hex: '#848484' },
  { code: '208', name: 'Very Dark Lavender', hex: '#835B8B' },
  { code: '209', name: 'Dark Lavender', hex: '#A37BA7' },
  { code: '210', name: 'Medium Lavender', hex: '#C39FC3' },
  { code: '211', name: 'Light Lavender', hex: '#E3CBE3' },
  { code: '221', name: 'Very Dark Shell Pink', hex: '#883E43' },
  { code: '223', name: 'Light Shell Pink', hex: '#CC847C' },
  { code: '224', name: 'Very Light Shell Pink', hex: '#EBB7AF' },
  { code: '225', name: 'Ultra Very Light Shell Pink', hex: '#FFDFD5' },
  { code: '300', name: 'Very Dark Mahogany', hex: '#6F2F00' },
  { code: '301', name: 'Medium Mahogany', hex: '#B35F2B' },
  { code: '304', name: 'Medium Red', hex: '#B71F33' },
  { code: '307', name: 'Lemon', hex: '#FDED54' },
  { code: '309', name: 'Dark Rose', hex: '#BA4A4A' },
  { code: '310', name: 'Black', hex: '#000000' },
  { code: '311', name: 'Medium Navy Blue', hex: '#1C5066' },
  { code: '312', name: 'Very Dark Baby Blue', hex: '#35668B' },
  { code: '315', name: 'Medium Dark Antique Mauve', hex: '#814952' },
  { code: '316', name: 'Medium Antique Mauve', hex: '#B7737F' },
  { code: '317', name: 'Pewter Grey', hex: '#6C6C6C' },
  { code: '318', name: 'Light Steel Grey', hex: '#ABABAB' },
  { code: '319', name: 'Very Dark Pistachio Green', hex: '#205F2E' },
  { code: '320', name: 'Medium Pistachio Green', hex: '#69885A' },
  { code: '321', name: 'Red', hex: '#C72B3B' },
  { code: '322', name: 'Dark Baby Blue', hex: '#5A8FB8' },
  { code: '326', name: 'Very Dark Rose', hex: '#B33B4B' },
  { code: '327', name: 'Dark Violet', hex: '#633666' },
  { code: '333', name: 'Very Dark Blue Violet', hex: '#5C5478' },
  { code: '334', name: 'Medium Baby Blue', hex: '#739FC1' },
  { code: '335', name: 'Rose', hex: '#EE546E' },
  { code: '336', name: 'Navy Blue', hex: '#253B73' },
  { code: '340', name: 'Medium Blue Violet', hex: '#ADA7C7' },
  { code: '341', name: 'Light Blue Violet', hex: '#B7BFDD' },
  { code: '347', name: 'Very Dark Salmon', hex: '#BF2D2D' },
  { code: '349', name: 'Dark Coral', hex: '#D21035' },
  { code: '350', name: 'Medium Coral', hex: '#E04848' },
  { code: '351', name: 'Coral', hex: '#E96A67' },
  { code: '352', name: 'Light Coral', hex: '#FD9C97' },
  { code: '353', name: 'Peach', hex: '#FED7CC' },
  { code: '355', name: 'Dark Terra Cotta', hex: '#984436' },
  { code: '356', name: 'Medium Terra Cotta', hex: '#C56A5B' },
  { code: '367', name: 'Dark Pistachio Green', hex: '#617A52' },
  { code: '368', name: 'Light Pistachio Green', hex: '#A6C298' },
  { code: '369', name: 'Very Light Pistachio Green', hex: '#D7EACA' },
  { code: '370', name: 'Medium Mustard', hex: '#B89D64' },
  { code: '371', name: 'Mustard', hex: '#BFA671' },
  { code: '372', name: 'Light Mustard', hex: '#CCB784' },
  { code: '400', name: 'Dark Mahogany', hex: '#8F430F' },
  { code: '402', name: 'Very Light Mahogany', hex: '#F7A777' },
  { code: '407', name: 'Dark Desert Sand', hex: '#BB8161' },
  { code: '413', name: 'Dark Pewter Grey', hex: '#565656' },
  { code: '414', name: 'Dark Steel Grey', hex: '#8C8C8C' },
  { code: '415', name: 'Pearl Grey', hex: '#D3D3D6' },
  { code: '420', name: 'Dark Hazelnut Brown', hex: '#A07042' },
  { code: '422', name: 'Light Hazelnut Brown', hex: '#C69F7B' },
  { code: '433', name: 'Medium Brown', hex: '#7A451F' },
  { code: '434', name: 'Light Brown', hex: '#985E33' },
  { code: '435', name: 'Very Light Brown', hex: '#B87748' },
  { code: '436', name: 'Tan', hex: '#CB9051' },
  { code: '437', name: 'Light Tan', hex: '#E4BB8E' },
  { code: '444', name: 'Dark Lemon', hex: '#FFD600' },
  { code: '445', name: 'Light Lemon', hex: '#FFFB8B' },
  { code: '451', name: 'Dark Shell Grey', hex: '#917B73' },
  { code: '452', name: 'Medium Shell Grey', hex: '#C0B3AE' },
  { code: '453', name: 'Light Shell Grey', hex: '#D7CECB' },
  { code: '469', name: 'Avocado Green', hex: '#72843C' },
  { code: '470', name: 'Light Avocado Green', hex: '#94AB4F' },
  { code: '471', name: 'Very Light Avocado Green', hex: '#AEBF79' },
  { code: '472', name: 'Ultra Light Avocado Green', hex: '#D8E498' },
  { code: '498', name: 'Dark Red', hex: '#A7132B' },
  { code: '500', name: 'Very Dark Blue Green', hex: '#044D33' },
  { code: '501', name: 'Dark Blue Green', hex: '#396F52' },
  { code: '502', name: 'Blue Green', hex: '#5B9071' },
  { code: '503', name: 'Medium Blue Green', hex: '#7BAC94' },
  { code: '504', name: 'Very Light Blue Green', hex: '#C4DECC' },
  { code: '505', name: 'Jade Green', hex: '#338362' },
  { code: '517', name: 'Dark Wedgewood', hex: '#3B768F' },
  { code: '518', name: 'Light Wedgewood', hex: '#4F93A7' },
  { code: '519', name: 'Sky Blue', hex: '#7EB1C8' },
  { code: '520', name: 'Dark Fern Green', hex: '#666D4F' },
  { code: '522', name: 'Fern Green', hex: '#969E7E' },
  { code: '523', name: 'Light Fern Green', hex: '#ABB197' },
  { code: '524', name: 'Very Light Fern Green', hex: '#C4CDAC' },
  { code: '535', name: 'Very Light Ash Grey', hex: '#63645E' },
  { code: '543', name: 'Ultra Very Light Beige Brown', hex: '#F2E3CE' },
  { code: '550', name: 'Very Dark Violet', hex: '#5C184E' },
  { code: '552', name: 'Medium Violet', hex: '#803A6B' },
  { code: '553', name: 'Violet', hex: '#A3638B' },
  { code: '554', name: 'Light Violet', hex: '#DBB3CB' },
  { code: '561', name: 'Very Dark Celadon Green', hex: '#2C6A45' },
  { code: '562', name: 'Medium Jade Green', hex: '#53976A' },
  { code: '563', name: 'Light Jade Green', hex: '#8FC098' },
  { code: '564', name: 'Very Light Jade Green', hex: '#A7CDAC' },
  { code: '580', name: 'Dark Moss Green', hex: '#888D33' },
  { code: '581', name: 'Moss Green', hex: '#A7AE38' },
  { code: '597', name: 'Turquoise', hex: '#5BA3B3' },
  { code: '598', name: 'Light Turquoise', hex: '#90C3CC' },
  { code: '600', name: 'Very Dark Cranberry', hex: '#CD2F63' },
  { code: '601', name: 'Dark Cranberry', hex: '#D1286A' },
  { code: '602', name: 'Medium Cranberry', hex: '#E24874' },
  { code: '603', name: 'Cranberry', hex: '#FFA4BE' },
  { code: '604', name: 'Light Cranberry', hex: '#FFB0BE' },
  { code: '605', name: 'Very Light Cranberry', hex: '#FFC0CD' },
  { code: '606', name: 'Bright Orange Red', hex: '#FA3203' },
  { code: '608', name: 'Bright Orange', hex: '#FD5D35' },
  { code: '610', name: 'Dark Drab Brown', hex: '#796047' },
  { code: '611', name: 'Drab Brown', hex: '#967656' },
  { code: '612', name: 'Light Drab Brown', hex: '#BC9A78' },
  { code: '613', name: 'Very Light Drab Brown', hex: '#DCC4AA' },
  { code: '632', name: 'Ultra Very Dark Desert Sand', hex: '#875539' },
  { code: '640', name: 'Very Dark Beige Grey', hex: '#857B61' },
  { code: '642', name: 'Dark Beige Grey', hex: '#A49878' },
  { code: '644', name: 'Medium Beige Grey', hex: '#DDD8C8' },
  { code: '645', name: 'Very Dark Beaver Grey', hex: '#6E655C' },
  { code: '646', name: 'Dark Beaver Grey', hex: '#877D73' },
  { code: '647', name: 'Medium Beaver Grey', hex: '#B0A69C' },
  { code: '648', name: 'Light Beaver Grey', hex: '#BCB4AC' },
  { code: '666', name: 'Bright Red', hex: '#E31D42' },
  { code: '676', name: 'Light Old Gold', hex: '#E5CE97' },
  { code: '677', name: 'Very Light Old Gold', hex: '#F5ECCB' },
  { code: '680', name: 'Dark Old Gold', hex: '#BC8D0E' },
  { code: '699', name: 'Green', hex: '#056517' },
  { code: '700', name: 'Bright Green', hex: '#07731B' },
  { code: '701', name: 'Light Green', hex: '#3F8F29' },
  { code: '702', name: 'Kelly Green', hex: '#47A72F' },
  { code: '703', name: 'Chartreuse', hex: '#7BB547' },
  { code: '704', name: 'Bright Chartreuse', hex: '#9ECF34' },
  { code: '712', name: 'Cream', hex: '#FFFBEF' },
  { code: '718', name: 'Plum', hex: '#9C2462' },
  { code: '720', name: 'Dark Orange Spice', hex: '#E55C1F' },
  { code: '721', name: 'Medium Orange Spice', hex: '#F27842' },
  { code: '722', name: 'Light Orange Spice', hex: '#F7976F' },
  { code: '725', name: 'Medium Light Topaz', hex: '#FFC840' },
  { code: '726', name: 'Light Topaz', hex: '#FDD755' },
  { code: '727', name: 'Very Light Topaz', hex: '#FFF1AF' },
  { code: '728', name: 'Topaz', hex: '#E4B468' },
  { code: '729', name: 'Medium Old Gold', hex: '#D0A53E' },
  { code: '730', name: 'Very Dark Olive Green', hex: '#827B30' },
  { code: '731', name: 'Dark Olive Green', hex: '#938B37' },
  { code: '732', name: 'Olive Green', hex: '#948C36' },
  { code: '733', name: 'Medium Olive Green', hex: '#BCB34C' },
  { code: '734', name: 'Light Olive Green', hex: '#C7C077' },
  { code: '738', name: 'Very Light Tan', hex: '#ECCC9E' },
  { code: '739', name: 'Ultra Very Light Tan', hex: '#F8E4C8' },
  { code: '740', name: 'Tangerine', hex: '#FF8B00' },
  { code: '741', name: 'Medium Tangerine', hex: '#FFA32B' },
  { code: '742', name: 'Light Tangerine', hex: '#FFBF57' },
  { code: '743', name: 'Medium Yellow', hex: '#FED376' },
  { code: '744', name: 'Pale Yellow', hex: '#FFE793' },
  { code: '745', name: 'Light Pale Yellow', hex: '#FFE9AD' },
  { code: '746', name: 'Off White', hex: '#FCFCEE' },
  { code: '747', name: 'Very Light Sky Blue', hex: '#E5FCFD' },
  { code: '754', name: 'Light Peach', hex: '#F7CBBF' },
  { code: '758', name: 'Very Light Terra Cotta', hex: '#EEAA9B' },
  { code: '760', name: 'Salmon', hex: '#F5ADAD' },
  { code: '761', name: 'Light Salmon', hex: '#FFC9C9' },
  { code: '762', name: 'Very Light Pearl Grey', hex: '#ECECEC' },
  { code: '772', name: 'Very Light Yellow Green', hex: '#E4ECD4' },
  { code: '775', name: 'Very Light Baby Blue', hex: '#D9EBF1' },
  { code: '776', name: 'Medium Pink', hex: '#FCB0B9' },
  { code: '777', name: 'Very Dark Raspberry', hex: '#913546' },
  { code: '778', name: 'Very Light Antique Mauve', hex: '#DFB3BB' },
  { code: '779', name: 'Dark Cocoa', hex: '#624B45' },
  { code: '780', name: 'Ultra Very Dark Topaz', hex: '#94631A' },
  { code: '781', name: 'Very Dark Topaz', hex: '#A26D20' },
  { code: '782', name: 'Dark Topaz', hex: '#AE7720' },
  { code: '783', name: 'Medium Topaz', hex: '#CE9124' },
  { code: '791', name: 'Very Dark Cornflower Blue', hex: '#464563' },
  { code: '792', name: 'Dark Cornflower Blue', hex: '#555B7B' },
  { code: '793', name: 'Medium Cornflower Blue', hex: '#707DA2' },
  { code: '794', name: 'Light Cornflower Blue', hex: '#8F9CC1' },
  { code: '796', name: 'Dark Royal Blue', hex: '#11416D' },
  { code: '797', name: 'Royal Blue', hex: '#13477D' },
  { code: '798', name: 'Dark Delft Blue', hex: '#466A8E' },
  { code: '799', name: 'Medium Delft Blue', hex: '#748EB6' },
  { code: '800', name: 'Pale Delft Blue', hex: '#C0CCDE' },
  { code: '801', name: 'Dark Coffee Brown', hex: '#653919' },
  { code: '803', name: 'Ultra Very Dark Baby Blue', hex: '#2C597C' },
  { code: '806', name: 'Dark Peacock Blue', hex: '#3D95A5' },
  { code: '807', name: 'Peacock Blue', hex: '#64ABBA' },
  { code: '809', name: 'Delft Blue', hex: '#94A8C6' },
  { code: '813', name: 'Light Blue', hex: '#A1C2D7' },
  { code: '814', name: 'Dark Garnet', hex: '#7B001B' },
  { code: '815', name: 'Medium Garnet', hex: '#87071F' },
  { code: '816', name: 'Garnet', hex: '#970B23' },
  { code: '817', name: 'Very Dark Coral Red', hex: '#BB051F' },
  { code: '818', name: 'Baby Pink', hex: '#FFDFD9' },
  { code: '819', name: 'Light Baby Pink', hex: '#FFEEEB' },
  { code: '820', name: 'Very Dark Royal Blue', hex: '#0E365C' },
  { code: '822', name: 'Light Beige Grey', hex: '#E7E2D3' },
  { code: '823', name: 'Dark Navy Blue', hex: '#213063' },
  { code: '824', name: 'Very Dark Blue', hex: '#396987' },
  { code: '825', name: 'Dark Blue', hex: '#4781A5' },
  { code: '826', name: 'Medium Blue', hex: '#6B9EBF' },
  { code: '827', name: 'Very Light Blue', hex: '#BDDDED' },
  { code: '828', name: 'Ultra Very Light Blue', hex: '#C5E8ED' },
  { code: '829', name: 'Very Dark Golden Olive', hex: '#7E6B42' },
  { code: '830', name: 'Dark Golden Olive', hex: '#8D784B' },
  { code: '831', name: 'Medium Golden Olive', hex: '#AA8F56' },
  { code: '832', name: 'Golden Olive', hex: '#BD9B51' },
  { code: '833', name: 'Light Golden Olive', hex: '#C8AB6C' },
  { code: '834', name: 'Very Light Golden Olive', hex: '#DBBE7F' },
  { code: '838', name: 'Very Dark Beige Brown', hex: '#594937' },
  { code: '839', name: 'Dark Beige Brown', hex: '#675541' },
  { code: '840', name: 'Medium Beige Brown', hex: '#9A7C5C' },
  { code: '841', name: 'Light Beige Brown', hex: '#B69B7E' },
  { code: '842', name: 'Very Light Beige Brown', hex: '#D1BAA1' },
  { code: '844', name: 'Ultra Dark Beaver Grey', hex: '#484848' },
  { code: '869', name: 'Very Dark Hazelnut Brown', hex: '#835E39' },
  { code: '890', name: 'Ultra Dark Pistachio Green', hex: '#174923' },
  { code: '891', name: 'Dark Carnation', hex: '#FF5773' },
  { code: '892', name: 'Medium Carnation', hex: '#FF798C' },
  { code: '893', name: 'Light Carnation', hex: '#FC90A2' },
  { code: '894', name: 'Very Light Carnation', hex: '#FFB2BB' },
  { code: '895', name: 'Very Dark Hunter Green', hex: '#1B5300' },
  { code: '898', name: 'Very Dark Coffee Brown', hex: '#492A13' },
  { code: '899', name: 'Medium Rose', hex: '#F27688' },
  { code: '900', name: 'Dark Burnt Orange', hex: '#D15807' },
  { code: '902', name: 'Very Dark Garnet', hex: '#822637' },
  { code: '904', name: 'Very Dark Parrot Green', hex: '#557822' },
  { code: '905', name: 'Dark Parrot Green', hex: '#628A28' },
  { code: '906', name: 'Medium Parrot Green', hex: '#7FB335' },
  { code: '907', name: 'Light Parrot Green', hex: '#C7E666' },
  { code: '909', name: 'Very Dark Emerald Green', hex: '#156F49' },
  { code: '910', name: 'Dark Emerald Green', hex: '#187E56' },
  { code: '911', name: 'Medium Emerald Green', hex: '#189065' },
  { code: '912', name: 'Light Emerald Green', hex: '#1B9D6B' },
  { code: '913', name: 'Medium Nile Green', hex: '#6DAB77' },
  { code: '915', name: 'Dark Plum', hex: '#820043' },
  { code: '917', name: 'Medium Plum', hex: '#9B1359' },
  { code: '918', name: 'Dark Red Copper', hex: '#82340A' },
  { code: '919', name: 'Red Copper', hex: '#A64510' },
  { code: '920', name: 'Medium Copper', hex: '#AC5414' },
  { code: '921', name: 'Copper', hex: '#C66218' },
  { code: '922', name: 'Light Copper', hex: '#E27323' },
  { code: '924', name: 'Very Dark Grey Green', hex: '#566A6A' },
  { code: '926', name: 'Medium Grey Green', hex: '#98AEAE' },
  { code: '927', name: 'Light Grey Green', hex: '#BDCBCB' },
  { code: '928', name: 'Very Light Grey Green', hex: '#DDE3E3' },
  { code: '930', name: 'Dark Antique Blue', hex: '#455C71' },
  { code: '931', name: 'Medium Antique Blue', hex: '#6A859E' },
  { code: '932', name: 'Light Antique Blue', hex: '#A2B5C6' },
  { code: '934', name: 'Black Avocado Green', hex: '#313919' },
  { code: '935', name: 'Dark Avocado Green', hex: '#424D21' },
  { code: '936', name: 'Very Dark Avocado Green', hex: '#4C5826' },
  { code: '937', name: 'Medium Avocado Green', hex: '#627133' },
  { code: '938', name: 'Ultra Dark Coffee Brown', hex: '#361F0E' },
  { code: '939', name: 'Very Dark Navy Blue', hex: '#1B2853' },
  { code: '943', name: 'Medium Aquamarine', hex: '#3D9384' },
  { code: '945', name: 'Tawny', hex: '#FBD5BB' },
  { code: '946', name: 'Medium Burnt Orange', hex: '#EB6307' },
  { code: '947', name: 'Burnt Orange', hex: '#FF7B4D' },
  { code: '948', name: 'Very Light Peach', hex: '#FEE7DA' },
  { code: '950', name: 'Light Desert Sand', hex: '#EED3C4' },
  { code: '951', name: 'Light Tawny', hex: '#FFE2CF' },
  { code: '954', name: 'Nile Green', hex: '#88BA91' },
  { code: '955', name: 'Light Nile Green', hex: '#A2D6AD' },
  { code: '956', name: 'Geranium', hex: '#FF9191' },
  { code: '957', name: 'Pale Geranium', hex: '#FDB5B5' },
  { code: '958', name: 'Dark Seagreen', hex: '#3EB6A1' },
  { code: '959', name: 'Medium Seagreen', hex: '#59C7B4' },
  { code: '961', name: 'Dark Dusty Rose', hex: '#CF7373' },
  { code: '962', name: 'Medium Dusty Rose', hex: '#E68A8A' },
  { code: '963', name: 'Ultra Very Light Dusty Rose', hex: '#FFD7D7' },
  { code: '964', name: 'Light Seagreen', hex: '#A9E2D8' },
  { code: '966', name: 'Medium Baby Green', hex: '#B9D7C0' },
  { code: '967', name: 'Very Light Apricot', hex: '#FFDED5' },
  { code: '970', name: 'Light Pumpkin', hex: '#F78B13' },
  { code: '971', name: 'Pumpkin', hex: '#F67F00' },
  { code: '972', name: 'Deep Canary', hex: '#FFB515' },
  { code: '973', name: 'Bright Canary', hex: '#FFE300' },
  { code: '975', name: 'Dark Golden Brown', hex: '#914F12' },
  { code: '976', name: 'Medium Golden Brown', hex: '#C28142' },
  { code: '977', name: 'Light Golden Brown', hex: '#DC9C56' },
  { code: '986', name: 'Very Dark Forest Green', hex: '#405230' },
  { code: '987', name: 'Dark Forest Green', hex: '#587141' },
  { code: '988', name: 'Medium Forest Green', hex: '#738B5B' },
  { code: '989', name: 'Forest Green', hex: '#8DA675' },
  { code: '991', name: 'Dark Aquamarine', hex: '#477B6E' },
  { code: '992', name: 'Light Aquamarine', hex: '#6FAE9F' },
  { code: '993', name: 'Very Light Aquamarine', hex: '#90C0B4' },
  { code: '995', name: 'Dark Electric Blue', hex: '#2696B6' },
  { code: '996', name: 'Medium Electric Blue', hex: '#30C2EC' },
  { code: '3011', name: 'Dark Khaki Green', hex: '#898A58' },
  { code: '3012', name: 'Medium Khaki Green', hex: '#A6A75D' },
  { code: '3013', name: 'Light Khaki Green', hex: '#B9B982' },
  { code: '3021', name: 'Very Dark Brown Grey', hex: '#4F4B41' },
  { code: '3022', name: 'Medium Brown Grey', hex: '#8E9078' },
  { code: '3023', name: 'Light Brown Grey', hex: '#B1AA97' },
  { code: '3024', name: 'Very Light Brown Grey', hex: '#EBEAE6' },
  { code: '3031', name: 'Very Dark Mocha Brown', hex: '#4B3C2A' },
  { code: '3032', name: 'Medium Mocha Brown', hex: '#B39F8B' },
  { code: '3033', name: 'Very Light Mocha Brown', hex: '#E3D8CC' },
  { code: '3041', name: 'Medium Antique Violet', hex: '#956F7C' },
  { code: '3042', name: 'Light Antique Violet', hex: '#B79DA7' },
  { code: '3045', name: 'Dark Yellow Beige', hex: '#BC966A' },
  { code: '3046', name: 'Medium Yellow Beige', hex: '#D8BC9A' },
  { code: '3047', name: 'Light Yellow Beige', hex: '#E7D6C1' },
  { code: '3051', name: 'Dark Green Grey', hex: '#5F6648' },
  { code: '3052', name: 'Medium Green Grey', hex: '#889268' },
  { code: '3053', name: 'Green Grey', hex: '#9CA482' },
  { code: '3064', name: 'Desert Sand', hex: '#C48E70' },
  { code: '3072', name: 'Very Light Beaver Grey', hex: '#E6E8E8' },
  { code: '3078', name: 'Very Light Golden Yellow', hex: '#FDF9CD' },
  { code: '3325', name: 'Light Baby Blue', hex: '#B8D2E6' },
  { code: '3326', name: 'Light Rose', hex: '#FBADB4' },
  { code: '3328', name: 'Dark Salmon', hex: '#E36D6D' },
  { code: '3340', name: 'Medium Apricot', hex: '#FF836F' },
  { code: '3341', name: 'Apricot', hex: '#FCAB98' },
  { code: '3345', name: 'Dark Hunter Green', hex: '#1B5915' },
  { code: '3346', name: 'Hunter Green', hex: '#406A3A' },
  { code: '3347', name: 'Medium Yellow Green', hex: '#71935C' },
  { code: '3348', name: 'Light Yellow Green', hex: '#CCD9B1' },
  { code: '3350', name: 'Ultra Dark Dusty Rose', hex: '#BC4365' },
  { code: '3354', name: 'Light Dusty Rose', hex: '#E4A6AC' },
  { code: '3362', name: 'Dark Pine Green', hex: '#5E6B47' },
  { code: '3363', name: 'Medium Pine Green', hex: '#728256' },
  { code: '3364', name: 'Pine Green', hex: '#83975F' },
  { code: '3371', name: 'Black Brown', hex: '#1E1108' },
  { code: '3607', name: 'Light Plum', hex: '#C54989' },
  { code: '3608', name: 'Very Light Plum', hex: '#EA9CC4' },
  { code: '3609', name: 'Ultra Light Plum', hex: '#F4AED7' },
  { code: '3685', name: 'Very Dark Mauve', hex: '#881531' },
  { code: '3687', name: 'Mauve', hex: '#C96B70' },
  { code: '3688', name: 'Medium Mauve', hex: '#E7A9AC' },
  { code: '3689', name: 'Light Mauve', hex: '#FBBFC2' },
  { code: '3705', name: 'Dark Melon', hex: '#FF7992' },
  { code: '3706', name: 'Medium Melon', hex: '#FFADBC' },
  { code: '3708', name: 'Light Melon', hex: '#FFCBD5' },
  { code: '3712', name: 'Medium Salmon', hex: '#F18787' },
  { code: '3713', name: 'Very Light Salmon', hex: '#FFE2E2' },
  { code: '3716', name: 'Very Light Dusty Rose', hex: '#FFBTCD'.replace('BT', 'B5') },
  { code: '3721', name: 'Dark Shell Pink', hex: '#A14B51' },
  { code: '3722', name: 'Medium Shell Pink', hex: '#BC6C64' },
  { code: '3726', name: 'Dark Antique Mauve', hex: '#9F5966' },
  { code: '3727', name: 'Light Antique Mauve', hex: '#DBA9B2' },
  { code: '3731', name: 'Very Dark Dusty Rose', hex: '#DA6783' },
  { code: '3733', name: 'Dusty Rose', hex: '#E8879B' },
  { code: '3740', name: 'Dark Antique Violet', hex: '#785762' },
  { code: '3743', name: 'Very Light Antique Violet', hex: '#D7CBD3' },
  { code: '3746', name: 'Dark Blue Violet', hex: '#776B98' },
  { code: '3747', name: 'Very Light Blue Violet', hex: '#D3D7ED' },
  { code: '3750', name: 'Very Dark Antique Blue', hex: '#384C5E' },
  { code: '3752', name: 'Very Light Antique Blue', hex: '#C7D1DB' },
  { code: '3753', name: 'Ultra Very Light Antique Blue', hex: '#DBE2E9' },
  { code: '3755', name: 'Baby Blue', hex: '#93B4CE' },
  { code: '3756', name: 'Ultra Very Light Baby Blue', hex: '#EEFCFC' },
  { code: '3760', name: 'Medium Wedgewood', hex: '#3E85A2' },
  { code: '3761', name: 'Light Sky Blue', hex: '#ACD8E2' },
  { code: '3765', name: 'Very Dark Peacock Blue', hex: '#347F8C' },
  { code: '3766', name: 'Light Peacock Blue', hex: '#99CFD9' },
  { code: '3768', name: 'Dark Grey Green', hex: '#65797A' },
  { code: '3770', name: 'Very Light Tawny', hex: '#FFEEE3' },
  { code: '3771', name: 'Ultra Very Light Terra Cotta', hex: '#F4BBA9' },
  { code: '3772', name: 'Very Dark Desert Sand', hex: '#A06C50' },
  { code: '3773', name: 'Medium Desert Sand', hex: '#D0997A' },
  { code: '3774', name: 'Very Light Desert Sand', hex: '#F3E1D7' },
  { code: '3776', name: 'Light Mahogany', hex: '#CF7939' },
  { code: '3777', name: 'Very Dark Terra Cotta', hex: '#863022' },
  { code: '3778', name: 'Light Terra Cotta', hex: '#D98978' },
  { code: '3779', name: 'Ultra Very Light Terra Cotta', hex: '#F8CAC8' },
  { code: '3781', name: 'Dark Mocha Brown', hex: '#6B5743' },
  { code: '3782', name: 'Light Mocha Brown', hex: '#D2BCA6' },
  { code: '3787', name: 'Dark Brown Grey', hex: '#625D50' },
  { code: '3790', name: 'Ultra Dark Beige Grey', hex: '#7F6A55' },
  { code: '3799', name: 'Very Dark Pewter Grey', hex: '#424242' },
  { code: '3801', name: 'Very Dark Melon', hex: '#E74967' },
  { code: '3802', name: 'Very Dark Antique Mauve', hex: '#714149' },
  { code: '3803', name: 'Dark Mauve', hex: '#AB3357' },
  { code: '3804', name: 'Dark Cyclamen Pink', hex: '#E02876' },
  { code: '3805', name: 'Cyclamen Pink', hex: '#F3478B' },
  { code: '3806', name: 'Light Cyclamen Pink', hex: '#FF8CAE' },
  { code: '3807', name: 'Cornflower Blue', hex: '#60678C' },
  { code: '3808', name: 'Ultra Very Dark Turquoise', hex: '#366970' },
  { code: '3809', name: 'Very Dark Turquoise', hex: '#3F7C85' },
  { code: '3810', name: 'Dark Turquoise', hex: '#488E9A' },
  { code: '3811', name: 'Very Light Turquoise', hex: '#BCE3E6' },
  { code: '3812', name: 'Very Dark Seagreen', hex: '#2F8C84' },
  { code: '3813', name: 'Light Blue Green', hex: '#B2D4BD' },
  { code: '3814', name: 'Aquamarine', hex: '#508B7D' },
  { code: '3815', name: 'Dark Celadon Green', hex: '#477759' },
  { code: '3816', name: 'Celadon Green', hex: '#65A57D' },
  { code: '3817', name: 'Light Celadon Green', hex: '#99C3A9' },
  { code: '3818', name: 'Ultra Very Dark Emerald Green', hex: '#115A3B' },
  { code: '3819', name: 'Light Moss Green', hex: '#E0E868' },
  { code: '3820', name: 'Dark Straw', hex: '#DFB65F' },
  { code: '3821', name: 'Straw', hex: '#F3CE75' },
  { code: '3822', name: 'Light Straw', hex: '#F6DC98' },
  { code: '3823', name: 'Ultra Pale Yellow', hex: '#FFFDE3' },
  { code: '3824', name: 'Light Apricot', hex: '#FECDC2' },
  { code: '3825', name: 'Pale Pumpkin', hex: '#FDBD96' },
  { code: '3826', name: 'Golden Brown', hex: '#AD7239' },
  { code: '3827', name: 'Pale Golden Brown', hex: '#F7BB77' },
  { code: '3828', name: 'Hazelnut Brown', hex: '#B78B61' },
  { code: '3829', name: 'Very Dark Old Gold', hex: '#A98204' },
  { code: '3830', name: 'Terra Cotta', hex: '#BC5544' },
  { code: '3831', name: 'Dark Raspberry', hex: '#B32F48' },
  { code: '3832', name: 'Medium Raspberry', hex: '#DB556E' },
  { code: '3833', name: 'Light Raspberry', hex: '#EA8699' },
  { code: '3834', name: 'Dark Grape', hex: '#72375D' },
  { code: '3835', name: 'Medium Grape', hex: '#946083' },
  { code: '3836', name: 'Light Grape', hex: '#BA91AA' },
  { code: '3837', name: 'Ultra Dark Lavender', hex: '#6C3A6E' },
  { code: '3838', name: 'Dark Lavender Blue', hex: '#5C7294' },
  { code: '3839', name: 'Medium Lavender Blue', hex: '#7B8EB8' },
  { code: '3840', name: 'Light Lavender Blue', hex: '#B0C0DA' },
  { code: '3841', name: 'Pale Baby Blue', hex: '#CDDFED' },
  { code: '3842', name: 'Very Dark Wedgewood', hex: '#32667C' },
  { code: '3843', name: 'Electric Blue', hex: '#14AAD0' },
  { code: '3844', name: 'Dark Bright Turquoise', hex: '#12AEBA' },
  { code: '3845', name: 'Medium Bright Turquoise', hex: '#04C4CA' },
  { code: '3846', name: 'Light Bright Turquoise', hex: '#06E3E6' },
  { code: '3847', name: 'Dark Teal Green', hex: '#347D75' },
  { code: '3848', name: 'Medium Teal Green', hex: '#559392' },
  { code: '3849', name: 'Light Teal Green', hex: '#52B3A4' },
  { code: '3850', name: 'Dark Bright Green', hex: '#378477' },
  { code: '3851', name: 'Light Bright Green', hex: '#49B3A1' },
  { code: '3852', name: 'Very Dark Straw', hex: '#CD9D37' },
  { code: '3853', name: 'Dark Autumn Gold', hex: '#F29746' },
  { code: '3854', name: 'Medium Autumn Gold', hex: '#F2AF68' },
  { code: '3855', name: 'Light Autumn Gold', hex: '#FAD396' },
  { code: '3856', name: 'Ultra Very Light Mahogany', hex: '#FFD3B5' },
  { code: '3857', name: 'Dark Rosewood', hex: '#68251A' },
  { code: '3858', name: 'Medium Rosewood', hex: '#964A3F' },
  { code: '3859', name: 'Light Rosewood', hex: '#BA8B7C' },
  { code: '3860', name: 'Cocoa', hex: '#7D5D57' },
  { code: '3861', name: 'Light Cocoa', hex: '#A68881' },
  { code: '3862', name: 'Dark Mocha Beige', hex: '#8A6E4E' },
  { code: '3863', name: 'Medium Mocha Beige', hex: '#A4835C' },
  { code: '3864', name: 'Light Mocha Beige', hex: '#CBB69C' },
  { code: '3865', name: 'Winter White', hex: '#F9F7F1' },
  { code: '3866', name: 'Ultra Very Light Mocha Brown', hex: '#FAF6F0' },
];

export const DMC_PALETTE: DmcColor[] = RAW_DMC_CATALOG.map((spec) => {
  const [r, g, b] = hexToRgb(spec.hex);
  const [labL, labA, labB] = rgbToLab(r, g, b);
  return {
    ...spec,
    r,
    g,
    b,
    labL,
    labA,
    labB,
  };
});

/**
 * Unambiguous printable single-character symbols rendered cleanly on Canvas, PNG, HTML Legend, and jsPDF.
 */
export const CHART_SYMBOLS: readonly string[] = [
  '#', '+', '*', '%', '@', '&', '$', '=', '?', '~', '^', ':', ';',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'M', 'N', 'P',
  'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  '2', '3', '4', '5', '6', '7', '8', '9',
  'a', 'b', 'd', 'e', 'f', 'g', 'h', 'k', 'm', 'n', 'p', 'q', 'r', 't', 'y',
  '§', '¥', '¢', '£', '×', '÷', '±',
];

export const MAX_SUPPORTED_COLORS = CHART_SYMBOLS.length; // 66 distinct symbols

export const STITCHES_PER_SKEIN = 1500; // Conservative ~8m 6-strand skein @ 2 strands on 14-ct Aida

export const AIDA_COUNTS = [14, 16, 18] as const;

export interface AidaDimensions {
  aidaCount: 14 | 16 | 18;
  widthInches: number;
  heightInches: number;
  widthCm: number;
  heightCm: number;
}

export interface ThreadListEntry {
  symbol: string;
  color: DmcColor;
  stitchCount: number;
  skeins: number;
  sharePct: number;
}

export interface CrossStitchPatternResult {
  width: number;
  height: number;
  totalStitches: number;
  maxColorsRequested: number;
  cells: DmcColor[];
  threadList: ThreadListEntry[];
  symbolByCode: Record<string, string>;
  aidaSizes: AidaDimensions[];
}

export function findNearestDmcColor(
  r: number,
  g: number,
  b: number,
  palette: DmcColor[] = DMC_PALETTE
): DmcColor {
  const [labL, labA, labB] = rgbToLab(r, g, b);
  let best = palette[0];
  let bestDistSq = Infinity;

  for (let i = 0; i < palette.length; i++) {
    const c = palette[i];
    const dL = labL - c.labL;
    const dA = labA - c.labA;
    const dB = labB - c.labB;
    const distSq = dL * dL + dA * dA + dB * dB;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = c;
    }
  }
  return best;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Selects up to `maxColors` distinct DMC colours balancing pixel frequency and perceptual distinctness
 * so vivid highlights/outlines stay preserved even under tighter colour limits.
 */
function pickReducedDmcSubPalette(
  initialCounts: Map<string, { color: DmcColor; count: number }>,
  maxColors: number
): DmcColor[] {
  const entries = Array.from(initialCounts.values());
  if (entries.length <= maxColors) {
    return entries.map((e) => e.color);
  }

  // Sort by count desc to seed the dominant color first
  entries.sort((a, b) => b.count - a.count);
  const chosen: DmcColor[] = [entries[0].color];
  const used = new Set<string>([entries[0].color.code]);

  while (chosen.length < maxColors && chosen.length < entries.length) {
    let bestIdx = -1;
    let bestScore = -1;

    for (let i = 0; i < entries.length; i++) {
      const candidate = entries[i];
      if (used.has(candidate.color.code)) continue;

      let minLabDist = Infinity;
      for (let j = 0; j < chosen.length; j++) {
        const picked = chosen[j];
        const dL = candidate.color.labL - picked.labL;
        const dA = candidate.color.labA - picked.labA;
        const dB = candidate.color.labB - picked.labB;
        const dist = Math.sqrt(dL * dL + dA * dA + dB * dB);
        if (dist < minLabDist) minLabDist = dist;
      }

      const score = Math.pow(candidate.count, 0.55) * Math.pow(Math.max(1, minLabDist), 0.9);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    const winner = entries[bestIdx].color;
    chosen.push(winner);
    used.add(winner.code);
  }

  return chosen;
}

export function computeAidaSizes(width: number, height: number): AidaDimensions[] {
  return AIDA_COUNTS.map((aidaCount) => {
    const widthInches = width / aidaCount;
    const heightInches = height / aidaCount;
    return {
      aidaCount,
      widthInches,
      heightInches,
      widthCm: widthInches * 2.54,
      heightCm: heightInches * 2.54,
    };
  });
}

/**
 * Converts RGBA pixels (width * height * 4) to a counted DMC cross-stitch pattern
 * enforcing <= maxColors and guaranteeing symbol <-> legend 1:1 and stitch sum === width * height.
 */
export function convertRgbaToCrossStitchPattern(
  rgba: Uint8ClampedArray | number[],
  width: number,
  height: number,
  options?: {
    maxColors?: number;
    dithering?: boolean;
    backdropRgb?: [number, number, number];
  }
): CrossStitchPatternResult {
  const maxColors = Math.max(2, Math.min(MAX_SUPPORTED_COLORS, options?.maxColors ?? 24));
  const dithering = options?.dithering ?? false;
  const backdrop = options?.backdropRgb ?? [255, 255, 255];

  const totalStitches = width * height;
  const work = new Float32Array(totalStitches * 3);

  for (let i = 0; i < totalStitches; i++) {
    const pIdx = i * 4;
    const alpha = rgba[pIdx + 3] / 255;
    work[i * 3] = rgba[pIdx] * alpha + backdrop[0] * (1 - alpha);
    work[i * 3 + 1] = rgba[pIdx + 1] * alpha + backdrop[1] * (1 - alpha);
    work[i * 3 + 2] = rgba[pIdx + 2] * alpha + backdrop[2] * (1 - alpha);
  }

  // Pass 1: find nearest DMC color across all 489 solid DMC shades
  const initialCounts = new Map<string, { color: DmcColor; count: number }>();
  for (let i = 0; i < totalStitches; i++) {
    const r = clampByte(work[i * 3]);
    const g = clampByte(work[i * 3 + 1]);
    const b = clampByte(work[i * 3 + 2]);
    const matched = findNearestDmcColor(r, g, b, DMC_PALETTE);
    const prev = initialCounts.get(matched.code);
    if (prev) {
      prev.count += 1;
    } else {
      initialCounts.set(matched.code, { color: matched, count: 1 });
    }
  }

  const subPalette = pickReducedDmcSubPalette(initialCounts, maxColors);

  // Pass 2: quantize all stitches to the pruned DMC sub-palette (with optional dithering)
  const cells: DmcColor[] = new Array(totalStitches);
  const finalCounts = new Map<string, { color: DmcColor; count: number }>();

  const diffuse = (nx: number, ny: number, er: number, eg: number, eb: number, weight: number) => {
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
    const idx = (ny * width + nx) * 3;
    work[idx] = clampByte(work[idx] + er * weight);
    work[idx + 1] = clampByte(work[idx + 1] + eg * weight);
    work[idx + 2] = clampByte(work[idx + 2] + eb * weight);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const r = clampByte(work[i * 3]);
      const g = clampByte(work[i * 3 + 1]);
      const b = clampByte(work[i * 3 + 2]);

      const chosen = findNearestDmcColor(r, g, b, subPalette);
      cells[i] = chosen;

      const existing = finalCounts.get(chosen.code);
      if (existing) {
        existing.count += 1;
      } else {
        finalCounts.set(chosen.code, { color: chosen, count: 1 });
      }

      if (dithering) {
        const er = r - chosen.r;
        const eg = g - chosen.g;
        const eb = b - chosen.b;
        diffuse(x + 1, y, er, eg, eb, 7 / 16);
        diffuse(x - 1, y + 1, er, eg, eb, 3 / 16);
        diffuse(x, y + 1, er, eg, eb, 5 / 16);
        diffuse(x + 1, y + 1, er, eg, eb, 1 / 16);
      }
    }
  }

  const sorted = Array.from(finalCounts.values()).sort(
    (a, b) => b.count - a.count || a.color.code.localeCompare(b.color.code)
  );

  const symbolByCode: Record<string, string> = {};
  const threadList: ThreadListEntry[] = sorted.map((item, idx) => {
    const symbol = CHART_SYMBOLS[idx % CHART_SYMBOLS.length];
    symbolByCode[item.color.code] = symbol;
    return {
      symbol,
      color: item.color,
      stitchCount: item.count,
      skeins: Math.max(1, Math.ceil(item.count / STITCHES_PER_SKEIN)),
      sharePct: (item.count / Math.max(1, totalStitches)) * 100,
    };
  });

  return {
    width,
    height,
    totalStitches,
    maxColorsRequested: maxColors,
    cells,
    threadList,
    symbolByCode,
    aidaSizes: computeAidaSizes(width, height),
  };
}
