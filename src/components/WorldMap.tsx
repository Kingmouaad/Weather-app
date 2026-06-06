import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useFetcher, useNavigate } from "react-router";
import { Loader } from "lucide-react";
import { weatherCodeToImage, weatherCodeToLabel } from "../utils/weather";
import { feature } from "topojson-client";
import { geoEquirectangular, geoPath } from "d3-geo";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Feature, Geometry } from "geojson";

/* ═══════════════════════════════════════════════════════════════════════════
   WorldMap — Interactive SVG World Map  ·  React + d3-geo + TopoJSON
   ═══════════════════════════════════════════════════════════════════════════

   USAGE
   ─────────────────────────────────────────────────────────────────────────
   import { WorldMap } from './WorldMap';

   <WorldMap
     onCountryClick={(country) => console.log(country)}
   />

   Single-select: clicking a country selects it (and deselects any previous).
   Clicking the same country again deselects it.
   ═══════════════════════════════════════════════════════════════════════════ */

// ─── Data source ────────────────────────────────────────────────────────────
const WORLD_TOPO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// ─── Projection setup ──────────────────────────────────────────────────────
const MAP_WIDTH = 960;
const MAP_HEIGHT = 500;

// ─── Full country dataset ───────────────────────────────────────────────────
// Maps ISO 3166-1 numeric code → full country metadata
export interface CountryInfo {
  name: string;
  region: string;
  callingCode: string;
  iso2: string;
  iso3: string;
  timezone: string;
}

