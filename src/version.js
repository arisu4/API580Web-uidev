/**
 * Generate build version
 * Reference: https://medium.com/@amcdnl/version-stamping-your-app-with-the-angular-cli-d563284bb94d
 */
import fsExtra from 'fs-extra';
const { writeFileSync } = fsExtra;
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { join, dirname, resolve, relative } from 'path'; // Combined path imports
 
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const packageJsonPath = join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
const { version } = packageJson;

const versionInfo = {};

let timestamp = new Date();
let buildNumber = timestamp.getTime();
let buildTime = getValue(timestamp.getDate()) + "-" +
				getValue(timestamp.getMonth() + 1) + "-" +
				timestamp.getFullYear() + 
				" " + getValue(timestamp.getHours()) + ":" + getValue(timestamp.getMinutes());

versionInfo.version = version;
versionInfo.buildNumber = buildNumber;
versionInfo.buildTime = buildTime;

const file = resolve(__dirname, '..', 'src', 'environments', 'version.ts');
writeFileSync(file,
`// IMPORTANT: THIS FILE IS AUTO GENERATED! DO NOT MANUALLY EDIT OR CHECKIN!
/* tslint:disable */
export const VERSION = ${JSON.stringify(versionInfo, null, 4)};
/* tslint:enable */
`, { encoding: 'utf-8' });

console.log(`Wrote version info to ${relative(resolve(__dirname, '..'), file)}`);

/**
 * Pad with 0 - if required
 */
function getValue(x) {
	if( x < 10 ) {
		return '0' + x;
	} else {
		return x;
	}
}