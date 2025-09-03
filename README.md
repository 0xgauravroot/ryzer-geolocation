# Ryzer Geolocation API

A comprehensive TypeScript-based API that provides both REST endpoints for IP geolocation and WebSocket connections for real-time forex conversion using the MaxMind GeoLite2-Country database.

## 🚀 Features

- **IP Geolocation**: Get country information from IP addresses via REST API
- **Real-time Forex Conversion**: WebSocket API for USD to local currency conversion
- **IPv4 & IPv6 Support**: Handles both IPv4 and IPv6 addresses
- **200+ Country Support**: Comprehensive country-to-currency mapping
- **Live Exchange Rates**: Real-time forex rates from public APIs
- **Error Handling**: Comprehensive error responses for various scenarios
- **TypeScript**: Fully typed with TypeScript for better development experience
- **Express.js**: Built on the reliable Express.js framework
- **WebSocket Integration**: Real-time bidirectional communication

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm run dev

# 3. Test REST API
curl http://localhost:8080/location/8.8.8.8

# 4. Test WebSocket (in another terminal)
node websocket-demo.js
```

**That's it!** Your server is now running with both REST and WebSocket APIs.

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

## 🛠 Installation & Setup

### 1. Clone/Download the project
```bash
# If cloning from a repository
git clone <repository-url>
cd ryzer-geolocation

# Or if you already have the project
cd ryzer-geolocation
```

### 2. Install dependencies
```bash
npm install
```

### 3. Database file
The GeoLite2-Country.mmdb file is already included in the project. If you need to update it:
```bash
curl -L -o GeoLite2-Country.mmdb "https://github.com/P3TERX/GeoLite.mmdb/raw/download/GeoLite2-Country.mmdb"
```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
npm run dev
```
The server will start on port **8080** by default.

### Production Mode
```bash
# Build the TypeScript code
npm run build

# Run the compiled JavaScript
npm run start
```

## 📚 API Documentation

### Base URL
```
http://localhost:8080
```

### REST API Endpoints

#### Get Country by IP Address
```http
GET /location/:ip
```

**Parameters:**
- `ip` (string, required): IPv4 or IPv6 address

**Response Examples:**

✅ **Success Response:**
```json
{
  "country": "US"
}
```

❌ **Error Responses:**
```json
// Invalid IP format
{
  "error": "Invalid IP address format."
}

// No country data found
{
  "error": "No country found for this IP."
}

// Database not loaded
{
  "error": "Geolocation database not loaded."
}

// Server error
{
  "error": "Internal server error."
}
```

#### 404 Handler
For any undefined routes:
```json
{
  "error": "Not found"
}
```

### 🔌 WebSocket API

#### Real-time Forex Conversion
```
ws://localhost:8080
```

**Connection:**
Connect to the WebSocket endpoint to receive a welcome message with usage instructions.

**Message Format:**
```json
{
  "country": "US",
  "amount": 100
}
```

**Parameters:**
- `country` (string, required): 2-letter ISO country code (US, IN, GB, etc.)
- `amount` (number, optional): Amount in USD to convert (defaults to 1)

**Response Examples:**

✅ **Success Response:**
```json
{
  "from": "USD",
  "to": "INR", 
  "rate": 87.35,
  "amount": 100,
  "converted": 8735.01
}
```

❌ **Error Responses:**
```json
// Invalid country code
{
  "error": "Invalid or unsupported country code."
}

// Invalid JSON format
{
  "error": "Invalid JSON format. Please send valid JSON like: {\"country\":\"US\",\"amount\":100}"
}

// Exchange rate not found
{
  "error": "Exchange rate not found for this currency."
}
```

## 🧪 Testing

### Available Testing Methods

#### 1. REST API Testing
```bash
# Test geolocation endpoints
curl http://localhost:8080/location/8.8.8.8
curl http://localhost:8080/location/invalid-ip
```

#### 2. WebSocket Testing Options

**TypeScript Test Client (Comprehensive):**
```bash
npx ts-node websocket-test.ts
```

**JavaScript Demo Client (Simple):**
```bash
node websocket-demo.js
```