const COUNTRIES_DATA: Record<string, CountryInfo> = {
  "004": { name: "Afghanistan", region: "Asia", callingCode: "+93", iso2: "AF", iso3: "AFG", timezone: "UTC+4:30" },
  "008": { name: "Albania", region: "Europe", callingCode: "+355", iso2: "AL", iso3: "ALB", timezone: "UTC+1 / UTC+2 (DST)" },
  "012": { name: "Algeria", region: "Africa", callingCode: "+213", iso2: "DZ", iso3: "DZA", timezone: "UTC+1" },
  "020": { name: "Andorra", region: "Europe", callingCode: "+376", iso2: "AD", iso3: "AND", timezone: "UTC+1 / UTC+2 (DST)" },
  "024": { name: "Angola", region: "Africa", callingCode: "+244", iso2: "AO", iso3: "AGO", timezone: "UTC+1" },
  "028": { name: "Antigua and Barbuda", region: "North America", callingCode: "+1-268", iso2: "AG", iso3: "ATG", timezone: "UTC−4" },
  "032": { name: "Argentina", region: "South America", callingCode: "+54", iso2: "AR", iso3: "ARG", timezone: "UTC−3" },
  "051": { name: "Armenia", region: "Asia", callingCode: "+374", iso2: "AM", iso3: "ARM", timezone: "UTC+4" },
  "036": { name: "Australia", region: "Oceania", callingCode: "+61", iso2: "AU", iso3: "AUS", timezone: "UTC+8 to UTC+11" },
  "040": { name: "Austria", region: "Europe", callingCode: "+43", iso2: "AT", iso3: "AUT", timezone: "UTC+1 / UTC+2 (DST)" },
  "031": { name: "Azerbaijan", region: "Asia", callingCode: "+994", iso2: "AZ", iso3: "AZE", timezone: "UTC+4" },
  "044": { name: "Bahamas", region: "North America", callingCode: "+1-242", iso2: "BS", iso3: "BHS", timezone: "UTC−5 / UTC−4 (DST)" },
  "048": { name: "Bahrain", region: "Middle East", callingCode: "+973", iso2: "BH", iso3: "BHR", timezone: "UTC+3" },
  "050": { name: "Bangladesh", region: "Asia", callingCode: "+880", iso2: "BD", iso3: "BGD", timezone: "UTC+6" },
  "052": { name: "Barbados", region: "North America", callingCode: "+1-246", iso2: "BB", iso3: "BRB", timezone: "UTC−4" },
  "112": { name: "Belarus", region: "Europe", callingCode: "+375", iso2: "BY", iso3: "BLR", timezone: "UTC+3" },
  "056": { name: "Belgium", region: "Europe", callingCode: "+32", iso2: "BE", iso3: "BEL", timezone: "UTC+1 / UTC+2 (DST)" },
  "084": { name: "Belize", region: "North America", callingCode: "+501", iso2: "BZ", iso3: "BLZ", timezone: "UTC−6" },
  "204": { name: "Benin", region: "Africa", callingCode: "+229", iso2: "BJ", iso3: "BEN", timezone: "UTC+1" },
  "064": { name: "Bhutan", region: "Asia", callingCode: "+975", iso2: "BT", iso3: "BTN", timezone: "UTC+6" },
  "068": { name: "Bolivia", region: "South America", callingCode: "+591", iso2: "BO", iso3: "BOL", timezone: "UTC−4" },
  "070": { name: "Bosnia and Herzegovina", region: "Europe", callingCode: "+387", iso2: "BA", iso3: "BIH", timezone: "UTC+1 / UTC+2 (DST)" },
  "072": { name: "Botswana", region: "Africa", callingCode: "+267", iso2: "BW", iso3: "BWA", timezone: "UTC+2" },
  "076": { name: "Brazil", region: "South America", callingCode: "+55", iso2: "BR", iso3: "BRA", timezone: "UTC−5 to UTC−2" },
  "096": { name: "Brunei", region: "Asia", callingCode: "+673", iso2: "BN", iso3: "BRN", timezone: "UTC+8" },
  "100": { name: "Bulgaria", region: "Europe", callingCode: "+359", iso2: "BG", iso3: "BGR", timezone: "UTC+2 / UTC+3 (DST)" },
  "854": { name: "Burkina Faso", region: "Africa", callingCode: "+226", iso2: "BF", iso3: "BFA", timezone: "UTC" },
  "108": { name: "Burundi", region: "Africa", callingCode: "+257", iso2: "BI", iso3: "BDI", timezone: "UTC+2" },
  "132": { name: "Cabo Verde", region: "Africa", callingCode: "+238", iso2: "CV", iso3: "CPV", timezone: "UTC−1" },
  "116": { name: "Cambodia", region: "Asia", callingCode: "+855", iso2: "KH", iso3: "KHM", timezone: "UTC+7" },
  "120": { name: "Cameroon", region: "Africa", callingCode: "+237", iso2: "CM", iso3: "CMR", timezone: "UTC+1" },
  "124": { name: "Canada", region: "North America", callingCode: "+1", iso2: "CA", iso3: "CAN", timezone: "UTC−8 to UTC−3:30" },
  "140": { name: "Central African Republic", region: "Africa", callingCode: "+236", iso2: "CF", iso3: "CAF", timezone: "UTC+1" },
  "148": { name: "Chad", region: "Africa", callingCode: "+235", iso2: "TD", iso3: "TCD", timezone: "UTC+1" },
  "152": { name: "Chile", region: "South America", callingCode: "+56", iso2: "CL", iso3: "CHL", timezone: "UTC−6 to UTC−3" },
  "156": { name: "China", region: "Asia", callingCode: "+86", iso2: "CN", iso3: "CHN", timezone: "UTC+8" },
  "170": { name: "Colombia", region: "South America", callingCode: "+57", iso2: "CO", iso3: "COL", timezone: "UTC−5" },
  "174": { name: "Comoros", region: "Africa", callingCode: "+269", iso2: "KM", iso3: "COM", timezone: "UTC+3" },
  "178": { name: "Congo", region: "Africa", callingCode: "+242", iso2: "CG", iso3: "COG", timezone: "UTC+1" },
  "188": { name: "Costa Rica", region: "North America", callingCode: "+506", iso2: "CR", iso3: "CRI", timezone: "UTC−6" },
  "384": { name: "Côte d'Ivoire", region: "Africa", callingCode: "+225", iso2: "CI", iso3: "CIV", timezone: "UTC" },
  "191": { name: "Croatia", region: "Europe", callingCode: "+385", iso2: "HR", iso3: "HRV", timezone: "UTC+1 / UTC+2 (DST)" },
  "192": { name: "Cuba", region: "North America", callingCode: "+53", iso2: "CU", iso3: "CUB", timezone: "UTC−5 / UTC−4 (DST)" },
  "196": { name: "Cyprus", region: "Asia", callingCode: "+357", iso2: "CY", iso3: "CYP", timezone: "UTC+2 / UTC+3 (DST)" },
  "203": { name: "Czech Republic", region: "Europe", callingCode: "+420", iso2: "CZ", iso3: "CZE", timezone: "UTC+1 / UTC+2 (DST)" },
  "180": { name: "Democratic Republic of the Congo", region: "Africa", callingCode: "+243", iso2: "CD", iso3: "COD", timezone: "UTC+1 to UTC+2" },
  "208": { name: "Denmark", region: "Europe", callingCode: "+45", iso2: "DK", iso3: "DNK", timezone: "UTC+1 / UTC+2 (DST)" },
  "262": { name: "Djibouti", region: "Africa", callingCode: "+253", iso2: "DJ", iso3: "DJI", timezone: "UTC+3" },
  "212": { name: "Dominica", region: "North America", callingCode: "+1-767", iso2: "DM", iso3: "DMA", timezone: "UTC−4" },
  "214": { name: "Dominican Republic", region: "North America", callingCode: "+1-809", iso2: "DO", iso3: "DOM", timezone: "UTC−4" },
  "218": { name: "Ecuador", region: "South America", callingCode: "+593", iso2: "EC", iso3: "ECU", timezone: "UTC−5" },
  "818": { name: "Egypt", region: "Africa", callingCode: "+20", iso2: "EG", iso3: "EGY", timezone: "UTC+2" },
  "222": { name: "El Salvador", region: "North America", callingCode: "+503", iso2: "SV", iso3: "SLV", timezone: "UTC−6" },
  "226": { name: "Equatorial Guinea", region: "Africa", callingCode: "+240", iso2: "GQ", iso3: "GNQ", timezone: "UTC+1" },
  "232": { name: "Eritrea", region: "Africa", callingCode: "+291", iso2: "ER", iso3: "ERI", timezone: "UTC+3" },
  "233": { name: "Estonia", region: "Europe", callingCode: "+372", iso2: "EE", iso3: "EST", timezone: "UTC+2 / UTC+3 (DST)" },
  "748": { name: "Eswatini", region: "Africa", callingCode: "+268", iso2: "SZ", iso3: "SWZ", timezone: "UTC+2" },
  "231": { name: "Ethiopia", region: "Africa", callingCode: "+251", iso2: "ET", iso3: "ETH", timezone: "UTC+3" },
  "242": { name: "Fiji", region: "Oceania", callingCode: "+679", iso2: "FJ", iso3: "FJI", timezone: "UTC+12" },
  "246": { name: "Finland", region: "Europe", callingCode: "+358", iso2: "FI", iso3: "FIN", timezone: "UTC+2 / UTC+3 (DST)" },
  "250": { name: "France", region: "Europe", callingCode: "+33", iso2: "FR", iso3: "FRA", timezone: "UTC+1 / UTC+2 (DST)" },
  "266": { name: "Gabon", region: "Africa", callingCode: "+241", iso2: "GA", iso3: "GAB", timezone: "UTC+1" },
  "270": { name: "Gambia", region: "Africa", callingCode: "+220", iso2: "GM", iso3: "GMB", timezone: "UTC" },
  "268": { name: "Georgia", region: "Asia", callingCode: "+995", iso2: "GE", iso3: "GEO", timezone: "UTC+4" },
  "276": { name: "Germany", region: "Europe", callingCode: "+49", iso2: "DE", iso3: "DEU", timezone: "UTC+1 / UTC+2 (DST)" },
  "288": { name: "Ghana", region: "Africa", callingCode: "+233", iso2: "GH", iso3: "GHA", timezone: "UTC" },
  "300": { name: "Greece", region: "Europe", callingCode: "+30", iso2: "GR", iso3: "GRC", timezone: "UTC+2 / UTC+3 (DST)" },
  "308": { name: "Grenada", region: "North America", callingCode: "+1-473", iso2: "GD", iso3: "GRD", timezone: "UTC−4" },
  "320": { name: "Guatemala", region: "North America", callingCode: "+502", iso2: "GT", iso3: "GTM", timezone: "UTC−6" },
  "324": { name: "Guinea", region: "Africa", callingCode: "+224", iso2: "GN", iso3: "GIN", timezone: "UTC" },
  "624": { name: "Guinea-Bissau", region: "Africa", callingCode: "+245", iso2: "GW", iso3: "GNB", timezone: "UTC" },
  "328": { name: "Guyana", region: "South America", callingCode: "+592", iso2: "GY", iso3: "GUY", timezone: "UTC−4" },
  "332": { name: "Haiti", region: "North America", callingCode: "+509", iso2: "HT", iso3: "HTI", timezone: "UTC−5 / UTC−4 (DST)" },
  "336": { name: "Holy See", region: "Europe", callingCode: "+39", iso2: "VA", iso3: "VAT", timezone: "UTC+1 / UTC+2 (DST)" },
  "340": { name: "Honduras", region: "North America", callingCode: "+504", iso2: "HN", iso3: "HND", timezone: "UTC−6" },
  "348": { name: "Hungary", region: "Europe", callingCode: "+36", iso2: "HU", iso3: "HUN", timezone: "UTC+1 / UTC+2 (DST)" },
  "352": { name: "Iceland", region: "Europe", callingCode: "+354", iso2: "IS", iso3: "ISL", timezone: "UTC" },
  "356": { name: "India", region: "Asia", callingCode: "+91", iso2: "IN", iso3: "IND", timezone: "UTC+5:30" },
  "360": { name: "Indonesia", region: "Asia", callingCode: "+62", iso2: "ID", iso3: "IDN", timezone: "UTC+7 to UTC+9" },
  "364": { name: "Iran", region: "Middle East", callingCode: "+98", iso2: "IR", iso3: "IRN", timezone: "UTC+3:30" },
  "368": { name: "Iraq", region: "Middle East", callingCode: "+964", iso2: "IQ", iso3: "IRQ", timezone: "UTC+3" },
  "372": { name: "Ireland", region: "Europe", callingCode: "+353", iso2: "IE", iso3: "IRL", timezone: "UTC / UTC+1 (DST)" },
  "376": { name: "Israel", region: "Middle East", callingCode: "+972", iso2: "IL", iso3: "ISR", timezone: "UTC+2 / UTC+3 (DST)" },
  "380": { name: "Italy", region: "Europe", callingCode: "+39", iso2: "IT", iso3: "ITA", timezone: "UTC+1 / UTC+2 (DST)" },
  "388": { name: "Jamaica", region: "North America", callingCode: "+1-876", iso2: "JM", iso3: "JAM", timezone: "UTC−5" },
  "392": { name: "Japan", region: "Asia", callingCode: "+81", iso2: "JP", iso3: "JPN", timezone: "UTC+9" },
  "400": { name: "Jordan", region: "Middle East", callingCode: "+962", iso2: "JO", iso3: "JOR", timezone: "UTC+2 / UTC+3 (DST)" },
  "398": { name: "Kazakhstan", region: "Asia", callingCode: "+7", iso2: "KZ", iso3: "KAZ", timezone: "UTC+5 to UTC+6" },
  "404": { name: "Kenya", region: "Africa", callingCode: "+254", iso2: "KE", iso3: "KEN", timezone: "UTC+3" },
  "296": { name: "Kiribati", region: "Oceania", callingCode: "+686", iso2: "KI", iso3: "KIR", timezone: "UTC+12 to UTC+14" },
  "408": { name: "North Korea", region: "Asia", callingCode: "+850", iso2: "KP", iso3: "PRK", timezone: "UTC+9" },
  "410": { name: "South Korea", region: "Asia", callingCode: "+82", iso2: "KR", iso3: "KOR", timezone: "UTC+9" },
  "414": { name: "Kuwait", region: "Middle East", callingCode: "+965", iso2: "KW", iso3: "KWT", timezone: "UTC+3" },
  "417": { name: "Kyrgyzstan", region: "Asia", callingCode: "+996", iso2: "KG", iso3: "KGZ", timezone: "UTC+6" },
  "418": { name: "Laos", region: "Asia", callingCode: "+856", iso2: "LA", iso3: "LAO", timezone: "UTC+7" },
  "428": { name: "Latvia", region: "Europe", callingCode: "+371", iso2: "LV", iso3: "LVA", timezone: "UTC+2 / UTC+3 (DST)" },
  "422": { name: "Lebanon", region: "Middle East", callingCode: "+961", iso2: "LB", iso3: "LBN", timezone: "UTC+2 / UTC+3 (DST)" },
  "426": { name: "Lesotho", region: "Africa", callingCode: "+266", iso2: "LS", iso3: "LSO", timezone: "UTC+2" },
  "430": { name: "Liberia", region: "Africa", callingCode: "+231", iso2: "LR", iso3: "LBR", timezone: "UTC" },
  "434": { name: "Libya", region: "Africa", callingCode: "+218", iso2: "LY", iso3: "LBY", timezone: "UTC+2" },
  "438": { name: "Liechtenstein", region: "Europe", callingCode: "+423", iso2: "LI", iso3: "LIE", timezone: "UTC+1 / UTC+2 (DST)" },
  "440": { name: "Lithuania", region: "Europe", callingCode: "+370", iso2: "LT", iso3: "LTU", timezone: "UTC+2 / UTC+3 (DST)" },
  "442": { name: "Luxembourg", region: "Europe", callingCode: "+352", iso2: "LU", iso3: "LUX", timezone: "UTC+1 / UTC+2 (DST)" },
  "450": { name: "Madagascar", region: "Africa", callingCode: "+261", iso2: "MG", iso3: "MDG", timezone: "UTC+3" },
  "454": { name: "Malawi", region: "Africa", callingCode: "+265", iso2: "MW", iso3: "MWI", timezone: "UTC+2" },
  "458": { name: "Malaysia", region: "Asia", callingCode: "+60", iso2: "MY", iso3: "MYS", timezone: "UTC+8" },
  "462": { name: "Maldives", region: "Asia", callingCode: "+960", iso2: "MV", iso3: "MDV", timezone: "UTC+5" },
  "466": { name: "Mali", region: "Africa", callingCode: "+223", iso2: "ML", iso3: "MLI", timezone: "UTC" },
  "470": { name: "Malta", region: "Europe", callingCode: "+356", iso2: "MT", iso3: "MLT", timezone: "UTC+1 / UTC+2 (DST)" },
  "584": { name: "Marshall Islands", region: "Oceania", callingCode: "+692", iso2: "MH", iso3: "MHL", timezone: "UTC+12" },
  "478": { name: "Mauritania", region: "Africa", callingCode: "+222", iso2: "MR", iso3: "MRT", timezone: "UTC" },
  "480": { name: "Mauritius", region: "Africa", callingCode: "+230", iso2: "MU", iso3: "MUS", timezone: "UTC+4" },
  "484": { name: "Mexico", region: "North America", callingCode: "+52", iso2: "MX", iso3: "MEX", timezone: "UTC−8 to UTC−5" },
  "583": { name: "Micronesia", region: "Oceania", callingCode: "+691", iso2: "FM", iso3: "FSM", timezone: "UTC+10 / UTC+11" },
  "498": { name: "Moldova", region: "Europe", callingCode: "+373", iso2: "MD", iso3: "MDA", timezone: "UTC+2 / UTC+3 (DST)" },
  "492": { name: "Monaco", region: "Europe", callingCode: "+377", iso2: "MC", iso3: "MCO", timezone: "UTC+1 / UTC+2 (DST)" },
  "496": { name: "Mongolia", region: "Asia", callingCode: "+976", iso2: "MN", iso3: "MNG", timezone: "UTC+7 to UTC+8" },
  "499": { name: "Montenegro", region: "Europe", callingCode: "+382", iso2: "ME", iso3: "MNE", timezone: "UTC+1 / UTC+2 (DST)" },
  "504": { name: "Morocco", region: "Africa", callingCode: "+212", iso2: "MA", iso3: "MAR", timezone: "UTC+1" },
  "508": { name: "Mozambique", region: "Africa", callingCode: "+258", iso2: "MZ", iso3: "MOZ", timezone: "UTC+2" },
  "104": { name: "Myanmar", region: "Asia", callingCode: "+95", iso2: "MM", iso3: "MMR", timezone: "UTC+6:30" },
  "516": { name: "Namibia", region: "Africa", callingCode: "+264", iso2: "NA", iso3: "NAM", timezone: "UTC+2" },
  "520": { name: "Nauru", region: "Oceania", callingCode: "+674", iso2: "NR", iso3: "NRU", timezone: "UTC+12" },
  "524": { name: "Nepal", region: "Asia", callingCode: "+977", iso2: "NP", iso3: "NPL", timezone: "UTC+5:45" },
  "528": { name: "Netherlands", region: "Europe", callingCode: "+31", iso2: "NL", iso3: "NLD", timezone: "UTC+1 / UTC+2 (DST)" },
  "554": { name: "New Zealand", region: "Oceania", callingCode: "+64", iso2: "NZ", iso3: "NZL", timezone: "UTC+12 / UTC+13 (DST)" },
  "558": { name: "Nicaragua", region: "North America", callingCode: "+505", iso2: "NI", iso3: "NIC", timezone: "UTC−6" },
  "562": { name: "Niger", region: "Africa", callingCode: "+227", iso2: "NE", iso3: "NER", timezone: "UTC+1" },
  "566": { name: "Nigeria", region: "Africa", callingCode: "+234", iso2: "NG", iso3: "NGA", timezone: "UTC+1" },
  "807": { name: "North Macedonia", region: "Europe", callingCode: "+389", iso2: "MK", iso3: "MKD", timezone: "UTC+1 / UTC+2 (DST)" },
  "578": { name: "Norway", region: "Europe", callingCode: "+47", iso2: "NO", iso3: "NOR", timezone: "UTC+1 / UTC+2 (DST)" },
  "512": { name: "Oman", region: "Middle East", callingCode: "+968", iso2: "OM", iso3: "OMN", timezone: "UTC+4" },
  "586": { name: "Pakistan", region: "Asia", callingCode: "+92", iso2: "PK", iso3: "PAK", timezone: "UTC+5" },
  "585": { name: "Palau", region: "Oceania", callingCode: "+680", iso2: "PW", iso3: "PLW", timezone: "UTC+9" },
  "591": { name: "Panama", region: "North America", callingCode: "+507", iso2: "PA", iso3: "PAN", timezone: "UTC−5" },
  "598": { name: "Papua New Guinea", region: "Oceania", callingCode: "+675", iso2: "PG", iso3: "PNG", timezone: "UTC+10" },
  "600": { name: "Paraguay", region: "South America", callingCode: "+595", iso2: "PY", iso3: "PRY", timezone: "UTC−4" },
  "604": { name: "Peru", region: "South America", callingCode: "+51", iso2: "PE", iso3: "PER", timezone: "UTC−5" },
  "608": { name: "Philippines", region: "Asia", callingCode: "+63", iso2: "PH", iso3: "PHL", timezone: "UTC+8" },
  "616": { name: "Poland", region: "Europe", callingCode: "+48", iso2: "PL", iso3: "POL", timezone: "UTC+1 / UTC+2 (DST)" },
  "620": { name: "Portugal", region: "Europe", callingCode: "+351", iso2: "PT", iso3: "PRT", timezone: "UTC / UTC+1" },
  "634": { name: "Qatar", region: "Middle East", callingCode: "+974", iso2: "QA", iso3: "QAT", timezone: "UTC+3" },
  "642": { name: "Romania", region: "Europe", callingCode: "+40", iso2: "RO", iso3: "ROU", timezone: "UTC+2 / UTC+3 (DST)" },
  "643": { name: "Russia", region: "Asia", callingCode: "+7", iso2: "RU", iso3: "RUS", timezone: "UTC+2 to UTC+12" },
  "646": { name: "Rwanda", region: "Africa", callingCode: "+250", iso2: "RW", iso3: "RWA", timezone: "UTC+2" },
  "659": { name: "Saint Kitts and Nevis", region: "North America", callingCode: "+1-869", iso2: "KN", iso3: "KNA", timezone: "UTC−4" },
  "662": { name: "Saint Lucia", region: "North America", callingCode: "+1-758", iso2: "LC", iso3: "LCA", timezone: "UTC−4" },
  "670": { name: "Saint Vincent and the Grenadines", region: "North America", callingCode: "+1-784", iso2: "VC", iso3: "VCT", timezone: "UTC−4" },
  "882": { name: "Samoa", region: "Oceania", callingCode: "+685", iso2: "WS", iso3: "WSM", timezone: "UTC+13" },
  "674": { name: "San Marino", region: "Europe", callingCode: "+378", iso2: "SM", iso3: "SMR", timezone: "UTC+1 / UTC+2 (DST)" },
  "678": { name: "Sao Tome and Principe", region: "Africa", callingCode: "+239", iso2: "ST", iso3: "STP", timezone: "UTC" },
  "682": { name: "Saudi Arabia", region: "Middle East", callingCode: "+966", iso2: "SA", iso3: "SAU", timezone: "UTC+3" },
  "686": { name: "Senegal", region: "Africa", callingCode: "+221", iso2: "SN", iso3: "SEN", timezone: "UTC" },
  "688": { name: "Serbia", region: "Europe", callingCode: "+381", iso2: "RS", iso3: "SRB", timezone: "UTC+1 / UTC+2 (DST)" },
  "690": { name: "Seychelles", region: "Africa", callingCode: "+248", iso2: "SC", iso3: "SYC", timezone: "UTC+4" },
  "694": { name: "Sierra Leone", region: "Africa", callingCode: "+232", iso2: "SL", iso3: "SLE", timezone: "UTC" },
  "702": { name: "Singapore", region: "Asia", callingCode: "+65", iso2: "SG", iso3: "SGP", timezone: "UTC+8" },
  "703": { name: "Slovakia", region: "Europe", callingCode: "+421", iso2: "SK", iso3: "SVK", timezone: "UTC+1 / UTC+2 (DST)" },
  "705": { name: "Slovenia", region: "Europe", callingCode: "+386", iso2: "SI", iso3: "SVN", timezone: "UTC+1 / UTC+2 (DST)" },
  "090": { name: "Solomon Islands", region: "Oceania", callingCode: "+677", iso2: "SB", iso3: "SLB", timezone: "UTC+11" },
  "706": { name: "Somalia", region: "Africa", callingCode: "+252", iso2: "SO", iso3: "SOM", timezone: "UTC+3" },
  "710": { name: "South Africa", region: "Africa", callingCode: "+27", iso2: "ZA", iso3: "ZAF", timezone: "UTC+2" },
  "728": { name: "South Sudan", region: "Africa", callingCode: "+211", iso2: "SS", iso3: "SSD", timezone: "UTC+3" },
  "724": { name: "Spain", region: "Europe", callingCode: "+34", iso2: "ES", iso3: "ESP", timezone: "UTC+1 / UTC+2" },
  "144": { name: "Sri Lanka", region: "Asia", callingCode: "+94", iso2: "LK", iso3: "LKA", timezone: "UTC+5:30" },
  "729": { name: "Sudan", region: "Africa", callingCode: "+249", iso2: "SD", iso3: "SDN", timezone: "UTC+2" },
  "740": { name: "Suriname", region: "South America", callingCode: "+597", iso2: "SR", iso3: "SUR", timezone: "UTC−3" },
  "752": { name: "Sweden", region: "Europe", callingCode: "+46", iso2: "SE", iso3: "SWE", timezone: "UTC+1 / UTC+2 (DST)" },
  "756": { name: "Switzerland", region: "Europe", callingCode: "+41", iso2: "CH", iso3: "CHE", timezone: "UTC+1 / UTC+2 (DST)" },
  "760": { name: "Syria", region: "Middle East", callingCode: "+963", iso2: "SY", iso3: "SYR", timezone: "UTC+2 / UTC+3 (DST)" },
  "762": { name: "Tajikistan", region: "Asia", callingCode: "+992", iso2: "TJ", iso3: "TJK", timezone: "UTC+5" },
  "834": { name: "Tanzania", region: "Africa", callingCode: "+255", iso2: "TZ", iso3: "TZA", timezone: "UTC+3" },
  "764": { name: "Thailand", region: "Asia", callingCode: "+66", iso2: "TH", iso3: "THA", timezone: "UTC+7" },
  "626": { name: "Timor-Leste", region: "Asia", callingCode: "+670", iso2: "TL", iso3: "TLS", timezone: "UTC+9" },
  "768": { name: "Togo", region: "Africa", callingCode: "+228", iso2: "TG", iso3: "TGO", timezone: "UTC" },
  "776": { name: "Tonga", region: "Oceania", callingCode: "+676", iso2: "TO", iso3: "TON", timezone: "UTC+13" },
  "780": { name: "Trinidad and Tobago", region: "North America", callingCode: "+1-868", iso2: "TT", iso3: "TTO", timezone: "UTC−4" },
  "788": { name: "Tunisia", region: "Africa", callingCode: "+216", iso2: "TN", iso3: "TUN", timezone: "UTC+1" },
  "792": { name: "Turkey", region: "Middle East", callingCode: "+90", iso2: "TR", iso3: "TUR", timezone: "UTC+3" },
  "795": { name: "Turkmenistan", region: "Asia", callingCode: "+993", iso2: "TM", iso3: "TKM", timezone: "UTC+5" },
  "798": { name: "Tuvalu", region: "Oceania", callingCode: "+688", iso2: "TV", iso3: "TUV", timezone: "UTC+12" },
  "800": { name: "Uganda", region: "Africa", callingCode: "+256", iso2: "UG", iso3: "UGA", timezone: "UTC+3" },
  "804": { name: "Ukraine", region: "Europe", callingCode: "+380", iso2: "UA", iso3: "UKR", timezone: "UTC+2 / UTC+3 (DST)" },
  "784": { name: "United Arab Emirates", region: "Middle East", callingCode: "+971", iso2: "AE", iso3: "ARE", timezone: "UTC+4" },
  "826": { name: "United Kingdom", region: "Europe", callingCode: "+44", iso2: "GB", iso3: "GBR", timezone: "UTC / UTC+1 (DST)" },
  "840": { name: "United States", region: "North America", callingCode: "+1", iso2: "US", iso3: "USA", timezone: "UTC−10 to UTC−5" },
  "858": { name: "Uruguay", region: "South America", callingCode: "+598", iso2: "UY", iso3: "URY", timezone: "UTC−3" },
  "860": { name: "Uzbekistan", region: "Asia", callingCode: "+998", iso2: "UZ", iso3: "UZB", timezone: "UTC+5" },
  "548": { name: "Vanuatu", region: "Oceania", callingCode: "+678", iso2: "VU", iso3: "VUT", timezone: "UTC+11" },
  "862": { name: "Venezuela", region: "South America", callingCode: "+58", iso2: "VE", iso3: "VEN", timezone: "UTC−4" },
  "704": { name: "Vietnam", region: "Asia", callingCode: "+84", iso2: "VN", iso3: "VNM", timezone: "UTC+7" },
  "887": { name: "Yemen", region: "Middle East", callingCode: "+967", iso2: "YE", iso3: "YEM", timezone: "UTC+3" },
  "894": { name: "Zambia", region: "Africa", callingCode: "+260", iso2: "ZM", iso3: "ZMB", timezone: "UTC+2" },
  "716": { name: "Zimbabwe", region: "Africa", callingCode: "+263", iso2: "ZW", iso3: "ZWE", timezone: "UTC+2" },
  "275": { name: "Palestine", region: "Middle East", callingCode: "+970", iso2: "PS", iso3: "PSE", timezone: "UTC+2 / UTC+3 (DST)" },
  "344": { name: "Hong Kong", region: "Asia", callingCode: "+852", iso2: "HK", iso3: "HKG", timezone: "UTC+8" },
  "446": { name: "Macau", region: "Asia", callingCode: "+853", iso2: "MO", iso3: "MAC", timezone: "UTC+8" },
  "158": { name: "Taiwan", region: "Asia", callingCode: "+886", iso2: "TW", iso3: "TWN", timezone: "UTC+8" },
  "-99": { name: "Kosovo", region: "Europe", callingCode: "+383", iso2: "XK", iso3: "XKX", timezone: "UTC+1 / UTC+2 (DST)" },
  "630": { name: "Puerto Rico", region: "North America", callingCode: "+1-787", iso2: "PR", iso3: "PRI", timezone: "UTC−4" },
  "010": { name: "Antarctica", region: "Antarctica", callingCode: "", iso2: "AQ", iso3: "ATA", timezone: "Various" },
  "736": { name: "Sudan", region: "Africa", callingCode: "+249", iso2: "SD", iso3: "SDN", timezone: "UTC+2" },
};

