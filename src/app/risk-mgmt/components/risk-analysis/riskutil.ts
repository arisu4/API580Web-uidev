/**
 * Utility class for risk analysis
 */
import { Asset, DBAsset } from '../../../core/model/asset';

import {RiskDefinition} from './risk-definition';

export class RiskUtil {
		
	static readonly riskColors: { [key: string]: string } = {
	  'Low': '#4caf50',
	  'Medium': '#ffeb3b',
	  'Medium High': '#ff9800',
	  'High': '#f44336',

	  'Slight': '#4caf50',	  
	  'Minor': '#bcaf50',
	  'Moderate': '#ffeb3b',
	  'Serious': '#ff9800',
	  'Major': '#f44336',
	  
	  'Remote': '#4caf50',
	  'Unlikely': '#ffeb3b',
	  'Possible': '#ffcb3b',
	  'Likely': '#ff9800',
	  'Very Likely': '#f44336',
	};

	static getRiskColor(riskLevel: string): string {
		return RiskUtil.riskColors[riskLevel] || '#000'; // Default to black if not found
    }
	
	static map(assets : DBAsset[]) {
		//alert("Assets :" + JSON.stringify(assets));
		let result :Asset[] = [];
		assets.forEach(asset => {
			let pof = RiskDefinition.getPoF(asset.pofValue);
			let cof = RiskDefinition.getCoF(asset.cofValue);
			
			let dto : Asset = {
			  id : asset.assetId,
			  assetName: asset.assetName,
			  pof: pof,
			  cof: cof,
			  riskLevel: RiskDefinition.getRiskLevel(pof, cof)
			}
			
			result.push(dto);
		});	
		return result;
	}
}