**Manual WebSocket Testing:**
```bash
npx wscat -c ws://localhost:8080
# Then send: {"country":"US","amount":100}
```

**Browser Testing:**
```bash
open websocket-tester.html
```

### Test File Purposes

| File | Language | Purpose | Use Case |
|------|----------|---------|----------|
| `websocket-test.ts` | TypeScript | Comprehensive testing | Development & CI/CD |
| `websocket-demo.js` | JavaScript | Simple demonstration | Quick demos & learning |
| `websocket-tester.html` | HTML/JS | Browser interface | Interactive testing |
| `WEBSOCKET-TESTING.md` | Markdown | Testing guide | Documentation |

All tests have been performed and verified:

### ✅ REST API Tests

#### Valid IP Address Test
```bash
curl http://localhost:8080/location/8.8.8.8
```
**Result:** `{"country":"US"}` ✅

#### Invalid IP Format Test
```bash
curl http://localhost:8080/location/invalid-ip
```
**Result:** `{"error":"Invalid IP address format."}` ✅

#### IP with No Country Data Test
```bash
curl http://localhost:8080/location/1.1.1.1
```
**Result:** `{"error":"No country found for this IP."}` ✅

#### 404 Route Test
```bash
curl http://localhost:8080/nonexistent
```
**Result:** `{"error":"Not found"}` ✅

### ✅ WebSocket API Tests

#### US Dollar Conversion (No conversion needed)
```json
Input: {"country":"US","amount":100}
Output: {"from":"USD","to":"USD","rate":1,"amount":100,"converted":100}
```

#### Indian Rupee Conversion
```json
Input: {"country":"IN","amount":100}
Output: {"from":"USD","to":"INR","rate":87.35,"amount":100,"converted":8735.01}
```

#### British Pound Conversion
```json
Input: {"country":"GB","amount":50}
Output: {"from":"USD","to":"GBP","rate":0.74,"amount":50,"converted":37.04}
```

#### Japanese Yen Conversion
```json
Input: {"country":"JP","amount":1000}
Output: {"from":"USD","to":"JPY","rate":146.96,"amount":1000,"converted":146964.35}
```

#### Error Handling Test
```json
Input: {"country":"INVALID"}
Output: {"error":"Invalid or unsupported country code."}
```

### ✅ Server Status Tests
- Database loads successfully on startup ✅
- Server starts on port 8080 ✅
- WebSocket connections established successfully ✅
- All error scenarios handled properly ✅
- Real-time forex conversion working ✅

## 📁 Project Structure

```
ryzer-geolocation/
├── index.ts                      # Main application file (REST + WebSocket)
├── package.json                 # Project dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── GeoLite2-Country.mmdb        # MaxMind GeoLite2 database (9.4MB)
├── README.md                    # Complete project documentation
├── test.txt                     # Additional notes and references
├── websocket-test.ts            # Comprehensive TypeScript test client
├── websocket-demo.js            # Simple JavaScript demo client
├── websocket-tester.html        # Browser-based WebSocket tester
├── WEBSOCKET-TESTING.md         # WebSocket testing guide
├── node_modules/                # Installed dependencies
└── config/                      # Configuration files (empty)
```

## ⚙️ Configuration

### Environment Variables
- `PORT`: Server port (defaults to 3000, but currently runs on 8080)

### TypeScript Configuration
The project uses a standard TypeScript configuration with:
- Target: ES2020
- Module: CommonJS
- Strict mode enabled
- Source maps for debugging

## 🔧 Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Run development server with ts-node |
| `build` | `npm run build` | Compile TypeScript to JavaScript |
| `start` | `npm run start` | Run compiled JavaScript version |
| `test` | `npm run test` | Run tests (not implemented yet) |

## 🏗 Architecture

### Dependencies
- **express**: Web framework for Node.js
- **maxmind**: Library for reading MaxMind databases
- **path**: Node.js path utilities
- **fs/promises**: Async file system operations

### Dev Dependencies
- **typescript**: TypeScript compiler
- **ts-node**: TypeScript execution environment
- **@types/express**: TypeScript definitions for Express
- **@types/node**: TypeScript definitions for Node.js