function getCountryInfo(id: string, properties: Record<string, unknown>): CountryInfo {
  if (COUNTRIES_DATA[id]) return COUNTRIES_DATA[id];
  const name = (properties?.name as string) || `Country ${id}`;
  return { name, region: "Unknown", callingCode: "", iso2: "", iso3: "", timezone: "" };
}

// ─── Helper ─────────────────────────────────────────────────────────────────
const toLatLng = (svgX: number, svgY: number) => {
  const lng = (svgX / MAP_WIDTH) * 360 - 180;
  const lat = 90 - (svgY / MAP_HEIGHT) * 180;
  const latStr = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
  const lngStr = `${Math.abs(lng).toFixed(1)}°${lng >= 0 ? "E" : "W"}`;
  return `${latStr}  ${lngStr}`;
};

// ─── Inline CSS ──────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Outfit:wght@300;400;600;700&display=swap');

.wm *, .wm *::before, .wm *::after { box-sizing: border-box; margin: 0; padding: 0; }
.wm {
  --ocean:   #000000;
  --surface: #000000;
  --land:    transparent;
  --border:  rgba(255,255,255,.65);
  --hover:   #00c8e8;
  --hglow:   rgba(0,200,232,.35);
  --sel:     #f97316;
  --sglow:   rgba(249,115,22,.40);
  --accent:  #00c8e8;
  --text:    #e0e0e0;
  --muted:   rgba(200,200,200,.45);
  --grid:    rgba(255,255,255,.03);
  --eq:      rgba(255,255,255,.08);
  --tropic:  rgba(255,255,255,.05);
  font-family: 'Space Mono', 'Courier New', monospace;
  background: var(--ocean); color: var(--text);
  border-radius: 14px; overflow: hidden; width: 100%; height: 100%;
  display: flex; flex-direction: column;
  box-shadow: 0 0 0 1px rgba(255,255,255,.06), 0 28px 70px rgba(0,0,0,.7);
  user-select: none;
}

