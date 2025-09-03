import express, { Request, Response } from 'express';
import * as maxmind from 'maxmind';
import * as path from 'path';
import * as fs from 'fs/promises'; 
import http from 'http';
import { Server as WebSocketServer } from 'ws';
import fetch from 'node-fetch'; 

const MMDB_PATH = path.join(__dirname, 'GeoLite2-Country.mmdb');

{
  /**
   * 
   * What it does:

Contains millions of IP address ranges mapped to countries
When you query IP 8.8.8.8, it returns country code "US"
When you query IP 117.239.107.93, it returns country code "IN"
   */
}

// Interface for the API response
interface LocationResponse {
  country?: string;
  currency?: string;
  error?: string;
}

let countryReader: maxmind.Reader<maxmind.CountryResponse> | null = null;

async function loadDatabase(): Promise<void> {
  try {
    await fs.access(MMDB_PATH);
    // Open the database
    countryReader = await maxmind.open<maxmind.CountryResponse>(MMDB_PATH);
    console.log('MMDB database loaded successfully.');
  } catch (error) {
    console.error('Error loading MMDB database:', error);
    throw new Error('Failed to load geolocation database.');
  }
}

function isValidIp(ip: string): boolean {
  // IPv4 regex
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  // IPv6 regex (simplified)
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

// Country to Currency Code Map (ISO 3166-1 Alpha-2 to ISO 4217)
const countryToCurrency: { [key: string]: string } = {
  "AF": "AFN",
  "AL": "ALL",
  "DZ": "DZD",
  "AS": "USD",
  "AD": "EUR",
  "AO": "AOA",
  "AI": "XCD",
  "AR": "ARS",
  "AM": "AMD",
  "AW": "AWG",
  "AU": "AUD",
  "AT": "EUR",
  "AZ": "AZN",
  "BS": "BSD",
  "BH": "BHD",
  "BD": "BDT",
  "BB": "BBD",
  "BY": "BYN",
  "BE": "EUR",
  "BZ": "BZD",
  "BJ": "XOF",
  "BM": "BMD",
  "BT": "BTN",
  "BO": "BOB",
  "BA": "BAM",
  "BW": "BWP",
  "BR": "BRL",
  "IO": "USD",
  "BN": "BND",
  "BG": "BGN",
  "BF": "XOF",
  "BI": "BIF",
  "KH": "KHR",
  "CM": "XAF",
  "CA": "CAD",
  "CV": "CVE",
  "KY": "KYD",
  "CF": "XAF",
  "TD": "XAF",
  "CL": "CLP",
  "CN": "CNY",
  "CX": "AUD",
  "CC": "AUD",
  "CO": "COP",
  "KM": "KMF",
  "CG": "XAF",
  "CD": "CDF",
  "CR": "CRC",
  "HR": "EUR",
  "CU": "CUP",
  "CY": "EUR",
  "CZ": "CZK",
  "DK": "DKK",
  "DJ": "DJF",
  "DM": "XCD",
  "DO": "DOP",
  "EC": "USD",
  "EG": "EGP",
  "SV": "USD",
  "GQ": "XAF",
  "ER": "ERN",
  "EE": "EUR",
  "ET": "ETB",
  "FK": "FKP",
  "FO": "DKK",
  "FJ": "FJD",
  "FI": "EUR",
  "FR": "EUR",
  "GF": "EUR",
  "PF": "XPF",
  "GA": "XAF",
  "GM": "GMD",
  "GE": "GEL",
  "DE": "EUR",
  "GH": "GHS",
  "GI": "GIP",
  "GR": "EUR",
  "GL": "DKK",
  "GD": "XCD",
  "GP": "EUR",
  "GU": "USD",
  "GT": "GTQ",
  "GN": "GNF",
  "GW": "XOF",
  "GY": "GYD",
  "HT": "HTG",
  "HN": "HNL",
  "HK": "HKD",
  "HU": "HUF",
  "IS": "ISK",
  "IN": "INR",
  "ID": "IDR",
  "IR": "IRR",
  "IQ": "IQD",
  "IE": "EUR",
  "IL": "ILS",
  "IT": "EUR",
  "JM": "JMD",
  "JP": "JPY",
  "JO": "JOD",
  "KZ": "KZT",
  "KE": "KES",
  "KI": "AUD",
  "KP": "KPW",
  "KR": "KRW",
  "KW": "KWD",
  "KG": "KGS",
  "LA": "LAK",
  "LV": "EUR",
  "LB": "LBP",
  "LS": "LSL",
  "LR": "LRD",
  "LY": "LYD",
  "LI": "CHF",
  "LT": "EUR",
  "LU": "EUR",
  "MO": "MOP",
  "MK": "MKD",
  "MG": "MGA",
  "MW": "MWK",
  "MY": "MYR",
  "MV": "MVR",
  "ML": "XOF",
  "MT": "EUR",
  "MH": "USD",
  "MQ": "EUR",
  "MR": "MRU",
  "MU": "MUR",
  "YT": "EUR",
  "MX": "MXN",
  "FM": "USD",
  "MD": "MDL",
  "MC": "EUR",
  "MN": "MNT",
  "ME": "EUR",
  "MS": "XCD",
  "MA": "MAD",
  "MZ": "MZN",
  "MM": "MMK",
  "NA": "NAD",
  "NR": "AUD",
  "NP": "NPR",
  "NL": "EUR",
  "NC": "XPF",
  "NZ": "NZD",
  "NI": "NIO",
  "NE": "XOF",
  "NG": "NGN",
  "NU": "NZD",
  "NF": "AUD",
  "MP": "USD",
  "NO": "NOK",
  "OM": "OMR",
  "PK": "PKR",
  "PW": "USD",
  "PA": "PAB",
  "PG": "PGK",
  "PY": "PYG",
  "PE": "PEN",
  "PH": "PHP",
  "PN": "NZD",
  "PL": "PLN",
  "PT": "EUR",
  "PR": "USD",
  "QA": "QAR",
  "RE": "EUR",
  "RO": "RON",
  "RU": "RUB",
  "RW": "RWF",
  "SH": "SHP",
  "KN": "XCD",
  "LC": "XCD",
  "PM": "EUR",
  "VC": "XCD",
  "WS": "WST",
  "SM": "EUR",
  "ST": "STN",
  "SA": "SAR",
  "SN": "XOF",
  "RS": "RSD",
  "SC": "SCR",
  "SL": "SLL",
  "SG": "SGD",
  "SK": "EUR",
  "SI": "EUR",
  "SB": "SBD",
  "SO": "SOS",
  "ZA": "ZAR",
  "GS": "GBP",
  "ES": "EUR",
  "LK": "LKR",
  "SD": "SDG",
  "SR": "SRD",
  "SJ": "NOK",
  "SZ": "SZL",
  "SE": "SEK",
  "CH": "CHF",
  "SY": "SYP",
  "TW": "TWD",
  "TJ": "TJS",
  "TZ": "TZS",
  "TH": "THB",
  "TL": "USD",
  "TG": "XOF",
  "TK": "NZD",
  "TO": "TOP",
  "TT": "TTD",
  "TN": "TND",
  "TR": "TRY",
  "TM": "TMT",
  "TC": "USD",
  "TV": "AUD",
  "UG": "UGX",
  "UA": "UAH",
  "AE": "AED",
  "GB": "GBP",
  "US": "USD",
  "UM": "USD",
  "UY": "UYU",
  "UZ": "UZS",
  "VU": "VUV",
  "VE": "VES",
  "VN": "VND",
  "VG": "USD",
  "VI": "USD",
  "WF": "XPF",
  "EH": "MAD",
  "YE": "YER",
  "ZM": "ZMW",
  "ZW": "ZWL",
  "AX": "EUR",
  "BQ": "USD",
  "CW": "ANG",
  "GG": "GBP",
  "IM": "GBP",
  "JE": "GBP",
  "BL": "EUR",
  "MF": "EUR",
  "SX": "ANG",
  "SS": "SSP",
  "XK": "EUR"
};

const app = express();
const PORT = process.env.PORT || 8080;

// Create HTTP server to share with WebSocket
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server });

