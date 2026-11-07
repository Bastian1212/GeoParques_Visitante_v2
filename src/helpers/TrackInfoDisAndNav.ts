import UAParser from 'ua-parser-js';

class TrackInfoDisAndNav  {
    result: UAParser.IResult;
    constructor() {
        const parser = new UAParser();
        this.result = parser.getResult();
    }

    getBrowserInfo() {
        const browserName = this.result.browser.name;
        const browserVersion = this.result.browser.version;
        return {
            nombre: browserName,
            version: browserVersion
        };
    }

    getOSInfo() {
        const osName = this.result.os.name;
        const osVersion = this.result.os.version;
        return {
            nombre: osName,
            version: osVersion
        };
    }

    getDeviceInfo() {
        const deviceType = this.result.device.type;
        const deviceVendor = this.result.device.vendor;
        const deviceModel = this.result.device.model;
        return {
            tipoDispositivo: deviceType,
            fabricante: deviceVendor,
            modelo: deviceModel
        };
    }
}

export default new TrackInfoDisAndNav();