## 🔍 IP Validation

The API validates IP addresses using regex patterns:

- **IPv4**: Standard dotted decimal notation (e.g., 192.168.1.1)
- **IPv6**: Standard hexadecimal notation (e.g., 2001:db8::1)

## 📊 Database Information

- **Source**: MaxMind GeoLite2-Country Database
- **File**: GeoLite2-Country.mmdb (9.4MB)
- **Format**: MaxMind DB binary format
- **Updates**: Consider updating monthly for accuracy

## 🚨 Error Handling

The API implements comprehensive error handling:

1. **Startup Errors**: Database loading failures
2. **Validation Errors**: Invalid IP address formats
3. **Data Errors**: No country information found
4. **Server Errors**: Internal processing errors
5. **Route Errors**: 404 for undefined endpoints

## 🔧 Troubleshooting

### Common Issues

1. **"Missing script: dev" error**
   - Solution: Ensure package.json has the dev script

2. **"Unknown file extension .ts" error**
   - Solution: Use ts-node or compile with tsc first

3. **Database loading errors**
   - Solution: Verify GeoLite2-Country.mmdb file exists

4. **Port already in use**
   - Solution: Stop other services on port 8080 or change port

### Development Tips

- Use `npm run dev` for hot reloading during development
- Check server logs for database loading status
- Test with various IP addresses to verify functionality
- Monitor memory usage with large numbers of requests

## 📝 Usage Examples

### REST API Examples

#### Basic Country Lookup
```javascript
// Example API call
fetch('http://localhost:8080/location/8.8.8.8')
  .then(response => response.json())
  .then(data => console.log(data.country)); // "US"
```

#### Error Handling
```javascript
async function getCountry(ip) {
  try {
    const response = await fetch(`http://localhost:8080/location/${ip}`);
    const data = await response.json();
    
    if (data.error) {
      console.error('Error:', data.error);
      return null;
    }
    
    return data.country;
  } catch (error) {
    console.error('Network error:', error);
    return null;
  }
}
```

### WebSocket API Examples

#### Basic WebSocket Connection
```javascript
const ws = new WebSocket('ws://localhost:8080');

ws.onopen = () => {
  console.log('Connected to WebSocket server');
  // Send currency conversion request
  ws.send(JSON.stringify({ country: 'IN', amount: 100 }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Conversion result:', data);
  // Output: {"from":"USD","to":"INR","rate":87.35,"amount":100,"converted":8735.01}
};
```

#### Node.js WebSocket Client
```javascript
const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
  // Convert 500 USD to Japanese Yen
  ws.send(JSON.stringify({ country: 'JP', amount: 500 }));
});

ws.on('message', (data) => {
  const result = JSON.parse(data.toString());
  if (result.converted) {
    console.log(`${result.amount} ${result.from} = ${result.converted.toFixed(2)} ${result.to}`);
  }
});
```

#### Supported Country Codes
```javascript
// Popular country codes and their currencies:
const examples = [
  { country: 'US', currency: 'USD' },  // United States Dollar
  { country: 'IN', currency: 'INR' },  // Indian Rupee
  { country: 'GB', currency: 'GBP' },  // British Pound
  { country: 'JP', currency: 'JPY' },  // Japanese Yen
  { country: 'CA', currency: 'CAD' },  // Canadian Dollar
  { country: 'DE', currency: 'EUR' },  // Euro (Germany)
  { country: 'AU', currency: 'AUD' },  // Australian Dollar
  { country: 'CH', currency: 'CHF' },  // Swiss Franc
];
```

## 🔜 Future Enhancements

- Add city-level geolocation
- Implement rate limiting
- Add request logging
- Create comprehensive test suite
- Add caching for improved performance
- Support for bulk IP lookups

## 📄 License

ISC License

## 👨‍💻 Author

Ryzer Team

---

**Status**: ✅ Fully functional with REST API and WebSocket support  
**Features**: IP Geolocation + Real-time Forex Conversion  
**Last Updated**: August 2025  
**Version**: 1.0.0