app.use(express.json());

loadDatabase().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

// API Endpoint: GET /location/:ip
app.get('/location/:ip', (req: Request, res: Response) => {
  const ip = req.params.ip;

  if (!isValidIp(ip)) {
    const response: LocationResponse = { error: 'Invalid IP address format.' };
    return res.status(400).json(response);
  }

  if (!countryReader) {
    const response: LocationResponse = { error: 'Geolocation database not loaded.' };
    return res.status(500).json(response);
  }

  try {
    const lookup = countryReader.get(ip);
    
    if (!lookup || !lookup.country) {
      const response: LocationResponse = { error: 'No country found for this IP.' };
      return res.status(404).json(response);
    }

    const country = lookup.country.iso_code;
    
    const currency = countryToCurrency[country];
    
    const response: LocationResponse = { 
      country, 
      currency: currency || 'Unknown' 
    };
    console.log("response is here:",response);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error querying IP:', error);
    const response: LocationResponse = { error: 'Internal server error.' };
    res.status(500).json(response);
  }
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  
  ws.send(JSON.stringify({ 
    message: 'Connected to Forex WebSocket API. Send JSON like: {"country":"US","amount":100}' 
  }));
  
  ws.on('message', async (message: Buffer) => {
    try {
      const messageStr = message.toString().trim();
      
      if (!messageStr) {
        console.log('Received empty message, ignoring...');
        return;
      }
      
      console.log('Received message:', messageStr);
      
      const data = JSON.parse(messageStr);
      const { country, amount = 1 } = data;

      if (!country || typeof country !== 'string' || !countryToCurrency[country.toUpperCase()]) {
        ws.send(JSON.stringify({ error: 'Invalid or unsupported country code.' }));
        return;
      }

      const currency = countryToCurrency[country.toUpperCase()].toLowerCase();
      const apiUrl = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';

      const response = await fetch(apiUrl);
      console.log('Forex API response:', response);
      console.log('Forex API response status:', response.status);
      if (!response.ok) {
        throw new Error('Failed to fetch rates');
      }

      const ratesData = await response.json() as { usd: { [key: string]: number } };
      const rate = ratesData.usd[currency];

      if (!rate) {
        ws.send(JSON.stringify({ error: 'Exchange rate not found for this currency.' }));
        return;
      }

      const converted = amount * rate;

      ws.send(JSON.stringify({
        from: 'USD',
        to: currency.toUpperCase(),
        rate,
        amount,
        converted
      }));
    } catch (error) {
      console.error('WebSocket error:', error);
      if (error instanceof SyntaxError) {
        ws.send(JSON.stringify({ 
          error: 'Invalid JSON format. Please send valid JSON like: {"country":"US","amount":100}' 
        }));
      } else {
        ws.send(JSON.stringify({ error: 'Internal error during conversion.' }));
      }
    }
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    process.exit(0);
  });
});



{/**
  
  # Germany
curl http://localhost:8080/location/46.4.96.137

# United Kingdom
curl http://localhost:8080/location/81.2.69.142

# France
curl http://localhost:8080/location/213.186.33.5

# Netherlands
curl http://localhost:8080/location/145.14.151.1
  */}

  //output is here:-

  {
    /*
    curl http://localhost:8080/location/81.2.69.142
{"country":"GB","currency":"GBP"}Apples-MacBook-Pro:ryzer-geolocation apple$ curl http://localhost:8080/location/213.186.33.5
{"country":"FR","currency":"EUR"}Apples-MacBook-Pro:ryzer-geolocation apple$ curl http://localhost:8080/location/145.14.151.1
{"country":"NL","currency":"EUR"}Apples-MacBook-Pro:ryzer-geolocation apple$ curl http://localhost:8080/location/117.239.107.93
{"country":"IN","currency":"INR"}Apples-MacBook-Pro:ryzer-geolocation apple$ 
    */
  }