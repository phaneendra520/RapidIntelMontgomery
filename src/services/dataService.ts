import axios from 'axios';
import https from 'https';

// Create a custom HTTPS agent that ignores self-signed certificate errors
// This is common for government ArcGIS servers
const insecureAgent = new https.Agent({
  rejectUnauthorized: false
});

export const dataService = {
  async fetchMontgomeryData(datasetId: string) {
    const url = `https://opendata.montgomeryal.gov/api/v3/datasets/${datasetId}`;
    
    try {
      const response = await axios.get(url, { httpsAgent: insecureAgent });
      return response.data;
    } catch (error) {
      console.error(`Error fetching dataset ${datasetId}:`, error);
      throw new Error(`Failed to fetch data for ${datasetId}`);
    }
  },

  async fetchArcGISData(baseUrl: string, where: string = "1=1") {
    const url = `${baseUrl}/query?where=${encodeURIComponent(where)}&outFields=*&f=json&resultRecordCount=50`;
    
    try {
      const response = await axios.get(url, { httpsAgent: insecureAgent });
      return response.data;
    } catch (error) {
      console.error(`Error fetching ArcGIS data from ${baseUrl}:`, error);
      throw new Error(`Failed to fetch ArcGIS data`);
    }
  },

  async get311ServiceRequests() {
    return this.fetchArcGISData('https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Received_311_Service_Request/FeatureServer/0');
  },

  async getFloodHazardAreas() {
    return this.fetchArcGISData('https://gis.montgomeryal.gov/server/rest/services/OneView/Flood_Hazard_Areas/FeatureServer/0');
  },

  async getVisitorOrigin() {
    return this.fetchArcGISData('https://services7.arcgis.com/xNUwUjOJqYE54USz/arcgis/rest/services/Visitors_Origin/FeatureServer/0');
  },

  async getFEMAFloodHazard() {
    return this.fetchArcGISData('https://hazards.fema.gov/gis/nfhl/rest/services/public/NFHL/MapServer/28');
  },

  async get911Calls() {
    return this.fetchMontgomeryData('96a494d436c24a66821dac6792cd12f9');
  },

  async getVacantProperties() {
    return this.fetchMontgomeryData('0f58ef5ee5cb469597681bca1c799f2e');
  },

  async getCrimeData() {
    return this.fetchMontgomeryData('09d20d8ee55e4761a04a6e7f0f0193c7');
  },

  async getWeatherAlerts() {
    return this.fetchMontgomeryData('d85bf8dbb1e74af0b22dc1b3c22edab0');
  },

  async getFloodZones() {
    return this.fetchMontgomeryData('4896d35505644a4e9cdbe6978dc41c0f');
  },

  async getPoliceFacilitiesDomains() {
    const url = 'https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Police_Facilities/MapServer/queryDomains?layers=&f=json';
    try {
      let agent = insecureAgent;
      
      // If Bright Data proxy is configured, use it via https-proxy-agent
      if (process.env.BRIGHT_DATA_PROXY_URL) {
        const { HttpsProxyAgent } = await import('https-proxy-agent');
        const fs = await import('fs');
        const path = await import('path');
        
        let ca;
        try {
          ca = fs.readFileSync(path.resolve(process.cwd(), 'brightdata-cert.crt'));
        } catch (e) {
          console.warn('Could not read brightdata-cert.crt, proceeding without it');
        }

        let proxyUrl = process.env.BRIGHT_DATA_PROXY_URL;
        try {
          const parsedUrl = new URL(proxyUrl);
          parsedUrl.port = '33335';
          // Port 33335 requires HTTPS
          if (parsedUrl.protocol === 'http:') {
            parsedUrl.protocol = 'https:';
          }
          proxyUrl = parsedUrl.toString();
        } catch (e) {
          console.warn('Could not parse BRIGHT_DATA_PROXY_URL, using as is');
        }

        agent = new HttpsProxyAgent(proxyUrl, {
          rejectUnauthorized: false,
          ca: ca
        }) as any;
      }

      const response = await axios.get(url, { httpsAgent: agent });
      return response.data;
    } catch (error) {
      console.error('Error fetching Police Facilities domains via Bright Data:', error);
      throw new Error('Failed to fetch Police Facilities domains');
    }
  }
};