/* ── Header ─────────────────────────────────────────────────────── */
.wm-hd {
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 22px; border-bottom: 1px solid rgba(255,255,255,.06);
  background: rgba(0,0,0,.3); flex-shrink: 0;
}
.wm-hd-l { display: flex; align-items: center; gap: 10px; }

.wm-pulse {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent); box-shadow: 0 0 8px var(--accent);
  animation: wmBlink 2.4s ease-in-out infinite; flex-shrink: 0;
}
@keyframes wmBlink {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: .3; transform: scale(.72); }
}

.wm-title {
  font-family: 'Outfit', sans-serif; font-weight: 700;
  font-size: 12px; letter-spacing: 4px;
  color: var(--accent); text-transform: uppercase;
}
.wm-hd-r { display: flex; align-items: center; gap: 10px; }
.wm-coords { font-size: 10px; color: var(--muted); letter-spacing: .4px; font-variant-numeric: tabular-nums; }
.wm-badge {
  font-size: 10px; letter-spacing: 1px; color: var(--sel);
  border: 1px solid rgba(249,115,22,.35); border-radius: 100px; padding: 2px 10px;
}
.wm-reset {
  background: none; border: 1px solid rgba(255,255,255,.12);
  color: var(--muted); font-family: 'Space Mono', monospace;
  font-size: 9px; letter-spacing: 1.5px; padding: 3px 10px;
  border-radius: 5px; cursor: pointer; transition: all .2s;
}
.wm-reset:hover { border-color: var(--accent); color: var(--accent); }

