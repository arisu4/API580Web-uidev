export class Util {
	
	/**
	 * Converts a Java-style date string (e.g., 'Wed Feb 20 00:00:00 IST 2013') 
	 * into a valid JavaScript Date object.
	 * * @param dateString The date string received from the Java backend.
	 * @returns A Date object if parsing is successful, otherwise null.
	 */
	public static convertDate(dateString: string | null | undefined): Date | null {
	    // 1. Check for null, undefined, or empty string input first
        if (!dateString) {
	        return null;
	    }
		        
        // 2. The parameter name must match the input parameter 'dateString'
	    let parsedDate = new Date(dateString);
	    if (!isNaN(parsedDate.getTime())) {
	        return parsedDate;
	    }
		
		// 2. Handle the specific format: "Wed Feb 20 00:00:00 IST 2013"
		// Pattern: Day Month Date Time Timezone Year
	    const parts = dateString.split(" ");
		if (parts.length === 6) {
	        const monthNames: Record<string, number> = {
	            Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
	            Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
	        };
	
	        const month = monthNames[parts[1]];
	        const day = parseInt(parts[2]);
	        const year = parseInt(parts[5]);
	        
	        // Split "00:00:00" into components
	        const timeParts = parts[3].split(":");
	        const hours = parseInt(timeParts[0]);
	        const minutes = parseInt(timeParts[1]);
	        const seconds = parseInt(timeParts[2]);
	
	        // Note: We skip parts[4] ("IST") because JS doesn't handle named 3-letter timezones well.
	        // This creates the date in the USER'S LOCAL TIME.
	        parsedDate = new Date(year, month, day, hours, minutes, seconds);
	
	        if (!isNaN(parsedDate.getTime())) {
	            return parsedDate;
	        }
		}
	    
	    // 4. Return null if parsing failed
	    return null;
	}//end convertDate()
}//end class Util