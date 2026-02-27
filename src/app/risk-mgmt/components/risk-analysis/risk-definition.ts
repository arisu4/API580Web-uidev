export interface RiskCell {
	id: string;
	probability: string;
	consequence : string;
  	risk_level: string;
  	risk_count?: number;
}

export interface RiskData {
  risk_level: string;
  count: number;
  riskLevelPercentage : number;
}

export interface PoFData {
  pof_level: string;
  count: number;
  pofLevelPercentage : number;
}

export interface CoFData {
  cof_level: string;
  count: number;
  cofLevelPercentage : number;
}


export class RiskDefinition {
		
	static readonly POF_REMOTE = "Remote";
	static readonly POF_UNLIKELY = "Unlikely";
	static readonly POF_POSSIBLE = "Possible";
	static readonly POF_LIKELY = "Likely";
	static readonly POF_VERY_LIKELY = 'Very Likely';
	
	static readonly COF_SLIGHT = "Slight";
	static readonly COF_MINOR = "Minor";
	static readonly COF_MODERATE = "Moderate";
	static readonly COF_SERIOUS = "Serious";
	static readonly COF_MAJOR = "Major";
	
	static readonly RISK_HIGH = "High";
	static readonly RISK_MH = "Medium High";
	static readonly RISK_MEDIUM = "Medium";
	static readonly RISK_LOW = "Low";
	
  static readonly pofLabels = [this.POF_VERY_LIKELY, this.POF_LIKELY, 
				this.POF_POSSIBLE, this.POF_UNLIKELY, this.POF_REMOTE];
  static readonly cofLabels = [this.COF_SLIGHT, this.COF_MINOR, this.COF_MODERATE,
				 this.COF_SERIOUS, this.COF_MAJOR];
  
  static readonly risks : RiskCell[] = [
    // PoF: Very Likely
    { id: "5A", probability: 'Very Likely', consequence: 'Slight', risk_level: 'Medium High' },
    { id: "5B", probability: 'Very Likely', consequence: 'Minor', risk_level: 'Medium High' },
    { id: "5C", probability: 'Very Likely', consequence: 'Moderate', risk_level: 'Medium High' },
    { id: "5D", probability: 'Very Likely', consequence: 'Serious', risk_level: 'High' },
    { id: "5E", probability: 'Very Likely', consequence: 'Major', risk_level: 'High' },

    // PoF: Likely
    { id: "4A", probability: 'Likely', consequence: 'Slight', risk_level: 'Medium' },
    { id: "4B", probability: 'Likely', consequence: 'Minor', risk_level: 'Medium' },
    { id: "4C", probability: 'Likely', consequence: 'Moderate', risk_level: 'Medium High' },
    { id: "4D", probability: 'Likely', consequence: 'Serious', risk_level: 'Medium High' },
    { id: "4E", probability: 'Likely', consequence: 'Major', risk_level: 'High' },

    // PoF: Possible
    { id: "3A", probability: 'Possible', consequence: 'Slight', risk_level: 'Low' },
    { id: "3B", probability: 'Possible', consequence: 'Minor', risk_level: 'Low' },
    { id: "3C", probability: 'Possible', consequence: 'Moderate', risk_level: 'Medium' },
    { id: "3D", probability: 'Possible', consequence: 'Serious', risk_level: 'Medium High' },
    { id: "3E", probability: 'Possible', consequence: 'Major', risk_level: 'High' },

    // PoF: Unlikely
    { id: "2A", probability: 'Unlikely', consequence: 'Slight', risk_level: 'Low' },
    { id: "2B", probability: 'Unlikely', consequence: 'Minor', risk_level: 'Low' },
    { id: "2C", probability: 'Unlikely', consequence: 'Moderate', risk_level: 'Medium' },
    { id: "2D", probability: 'Unlikely', consequence: 'Serious', risk_level: 'Medium' },
    { id: "2E", probability: 'Unlikely', consequence: 'Major', risk_level: 'Medium High' },

    // PoF: Remote
    { id: "1A", probability: 'Remote', consequence: 'Slight', risk_level: 'Low' },
    { id: "1B", probability: 'Remote', consequence: 'Minor', risk_level: 'Low' },
    { id: "1C", probability: 'Remote', consequence: 'Moderate', risk_level: 'Medium' },
    { id: "1D", probability: 'Remote', consequence: 'Serious', risk_level: 'Medium' },
    { id: "1E", probability: 'Remote', consequence: 'Major', risk_level: 'Medium High' },
  ];
  
	//Conert value to Probablity string
  	// TBD : Combine three values to PoF
  	public static getPoF(probValue : number) : string {
		if(probValue >= 0.1) return this.POF_VERY_LIKELY;
		else if(probValue >= 0.01) return this.POF_LIKELY;
		else if(probValue >= 0.001) return this.POF_POSSIBLE;
		else if(probValue >= 0.0001) return this.POF_UNLIKELY;
		
		return this.POF_REMOTE;
  	}//end getPoF
	
	//Conert value to CoF string
	// TBD : Combine three values to CoF
	public static getCoF(cofValue : number) : string {
		if(cofValue >= 1000000) return this.COF_MAJOR;
		else if(cofValue >= 100000) return this.COF_SERIOUS;
		else if(cofValue >= 10000) return this.COF_MODERATE;
		else if(cofValue >= 1000) return this.COF_MINOR;
		
		return this.COF_SLIGHT;
	}//end getCoF
	
	public static getRiskLevel(pof: string, cof: string) {
		let riskCell = this.risks.find(risk => risk.probability === pof 
												&& risk.consequence === cof);
		if(riskCell) return riskCell.risk_level;
		return '<Undefined>';
	}

  
}//end class RiskDefinition