/* ── Map ────────────────────────────────────────────────────────── */
.wm-map { position: relative; width: 100%; flex: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.wm-svg { width: 100%; height: 100%; display: block; }

.wm-ocean  { fill: var(--surface); }
.wm-grid   { stroke: var(--grid); stroke-width: .5; }
.wm-eq     { stroke: var(--eq); stroke-width: .9; stroke-dasharray: 5 4; }
.wm-tropic { stroke: var(--tropic); stroke-width: .5; stroke-dasharray: 2 6; }

/* ── Country paths ──────────────────────────────────────────────── */
.wm-ctry {
  fill: var(--land); stroke: var(--border); stroke-width: .5;
  cursor: pointer; transition: fill .22s ease, filter .22s ease, stroke .22s ease;
}
.wm-ctry:hover {
  fill: rgba(0,200,232,.12);
  stroke: var(--hover);
  filter: drop-shadow(0 0 6px var(--hglow));
}
.wm-ctry--sel {
  fill: rgba(249,115,22,.2) !important;
  stroke: var(--sel) !important;
  stroke-width: 1.2;
  filter: drop-shadow(0 0 8px var(--sglow));
}
.wm-ctry--sel:hover {
  fill: rgba(249,115,22,.3) !important;
  filter: drop-shadow(0 0 16px var(--sglow));
}

/* ── Tooltip ─────────────────────────────────────────────────────── */
.wm-tip {
  position: absolute; pointer-events: none;
  background: rgba(10,10,10,.94);
  border: 1px solid rgba(255,255,255,.12); border-radius: 7px;
  padding: 7px 13px; backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.04);
  z-index: 50; transform: translateY(-50%); white-space: nowrap;
}
.wm-tip-id   { display: block; font-size: 9px; letter-spacing: 2.5px; color: var(--accent); margin-bottom: 3px; }
.wm-tip-name { display: block; font-family: 'Outfit', sans-serif; font-size: 13px; color: var(--text); }
.wm-tip-region { display: block; font-size: 9px; color: var(--muted); margin-top: 2px; }

