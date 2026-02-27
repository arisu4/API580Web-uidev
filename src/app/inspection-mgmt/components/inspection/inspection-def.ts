export class InspectionConstants {
    public static readonly UT_PIPE30 = 'UT-Pipe30';
	public static readonly UT_PIPE50 = 'UT-Pipe50';
	public static readonly UT_PIPE100 = 'UT-Pipe100';
	public static readonly UT_EROSION100 = 'UT-Erosion100';
	public static readonly UT_INJPOINT100 = 'UT-InjPoint100';
	public static readonly UT_VESSEL100 = 'UT-Vessel100';
	public static readonly RT10 = 'RT-10';
	public static readonly RT30 = 'RT-30';
	public static readonly CVI_INTERNAL100 = 'CVI-Internal100';
	public static readonly CVI_EXTERNAL100 = 'CVI-External100';
	public static readonly CVI_INSULATION100 = 'CVI-Insulation100';

    // 2. STATIC READONLY INSPECTION FORM NAME CONSTANTS
    public static readonly UT_REPORT_FORM = 'UT Report';
    public static readonly RT_REPORT_FORM = 'RT Report';
    public static readonly VISUAL_INSPECTION_FORM = 'Visual Inspection Report';


    // 4. THE STATIC READONLY MAP (Uses the constants as computed keys and values)
    // The 'as const' ensures the map is read-only and keys/values are specific literals.
	public static readonly FORM_MAP = {
	    [InspectionConstants.UT_PIPE30]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.UT_PIPE50]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.UT_PIPE100]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.UT_EROSION100]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.UT_INJPOINT100]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.UT_VESSEL100]: InspectionConstants.UT_REPORT_FORM,
	    [InspectionConstants.RT10]: InspectionConstants.RT_REPORT_FORM,
	    [InspectionConstants.RT30]: InspectionConstants.RT_REPORT_FORM,
	    [InspectionConstants.CVI_INTERNAL100]: InspectionConstants.VISUAL_INSPECTION_FORM,
	    [InspectionConstants.CVI_EXTERNAL100]: InspectionConstants.VISUAL_INSPECTION_FORM,
	    [InspectionConstants.CVI_INSULATION100]: InspectionConstants.VISUAL_INSPECTION_FORM,
	} as const;
    // 5. HELPER METHOD
    
    /**
     * Retrieves a list of all defined Inspection Type keys from the static map.
     * @returns An array of Inspection Type strings.
     */
    public static getInspectionTypes(): string[] {
        // We cast to the derived InspectionType for safety
        return Object.keys(InspectionConstants.FORM_MAP);
    }

    // Prevents instantiation
    private constructor() {}
}