/* ── Footer ──────────────────────────────────────────────────────── */
.wm-ft {
  display: flex; align-items: center; justify-content: space-between;
  padding: 9px 22px; gap: 8px; flex-wrap: wrap; flex-shrink: 0;
  border-top: 1px solid rgba(255,255,255,.06); background: rgba(0,0,0,.25);
}
.wm-legend { display: flex; gap: 16px; align-items: center; }
.wm-leg    { display: flex; align-items: center; gap: 6px; font-size: 9px; color: var(--muted); letter-spacing: .5px; }
.wm-dot    { width: 9px; height: 9px; border-radius: 2px; }
.wm-dot-d  { background: transparent; border: 1px solid var(--border); }
.wm-dot-h  { background: rgba(0,200,232,.15); border: 1px solid var(--hover); }
.wm-dot-s  { background: rgba(249,115,22,.2); border: 1px solid var(--sel); }

.wm-sel-info {
  display: flex; align-items: center; gap: 12px; font-size: 10px; color: var(--text);
}
.wm-sel-name { font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 12px; color: var(--sel); }
.wm-sel-meta { color: var(--muted); font-size: 9px; letter-spacing: .5px; }

/* ── Loading / Error states ───────────────────────────────────────── */
.wm-loading {
  flex: 1; display: flex; align-items: center; justify-content: center;
  flex-direction: column; gap: 16px; color: var(--muted);
}
.wm-spinner {
  width: 32px; height: 32px; border: 3px solid rgba(255,255,255,.08);
  border-top-color: var(--accent); border-radius: 50%;
  animation: wmSpin 1s linear infinite;
}
@keyframes wmSpin { to { transform: rotate(360deg); } }
.wm-error { color: #f87171; font-size: 11px; text-align: center; }

/* ── Weather Card ────────────────────────────────────────────────── */
.wm-weather-card {
  position: absolute;
  top: 24px;
  left: 24px;
  background: rgba(10,10,10,.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 16px;
  padding: 24px;
  min-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 10px 40px rgba(0,0,0,.9);
  z-index: 60;
  animation: slideIn .3s ease-out;
}
@keyframes slideIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
.wm-weather-title { font-size: 16px; font-weight: 700; color: #fff; letter-spacing: 0.5px; }
.wm-weather-body { display: flex; align-items: center; gap: 16px; }
.wm-weather-temp { font-size: 38px; font-weight: 700; color: #fff; line-height: 1; }
.wm-weather-desc { font-size: 13px; color: var(--muted); margin-top: 4px; }

.wm-more-info-btn {
  width: 100%;
  background: linear-gradient(135deg, #00c8e8 0%, #007bed 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 12px;
  font-family: 'Outfit', sans-serif;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  margin-top: 8px;
  box-shadow: 0 4px 15px rgba(0, 123, 237, 0.4);
}
.wm-more-info-btn:hover { 
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 123, 237, 0.6);
}
.wm-more-info-btn:active {
  transform: translateY(0);
}
`;

// ─── Types ───────────────────────────────────────────────────────────────────
interface CountryFeature {
  id: string;
  info: CountryInfo;
  d: string;
  feature: Feature<Geometry>;
}

interface HoverState {
  id: string;
  info: CountryInfo;
  tipX: number;
  tipY: number;
  coords: string;
}

export interface WorldMapProps {
  onCountryClick?: (country: CountryInfo & { numericId: string }) => void;
}

// ═══════════════════════════════════════════════════════════════════════════
//  WorldMap Component
// ═══════════════════════════════════════════════════════════════════════════
export function WorldMap({ onCountryClick }: WorldMapProps) {
  const [countries, setCountries] = useState<CountryFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null); // single-select
  const [hover, setHover] = useState<HoverState | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fetcher = useFetcher<any>();
  const navigate = useNavigate();

  // Inject styles once
  useEffect(() => {
    if (document.getElementById("wm-styles")) return;
    const tag = document.createElement("style");
    tag.id = "wm-styles";
    tag.textContent = CSS;
    document.head.appendChild(tag);
  }, []);

  // Create the d3 projection + path generator (memoized)
  const { pathGenerator } = useMemo(() => {
    const projection = geoEquirectangular()
      .fitSize([MAP_WIDTH, MAP_HEIGHT], { type: "Sphere" });
    const pg = geoPath().projection(projection);
    return { projection, pathGenerator: pg };
  }, []);

  // Fetch world TopoJSON and convert to GeoJSON features
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(WORLD_TOPO_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const topology = (await response.json()) as Topology;

        const geoData = feature(
          topology,
          topology.objects.countries as GeometryCollection
        ) as unknown as FeatureCollection;

        if (cancelled) return;

        const mapped: CountryFeature[] = geoData.features
          .map((feat) => {
            const id = String(feat.id ?? "");
            const info = getCountryInfo(id, feat.properties as Record<string, unknown>);
            const d = pathGenerator(feat) || "";
            return { id, info, d, feature: feat };
          })
          .filter((c) => c.d);

        setCountries(mapped);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load map data");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, [pathGenerator]);

  // Single-select: click selects, click again deselects
  const handleClick = useCallback(
    (id: string, info: CountryInfo) => {
      setSelected((prev) => {
        const isNewSelection = prev !== id;
        if (isNewSelection) {
          fetcher.load(`/?index&city=${encodeURIComponent(info.name)}`);
        }
        return isNewSelection ? id : null;
      });
      onCountryClick?.({ ...info, numericId: id });
    },
    [onCountryClick, fetcher]
  );

  // Track mouse position for tooltip & coordinate display
  const onMove = useCallback(
    (e: React.MouseEvent, id: string, info: CountryInfo) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      setHover({
        id,
        info,
        tipX: cx > rect.width * 0.72 ? cx - 174 : cx + 16,
        tipY: cy,
        coords: toLatLng(
          (cx / rect.width) * MAP_WIDTH,
          (cy / rect.height) * MAP_HEIGHT
        ),
      });
    },
    []
  );

  const onLeave = useCallback(() => setHover(null), []);

  // Graticule lines
  const LAT_LINES = [83, 167, 333, 417];
  const LNG_LINES = Array.from({ length: 8 }, (_, i) => Math.round(((i + 1) / 9) * MAP_WIDTH));
  const Y_EQUATOR = MAP_HEIGHT / 2;
  const Y_CANCER = MAP_HEIGHT * 0.37;
  const Y_CAPRICORN = MAP_HEIGHT * 0.63;

  const selectedCountry = selected ? countries.find((c) => c.id === selected) : null;

  return (
    <div className="wm">
      {/* ── Header ────────────────────────────────────────────── */}
      <header className="wm-hd">
        <div className="wm-hd-l">
          <div className="wm-pulse" aria-hidden="true" />
          <span className="wm-title">World Map</span>
          {loading && (
            <span style={{ fontSize: 9, color: "rgba(200,200,200,.4)", marginLeft: 8 }}>
              Loading…
            </span>
          )}
          {!loading && countries.length > 0 && (
            <span style={{ fontSize: 9, color: "rgba(200,200,200,.25)", marginLeft: 8 }}>
              {countries.length} countries
            </span>
          )}
        </div>
        <div className="wm-hd-r">
          {selectedCountry ? (
            <>
              <span className="wm-badge">{selectedCountry.info.iso2}</span>
              <button
                className="wm-reset"
                onClick={() => setSelected(null)}
                aria-label="Clear selection"
              >
                ↺ CLEAR
              </button>
            </>
          ) : (
            <span className="wm-coords">
              {hover ? hover.coords : "CLICK A COUNTRY"}
            </span>
          )}
        </div>
      </header>

      {/* ── Map ───────────────────────────────────────────────── */}
      {loading ? (
        <div className="wm-loading">
          <Loader size={32} className="animate-spin text-[#00c8e8]" />
          <span style={{ fontSize: 11, letterSpacing: 1 }}>LOADING MAP DATA…</span>
        </div>
      ) : error ? (
        <div className="wm-loading">
          <div className="wm-error">
            <p style={{ fontSize: 13, marginBottom: 8 }}>⚠ Failed to load map</p>
            <p>{error}</p>
          </div>
        </div>
      ) : (
        <div className="wm-map" ref={containerRef} onMouseLeave={onLeave}>
          {/* Tooltip */}
          {hover && (
            <div
              className="wm-tip"
              style={{ left: hover.tipX, top: hover.tipY }}
              role="tooltip"
            >
              <span className="wm-tip-id">{hover.info.iso2 || hover.id}</span>
              <span className="wm-tip-name">{hover.info.name}</span>
              {hover.info.region && (
                <span className="wm-tip-region">{hover.info.region}</span>
              )}
            </div>
          )}

          <svg
            className="wm-svg"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Interactive world map"
          >
            {/* Ocean background */}
            <rect className="wm-ocean" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} />

            {/* Graticule — latitude lines */}
            {LAT_LINES.map((y) => (
              <line key={`lat-${y}`} className="wm-grid" x1="0" y1={y} x2={MAP_WIDTH} y2={y} />
            ))}
            {/* Graticule — longitude lines */}
            {LNG_LINES.map((x) => (
              <line key={`lng-${x}`} className="wm-grid" x1={x} y1="0" x2={x} y2={MAP_HEIGHT} />
            ))}

            {/* Tropic of Cancer & Capricorn */}
            <line className="wm-tropic" x1="0" y1={Y_CANCER} x2={MAP_WIDTH} y2={Y_CANCER} />
            <line className="wm-tropic" x1="0" y1={Y_CAPRICORN} x2={MAP_WIDTH} y2={Y_CAPRICORN} />

            {/* Equator */}
            <line className="wm-eq" x1="0" y1={Y_EQUATOR} x2={MAP_WIDTH} y2={Y_EQUATOR} />

            {/* ── Country paths ─────────────────────────────────── */}
            {countries.map(({ id, info, d }) => {
              const isSel = selected === id;
              return (
                <path
                  key={id}
                  className={`wm-ctry${isSel ? " wm-ctry--sel" : ""}`}
                  d={d}
                  onClick={() => handleClick(id, info)}
                  onMouseMove={(e) => onMove(e, id, info)}
                  onMouseLeave={onLeave}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={info.name}
                  onKeyDown={(e) => e.key === "Enter" && handleClick(id, info)}
                />
              );
            })}
          </svg>

          {/* Weather Card overlay */}
          {selectedCountry && (
            <div className="wm-weather-card">
              <div className="wm-weather-title">{selectedCountry.info.name}</div>
              {fetcher.state === "loading" ? (
                <div style={{ padding: "10px 0", display: "flex", justifyContent: "center" }}>
                  <Loader size={24} className="animate-spin text-[#00c8e8]" />
                </div>
              ) : fetcher.data?.weather ? (
                <>
                  <div className="wm-weather-body">
                    <img
                      src={weatherCodeToImage[fetcher.data.weather.current.weathercode]}
                      alt=""
                      style={{ width: 42, height: 42, objectFit: "contain" }}
                    />
                    <div>
                      <div className="wm-weather-temp">
                        {Math.round(fetcher.data.weather.current.temperature_2m)}°
                      </div>
                      <div className="wm-weather-desc">
                        {weatherCodeToLabel[fetcher.data.weather.current.weathercode]}
                      </div>
                    </div>
                  </div>
                  <button 
                    className="wm-more-info-btn"
                    onClick={() => navigate(`/?city=${encodeURIComponent(selectedCountry.info.name)}`)}
                  >
                    More Info
                  </button>
                </>
              ) : (
                <div className="wm-weather-desc" style={{ color: "#f87171" }}>
                  Weather data not available
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="wm-ft">
        <div className="wm-legend">
          <div className="wm-leg"><div className="wm-dot wm-dot-d" aria-hidden="true" />DEFAULT</div>
          <div className="wm-leg"><div className="wm-dot wm-dot-h" aria-hidden="true" />HOVER</div>
          <div className="wm-leg"><div className="wm-dot wm-dot-s" aria-hidden="true" />SELECTED</div>
        </div>
        {selectedCountry && (
          <div className="wm-sel-info">
            <span className="wm-sel-name">{selectedCountry.info.name}</span>
            <span className="wm-sel-meta">
              {selectedCountry.info.iso2} · {selectedCountry.info.region} · {selectedCountry.info.callingCode} · {selectedCountry.info.timezone}
            </span>
          </div>
        )}
      </footer>
    </div>
  );
}
